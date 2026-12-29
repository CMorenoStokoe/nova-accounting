/**
 * Nova Accounting Supervisory Multi-Agent Orchestration Types
 *
 * Implements:
 * 1. Structured Delegation (Role Partitioning & strict JSON schemas)
 * 2. Circuit Breakers (TTL, Token budgets, Loop & Repetition Detectors)
 * 3. Objective Proofs (Mathematical invariants, hashes, schema validations, rich delta traces)
 * 4. Sandboxed Staging (Blast radius containment, pending human approval)
 * 5. Resumable Checkpoints (State snapshots & node resume)
 * 6. Visual Graph Observability (Audit graph, traces, tool logs, planning gate)
 * 7. Agent-Computer Interface (ACI) for paginated ledger access
 * 8. TDAD (Test-Driven Agent Development) Reflection Loop
 */

export type SubAgentRole =
  | 'SUPERVISORY_AGENT'
  | 'SOA_RECONCILIATION'
  | 'ASSET_VALUATION'
  | 'TUV_FORENSICS'
  | 'PUBLIC_REGISTERS'
  | 'DEBT_RECOVERY'
  | 'CONDUCT_AUDIT'
  | 'DEFICIENCY_COMPILER';

export type NodeExecutionStatus =
  | 'PENDING'
  | 'RUNNING'
  | 'COMPLETED'
  | 'CIRCUIT_TRIPPED'
  | 'AWAITING_HUMAN_REVIEW'
  | 'PAUSED_AT_GATE'
  | 'APPROVED'
  | 'REJECTED';

export type CircuitBreakerStatus = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export interface CircuitBreakerConfig {
  ttlMs: number;
  tokenBudget: number;
  maxRepetitiveActions: number;
  maxRetries: number;
  repetitionThreshold: number; // 0.0 - 1.0 similarity
}

export interface CircuitBreakerTelemetry {
  status: CircuitBreakerStatus;
  elapsedMs: number;
  tokensUsed: number;
  repetitionScore: number;
  retryCount: number;
  isTripped: boolean;
  trippedReason?: string;
  tripTimestamp?: string;
}

export type ProofType =
  | 'MATHEMATICAL_INVARIANT'
  | 'SCHEMA_CONFORMANCE'
  | 'BOUNDARY_SCHEMA_VALIDATION'
  | 'CROSS_REGISTER_CORROBORATION'
  | 'STATUTORY_RULE_CHECK'
  | 'CRYPTOGRAPHIC_HASH'
  | 'CRYPTOGRAPHIC_PROVENANCE'
  | 'ANTI_HALLUCINATION_VERIFICATION';

export interface DataProvenanceRecord {
  sourcePath: string;
  rawRowCount: number;
  schemaSignature: string;
  dataSha256: string;
  timestamp: string;
}

export interface ProofArtifact {
  id: string;
  proofType: ProofType;
  title: string;
  assertion: string;
  passed: boolean;
  expectedValue: string | number | boolean;
  actualValue: string | number | boolean;
  details: string;
  checksum: string;
  verifiedAt: string;
  errorTrace?: string; // Rich deterministic error trace e.g. "Math Invariant Failed: Assets [£500] - Liabilities [£800] ≠ Deficiency [£0]. Expected: £300, Actual: £0, Delta: £300"
  deltaDetails?: {
    formula?: string;
    expected: unknown;
    actual: unknown;
    delta?: unknown;
  };
}

export type StagedActionType =
  | 'RECOVERY_CLAIM'
  | 'STATUTORY_FILING'
  | 'BALANCE_ADJUSTMENT'
  | 'CONDUCT_FLAG'
  | 'ASSET_REVALUATION';

export type StagedActionStatus =
  | 'STAGED_PENDING_APPROVAL'
  | 'COMMITTED'
  | 'REJECTED';

export interface StagedAction {
  id: string;
  actionType: StagedActionType;
  title: string;
  targetEntity: string;
  currentValue: string | number;
  proposedValue: string | number;
  diffSummary: string;
  monetaryImpact: number;
  statutoryBasis: string;
  status: StagedActionStatus;
  suggestedByNodeId: string;
  stagedAt: string;
  reviewedAt?: string;
  reviewNotes?: string;
}

export interface TaskContract {
  taskId: string;
  role: SubAgentRole;
  description: string;
  inputPayload: Record<string, unknown>;
  expectedOutputKeys: string[];
  config: CircuitBreakerConfig;
}

export interface ToolCallTrace {
  id: string;
  toolName: string;
  queryOrPath?: string;
  parameters: Record<string, unknown>;
  responsePayload?: Record<string, unknown> | unknown[];
  resultSummary: string;
  durationMs: number;
  timestamp: string;
  tokenEstimate: number;
  provenance?: DataProvenanceRecord;
}

export interface ReflectionStep {
  attempt: number;
  timestamp: string;
  errorTrace: string;
  tokensConsumed: number;
  correctionAction: string;
}

export interface ExecutionNode {
  id: string;
  label: string;
  role: SubAgentRole;
  description: string;
  status: NodeExecutionStatus;
  executionTimeMs: number;
  circuitBreaker: CircuitBreakerTelemetry;
  taskContract: TaskContract;
  rawInput: Record<string, unknown>;
  rawOutput?: Record<string, unknown>;
  reasoningSummary: string;
  toolCalls: ToolCallTrace[];
  proofs: ProofArtifact[];
  stagedChanges: StagedAction[];
  checkpointId?: string;
  errorMessage?: string;
  reflectionHistory?: ReflectionStep[];
}

export interface ExecutionEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  condition?: string;
}

export interface CheckpointSnapshot {
  checkpointId: string;
  milestoneName: string;
  timestamp: string;
  nodeId: string;
  completedNodeIds: string[];
  stateSnapshot: Record<string, unknown>;
  stagedActions: StagedAction[];
  proofsCount: number;
  summaryText: string;
}

export type PlanGateStatus =
  | 'NOT_INITIALIZED'
  | 'PLAN_GENERATED_LOCKED'
  | 'PLAN_APPROVED'
  | 'QUARANTINE_REVIEW'
  | 'EXECUTING'
  | 'HALTED'
  | 'COMPLETED';

export interface PlanStep {
  stepId: string;
  targetRole: SubAgentRole;
  title: string;
  description: string;
  dependencies: string[];
  statutoryObjective: string;
  expectedInvariants: string[];
  allocatedTokenBudget: number;
  allocatedTtlMs: number;
}

export interface ExecutionPlan {
  planId: string;
  caseReference: string;
  generatedAt: string;
  status: 'DRAFT' | 'LOCKED_AWAITING_APPROVAL' | 'APPROVED';
  globalObjective: string;
  explorationFindings: string[];
  steps: PlanStep[];
  dependencyGraph: Array<{ from: string; to: string; reason: string }>;
  approvedAt?: string;
  approvedBy?: string;
  planHash: string;
}

export interface SupervisoryReportSummary {
  totalNodes: number;
  completedNodes: number;
  trippedNodes: number;
  pendingReviewNodes: number;
  totalRecoveriesStaged: number;
  totalRisksStaged: number;
  proofsVerifiedCount: number;
  proofsFailedCount: number;
  circuitBreakersTrippedCount: number;
  humanSignOffStatus: 'UNREVIEWED' | 'PARTIALLY_REVIEWED' | 'FULLY_APPROVED';
}

export interface OrchestrationRun {
  runId: string;
  caseReference: string;
  title: string;
  startTime: string;
  endTime?: string;
  status: 'IDLE' | 'EXECUTING' | 'TRIPPED' | 'AWAITING_REVIEW' | 'PAUSED_AT_GATE' | 'COMPLETED';
  isPlanLocked: boolean;
  planGateStatus: PlanGateStatus;
  plan?: ExecutionPlan;
  nodes: ExecutionNode[];
  edges: ExecutionEdge[];
  activeNodeId?: string;
  checkpoints: CheckpointSnapshot[];
  summary: SupervisoryReportSummary;
  auditLog: Array<{ timestamp: string; event: string; level: 'INFO' | 'WARN' | 'ERROR' | 'AUDIT' }>;
}

// ==========================================
// Agent-Computer Interface (ACI) Types
// ==========================================

export interface PaginationParams {
  page: number;
  pageSize: number; // Strictly capped at 50 rows per request
}

export interface LedgerChunkResponse<T = Record<string, unknown>> {
  datasetName: string;
  page: number;
  pageSize: number;
  totalRows: number;
  totalPages: number;
  hasMore: boolean;
  rows: T[];
  schemaColumns: string[];
  provenance: DataProvenanceRecord;
}

export interface DateRangeQuery {
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  page?: number;
  pageSize?: number;
}

export interface EntitySearchQuery {
  entityQuery: string;
  caseSensitive?: boolean;
  page?: number;
  pageSize?: number;
}

export interface LedgerSchemaSummary {
  datasetName: string;
  totalRecords: number;
  columns: Array<{ name: string; type: string }>;
  dateRange?: { earliest: string; latest: string };
  monetaryBounds?: { min: number; max: number; sum: number };
}
