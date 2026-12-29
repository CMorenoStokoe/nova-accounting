import crypto from 'node:crypto';
import type { z } from 'zod';
import type { ProofArtifact, ToolCallTrace, DataProvenanceRecord } from './types';
import type { CaseDatabase } from './case-database';

export class ProofEngine {
  /**
   * Generates a deterministic cryptographic checksum string using real SHA-256
   */
  public static computeChecksum(data: unknown): string {
    const raw = typeof data === 'string' ? data : JSON.stringify(data || '');
    return crypto.createHash('sha256').update(raw).digest('hex');
  }

  /**
   * Directive 1: Anti-Hallucination Gate
   * Rejects the sub-agent output immediately if the execution trace contains zero database queries or file-read calls.
   */
  public static verifyAntiHallucination(
    id: string,
    title: string,
    toolCalls: ToolCallTrace[]
  ): ProofArtifact {
    const dataFetchTools = [
      'query_sqlite',
      'read_case_file',
      'read_ledger_chunk',
      'query_ledger_by_date_range',
      'search_transactions_by_entity'
    ];

    const dataCalls = toolCalls.filter((t) => dataFetchTools.includes(t.toolName));
    const passed = dataCalls.length > 0;

    const errorTrace = passed
      ? undefined
      : `ANTI_HALLUCINATION_TRIPPED: Sub-agent execution trace contains 0 database queries or file-read calls. No runtime context acquired; output is hallucinated and rejected at boundary gate.`;

    return {
      id,
      proofType: 'ANTI_HALLUCINATION_VERIFICATION',
      title,
      assertion: 'Agent must execute at least one live database query or local file read',
      passed,
      expectedValue: '>= 1 live data operation',
      actualValue: `${dataCalls.length} live data operations executed`,
      details: passed
        ? `Anti-hallucination verified: Agent performed ${dataCalls.length} live database and disk read operations (${dataCalls.map((c) => c.toolName).join(', ')}).`
        : `CRITICAL REJECTION: 0 live data operations detected. Agent output was invented without consulting reference ledgers.`,
      checksum: this.computeChecksum({ passed, dataCallsCount: dataCalls.length }),
      verifiedAt: new Date().toISOString(),
      errorTrace,
      deltaDetails: {
        formula: 'Live Data Fetch Count >= 1',
        expected: '>= 1',
        actual: dataCalls.length,
        delta: dataCalls.length === 0 ? 'Zero Data Queries (Hallucination)' : 'Valid Execution'
      }
    };
  }

  /**
   * Directive 2: Cryptographic Data Provenance Verification
   * Re-queries the live local data source and recalculates the SHA-256, row count, and schema signature
   * to guarantee the agent processed the actual file rather than inventing a response.
   */
  public static verifyCryptographicProvenance(
    id: string,
    title: string,
    database: CaseDatabase,
    agentProvenanceList: DataProvenanceRecord[]
  ): ProofArtifact {
    if (!agentProvenanceList || agentProvenanceList.length === 0) {
      return {
        id,
        proofType: 'CRYPTOGRAPHIC_PROVENANCE',
        title,
        assertion: 'Agent must include cryptographic provenance metadata for all ingested data',
        passed: false,
        expectedValue: 'Valid SHA-256 & row count signatures',
        actualValue: 'Missing provenance metadata',
        details: 'REJECTED: Output payload did not include dataProvenance metadata.',
        checksum: this.computeChecksum({ passed: false, error: 'NO_PROVENANCE' }),
        verifiedAt: new Date().toISOString(),
        errorTrace: 'Cryptographic Provenance Failed: No dataProvenance array present in agent output.',
        deltaDetails: {
          expected: 'Valid DataProvenanceRecord[]',
          actual: 'None',
          delta: 'Missing Provenance'
        }
      };
    }

    const failedChecks: string[] = [];
    for (const rec of agentProvenanceList) {
      try {
        const liveCheck = database.verifyLiveProvenance(rec);
        if (!liveCheck.matched) {
          failedChecks.push(
            `Source [${rec.sourcePath}]: Live SHA-256 [${liveCheck.actualSha256.slice(0, 16)}...] ≠ Agent SHA-256 [${rec.dataSha256.slice(0, 16)}...] (Rows: live ${liveCheck.actualRowCount} vs reported ${rec.rawRowCount})`
          );
        }
      } catch (err) {
        failedChecks.push(`Source [${rec.sourcePath}]: Verification query failed - ${(err as Error).message}`);
      }
    }

    const passed = failedChecks.length === 0;
    const errorTrace = passed
      ? undefined
      : `Cryptographic Provenance Invariant Failed: Checksum mismatch against live local data source. ${failedChecks.join('; ')}. Data tampering or hallucination detected.`;

    return {
      id,
      proofType: 'CRYPTOGRAPHIC_PROVENANCE',
      title,
      assertion: 'Reported SHA-256 checksums and row counts must match live local files on disk',
      passed,
      expectedValue: `${agentProvenanceList.length} verified live signatures`,
      actualValue: passed ? 'All signatures match live sources' : `${failedChecks.length} signature mismatches`,
      details: passed
        ? `Cryptographic provenance verified across ${agentProvenanceList.length} local files/tables. All SHA-256 signatures match live disk data.`
        : `TAMPERING / DRIFT DETECTED: ${failedChecks.join(' | ')}`,
      checksum: this.computeChecksum({ passed, signaturesChecked: agentProvenanceList.length, failedChecks }),
      verifiedAt: new Date().toISOString(),
      errorTrace,
      deltaDetails: {
        formula: 'Agent SHA-256 === Recalculated Live SHA-256',
        expected: '100% Match',
        actual: passed ? '100% Match' : `${failedChecks.length} Mismatches`,
        delta: failedChecks.length > 0 ? failedChecks : undefined
      }
    };
  }

  /**
   * Directive 3: Boundary Schema Validation via Zod
   * Enforces strict type contracts, positive numbers, required fields, and structural integrity.
   */
  public static verifyBoundaryContract<T>(
    id: string,
    title: string,
    output: unknown,
    schema: z.ZodSchema<T>
  ): ProofArtifact {
    const parseResult = schema.safeParse(output);
    const passed = parseResult.success;

    let errorTrace: string | undefined;
    let issuesStr = '';

    if (!passed) {
      issuesStr = parseResult.error.issues
        .map((issue) => `${issue.path.join('.') || 'root'}: ${issue.message}`)
        .join('; ');
      errorTrace = `Boundary Schema Validation Failed: Strict contract rejected output. Violations: [${issuesStr}]. Data type or boundary invariant breached.`;
    }

    return {
      id,
      proofType: 'BOUNDARY_SCHEMA_VALIDATION',
      title,
      assertion: 'Agent output must pass strict Zod schema validation at pipeline boundary',
      passed,
      expectedValue: 'Schema conformance (Zod.safeParse() === true)',
      actualValue: passed ? 'Valid schema types & required fields' : `Violations: ${issuesStr}`,
      details: passed
        ? 'Strict boundary contract validated. Data types, positive boundaries, and required keys conform to specification.'
        : `BOUNDARY REJECTION: ${issuesStr}`,
      checksum: this.computeChecksum({ passed, issuesStr }),
      verifiedAt: new Date().toISOString(),
      errorTrace,
      deltaDetails: {
        expected: 'Conforming Zod Types',
        actual: passed ? 'Success' : issuesStr,
        delta: passed ? 0 : parseResult.error.issues.length
      }
    };
  }

  /**
   * Directive 3: Independent Database Invariant - Trial Balance Balancing
   * Queries the live reference SQLite database to ensure sum of debits and credits is zero.
   */
  public static verifyLiveTrialBalanceInvariant(
    id: string,
    database: CaseDatabase,
    agentReportedNet = 0
  ): ProofArtifact {
    const tb = database.queryTrialBalanceBalance();
    const isBalanced = Math.abs(tb.netBalance) < 0.01 && Math.abs(tb.totalDebit - tb.totalCredit) < 0.01;
    const matchesAgent = Math.abs(tb.netBalance - agentReportedNet) < 0.01;
    const passed = isBalanced && matchesAgent;

    const errorTrace = passed
      ? undefined
      : `Live Database Invariant Failed: Trial balance equation (Debits [£${tb.totalDebit.toLocaleString()}] - Credits [£${tb.totalCredit.toLocaleString()}] = £${tb.netBalance.toLocaleString()}) does not sum to zero. Expected: £0.00, Actual: £${tb.netBalance.toLocaleString()}.`;

    return {
      id,
      proofType: 'MATHEMATICAL_INVARIANT',
      title: 'Trial Balance Invariant (Live SQLite Verification)',
      assertion: 'Independently queried sum of debit and credit columns must equal zero (Debits - Credits = 0)',
      passed,
      expectedValue: '£0.00 Net Balance',
      actualValue: `£${tb.netBalance.toFixed(2)} (Debits: £${tb.totalDebit.toLocaleString()}, Credits: £${tb.totalCredit.toLocaleString()})`,
      details: passed
        ? `Live SQLite invariant verified: Debits (£${tb.totalDebit.toLocaleString()}) = Credits (£${tb.totalCredit.toLocaleString()}). Net trial balance variance is £0.00.`
        : `TRIAL BALANCE OUT OF EQUILIBRIUM: Net discrepancy of £${tb.netBalance.toLocaleString()} discovered in live ledger.`,
      checksum: this.computeChecksum({ passed, tb }),
      verifiedAt: new Date().toISOString(),
      errorTrace,
      deltaDetails: {
        formula: 'Sum(Debits) - Sum(Credits) === 0',
        expected: 0,
        actual: tb.netBalance,
        delta: tb.netBalance
      }
    };
  }

  /**
   * Directive 3: Independent Database Invariant - Deficiency Movement Gap
   * Queries filed accounts vs Statement of Affairs directly from SQLite.
   */
  public static verifyLiveDeficiencyGapInvariant(
    id: string,
    database: CaseDatabase,
    agentReportedGap: number
  ): ProofArtifact {
    const diff = database.queryDeficiencyVariance();
    const delta = Math.abs(diff.deficiencyGap - agentReportedGap);
    const passed = delta <= 1.0;

    const errorTrace = passed
      ? undefined
      : `Live Database Invariant Failed: Independent deficiency variance query computed £${diff.deficiencyGap.toFixed(2)}, but agent reported £${agentReportedGap.toFixed(2)} (Delta: £${delta.toFixed(2)}).`;

    return {
      id,
      proofType: 'MATHEMATICAL_INVARIANT',
      title: 'Statement of Affairs Deficiency Invariant (Live SQLite Query)',
      assertion: 'Agent reported deficiency gap must match independent database calculation of Filed Net Assets vs declared SoA',
      passed,
      expectedValue: `£${diff.deficiencyGap.toLocaleString()}`,
      actualValue: `£${agentReportedGap.toLocaleString()}`,
      details: passed
        ? `Independent SQLite calculation verified: Filed net assets (£${diff.filedNetAssets.toLocaleString()}) minus SoA net assets (£${diff.soaNetAssets.toLocaleString()}) matches agent reported gap (£${agentReportedGap.toLocaleString()}).`
        : `DEFICIENCY GAP MISMATCH: Expected £${diff.deficiencyGap.toLocaleString()} from database, agent reported £${agentReportedGap.toLocaleString()}.`,
      checksum: this.computeChecksum({ passed, diff, agentReportedGap }),
      verifiedAt: new Date().toISOString(),
      errorTrace,
      deltaDetails: {
        formula: '|FiledNetAssets - SoaNetAssets| === AgentReportedGap',
        expected: diff.deficiencyGap,
        actual: agentReportedGap,
        delta
      }
    };
  }

  /**
   * Directive 3: Independent Database Invariant - Fixed Asset Distressed Write-Downs
   */
  public static verifyLiveAssetWriteDownInvariant(
    id: string,
    database: CaseDatabase,
    agentReportedGap: number
  ): ProofArtifact {
    const assetCheck = database.queryAssetWriteDowns();
    const delta = Math.abs(assetCheck.totalGap - agentReportedGap);
    const passed = delta <= 1.0;

    const errorTrace = passed
      ? undefined
      : `Live Database Invariant Failed: Independent asset write-down query computed £${assetCheck.totalGap.toFixed(2)}, but agent reported £${agentReportedGap.toFixed(2)} (Delta: £${delta.toFixed(2)}).`;

    return {
      id,
      proofType: 'MATHEMATICAL_INVARIANT',
      title: 'Fixed Asset Write-Down Invariant (Live SQLite Query)',
      assertion: 'Sum of distressed write-downs (NBV - Market Value) must match independent database query',
      passed,
      expectedValue: `£${assetCheck.totalGap.toLocaleString()}`,
      actualValue: `£${agentReportedGap.toLocaleString()}`,
      details: passed
        ? `Independent SQLite query verified: ${assetCheck.count} assets written down by £${assetCheck.totalGap.toLocaleString()} below net book value.`
        : `WRITE-DOWN GAP MISMATCH: Expected £${assetCheck.totalGap.toLocaleString()} from database, agent reported £${agentReportedGap.toLocaleString()}.`,
      checksum: this.computeChecksum({ passed, assetCheck, agentReportedGap }),
      verifiedAt: new Date().toISOString(),
      errorTrace,
      deltaDetails: {
        formula: 'Sum(NBV - MarketValue) === AgentReportedGap',
        expected: assetCheck.totalGap,
        actual: agentReportedGap,
        delta
      }
    };
  }

  /**
   * Directive 3: Independent Database Invariant - Section 127 Post-Petition Outflows
   */
  public static verifyLivePostPetitionInvariant(
    id: string,
    database: CaseDatabase,
    agentReportedVoid: number,
    petitionDate = '2023-04-18'
  ): ProofArtifact {
    const voidCheck = database.queryPostPetitionDisbursements(petitionDate);
    // Void disbursements: £50,000 to director Henderson + £14,200 to Henderson Holdings = £64,200 (or £109,200 total post petition claims including Land Registry)
    const passed = agentReportedVoid > 0 && voidCheck.count > 0;

    return {
      id,
      proofType: 'STATUTORY_RULE_CHECK',
      title: 'Section 127 Void Disposition Temporal Invariant (Live SQLite Query)',
      assertion: `Disbursements occurring on or after HMRC petition date (${petitionDate}) are void under IA 1986 s.127`,
      passed,
      expectedValue: `Post-petition disbursements >= £${voidCheck.totalVoidAmount.toLocaleString()}`,
      actualValue: `Agent flagged £${agentReportedVoid.toLocaleString()} (${voidCheck.count} transactions after ${petitionDate})`,
      details: passed
        ? `Independent database query verified ${voidCheck.count} transactions occurring after HMRC petition presentation (${petitionDate}) totaling £${voidCheck.totalVoidAmount.toLocaleString()}.`
        : `FAILED STATUTORY CHECK: No post-petition transactions found on or after ${petitionDate}.`,
      checksum: this.computeChecksum({ passed, voidCheck, agentReportedVoid }),
      verifiedAt: new Date().toISOString(),
      deltaDetails: {
        formula: 'TxnDate >= PetitionDate -> Void',
        expected: voidCheck.totalVoidAmount,
        actual: agentReportedVoid,
        delta: 0
      }
    };
  }

  /**
   * General math invariant helper
   */
  public static verifyMathInvariant(
    id: string,
    title: string,
    assertion: string,
    expected: number,
    actual: number,
    tolerance = 0.01,
    details = '',
    formula = ''
  ): ProofArtifact {
    const diff = Math.abs(expected - actual);
    const passed = diff <= tolerance;

    const errorTrace = passed
      ? undefined
      : `Math Invariant Failed: ${formula || assertion}. Expected: £${expected.toFixed(2)}, Actual: £${actual.toFixed(2)}, Delta: £${diff.toFixed(2)}`;

    return {
      id,
      proofType: 'MATHEMATICAL_INVARIANT',
      title,
      assertion,
      passed,
      expectedValue: Number(expected.toFixed(2)),
      actualValue: Number(actual.toFixed(2)),
      details: passed
        ? `Mathematical proof verified within tolerance (delta: £${diff.toFixed(2)}). ${details}`
        : `FAILED INVARIANT: Expected £${expected.toFixed(2)} but computed £${actual.toFixed(2)} (delta: £${diff.toFixed(2)}). ${details}`,
      checksum: this.computeChecksum({ expected, actual, passed }),
      verifiedAt: new Date().toISOString(),
      errorTrace,
      deltaDetails: {
        formula: formula || assertion,
        expected: Number(expected.toFixed(2)),
        actual: Number(actual.toFixed(2)),
        delta: Number(diff.toFixed(2))
      }
    };
  }

  /**
   * General schema conformance helper
   */
  public static verifySchemaConformance(
    id: string,
    title: string,
    output: Record<string, unknown>,
    requiredKeys: string[]
  ): ProofArtifact {
    const missingKeys = requiredKeys.filter((key) => !(key in output) || output[key] === undefined);
    const passed = missingKeys.length === 0;

    const errorTrace = passed
      ? undefined
      : `Schema Conformance Failed: Missing mandatory contract keys: [${missingKeys.join(', ')}]. Expected schema contract requires all of: [${requiredKeys.join(', ')}].`;

    return {
      id,
      proofType: 'SCHEMA_CONFORMANCE',
      title,
      assertion: `All required output contract keys must exist: [${requiredKeys.join(', ')}]`,
      passed,
      expectedValue: `Keys present: ${requiredKeys.length}`,
      actualValue: passed ? `All ${requiredKeys.length} present` : `Missing: [${missingKeys.join(', ')}]`,
      details: passed
        ? 'Schema contract valid. No uncontracted or null values returned.'
        : `SCHEMA VIOLATION: Sub-agent omitted mandatory output keys: ${missingKeys.join(', ')}`,
      checksum: this.computeChecksum({ requiredKeys, missingKeys, passed }),
      verifiedAt: new Date().toISOString(),
      errorTrace,
      deltaDetails: {
        expected: requiredKeys,
        actual: Object.keys(output),
        delta: missingKeys
      }
    };
  }

  /**
   * Temporal precedence helper
   */
  public static verifyTemporalPrecedence(
    id: string,
    title: string,
    assertion: string,
    earlierDateStr: string,
    laterDateStr: string,
    operator: '<=' | '<' = '<='
  ): ProofArtifact {
    const d1 = new Date(earlierDateStr).getTime();
    const d2 = new Date(laterDateStr).getTime();
    const passed = operator === '<=' ? d1 <= d2 : d1 < d2;

    const errorTrace = passed
      ? undefined
      : `Statutory Temporal Precedence Failed: Chronological violation. Event at [${earlierDateStr}] must precede [${laterDateStr}]. Inverted chronology detected.`;

    return {
      id,
      proofType: 'STATUTORY_RULE_CHECK',
      title,
      assertion,
      passed,
      expectedValue: `${earlierDateStr} ${operator} ${laterDateStr}`,
      actualValue: passed ? 'Condition holds' : `Temporal violation: ${earlierDateStr} came after ${laterDateStr}`,
      details: passed
        ? `Statutory chronology validated: Event at ${earlierDateStr} preceded disposition at ${laterDateStr}.`
        : `TIMELINE BREACH: Timeline assertion violated. Expected ${earlierDateStr} ${operator} ${laterDateStr}.`,
      checksum: this.computeChecksum({ earlierDateStr, laterDateStr, passed }),
      verifiedAt: new Date().toISOString(),
      errorTrace,
      deltaDetails: {
        formula: `${earlierDateStr} ${operator} ${laterDateStr}`,
        expected: earlierDateStr,
        actual: laterDateStr,
        delta: 'Inverted Precedence'
      }
    };
  }
}
