import { z } from 'zod';

export const DataProvenanceZodSchema = z.object({
  sourcePath: z.string().min(1, 'Source path must be specified'),
  rawRowCount: z.number().int().nonnegative('Raw row count must be non-negative integer'),
  schemaSignature: z.string().regex(/^[a-f0-9]{64}$/, 'Schema signature must be 64-character SHA-256 hex string'),
  dataSha256: z.string().regex(/^[a-f0-9]{64}$/, 'Data checksum must be 64-character SHA-256 hex string'),
  timestamp: z.string().min(1, 'Timestamp is required')
});

export const SoAOutputZodSchema = z.object({
  variancesCount: z.number().int().nonnegative('variancesCount must be a non-negative integer'),
  flaggedCount: z.number().int().nonnegative('flaggedCount must be a non-negative integer'),
  totalVariance: z.number().nonnegative('totalVariance must be a non-negative number'),
  unexplainedGap: z.number().nonnegative('unexplainedGap must be a non-negative number'),
  trialBalanceNetSum: z.number().refine((val) => Math.abs(val) < 0.01, {
    message: 'Trial balance net debit/credit sum must equal zero'
  }),
  dataProvenance: z.array(DataProvenanceZodSchema).min(1, 'Must include cryptographic provenance for fetched ledgers')
});

export const AssetValuationOutputZodSchema = z.object({
  totalAssets: z.number().int().positive('totalAssets must be a positive integer'),
  highGapsCount: z.number().int().nonnegative('highGapsCount must be a non-negative integer'),
  totalGapValue: z.number().nonnegative('totalGapValue must be a non-negative number'),
  distressedWriteDowns: z.array(
    z.object({
      assetTag: z.string().min(1),
      netBookValue: z.number().nonnegative(),
      marketValue: z.number().nonnegative(),
      writeDownDelta: z.number().nonnegative()
    })
  ).min(1, 'Must report identified distressed write downs'),
  dataProvenance: z.array(DataProvenanceZodSchema).min(1, 'Must include cryptographic provenance for fixed assets')
});

export const TuvForensicsOutputZodSchema = z.object({
  flaggedCount: z.number().int().nonnegative('flaggedCount must be non-negative integer'),
  totalRecovery: z.number().nonnegative('totalRecovery must be non-negative number'),
  lookbackMonths: z.number().int().positive('lookbackMonths must be positive integer'),
  connectedTransfersCount: z.number().int().nonnegative('connectedTransfersCount must be non-negative integer'),
  dataProvenance: z.array(DataProvenanceZodSchema).min(1, 'Must include cryptographic provenance for bank flow queries')
});

export const PublicRegistersOutputZodSchema = z.object({
  landRegistryDiscrepancy: z.union([z.number().nonnegative(), z.boolean()]),
  gazetteVoidOutflows: z.number().nonnegative('gazetteVoidOutflows must be non-negative number'),
  phoenixEntityFlag: z.boolean(),
  companiesHouseStatus: z.string().min(1).optional(),
  hmrcPetitionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dataProvenance: z.array(DataProvenanceZodSchema).min(1, 'Must include cryptographic provenance for public registers')
});

export const DebtRecoveryOutputZodSchema = z.object({
  latePaymentTotal: z.number().nonnegative('latePaymentTotal must be non-negative number'),
  prescribedPartFund: z.number().nonnegative('prescribedPartFund must be non-negative number'),
  totalDebtors: z.number().int().positive().optional(),
  dataProvenance: z.array(DataProvenanceZodSchema).min(1, 'Must include cryptographic provenance for commercial debtors')
});

export type SoAOutputPayload = z.infer<typeof SoAOutputZodSchema>;
export type AssetValuationOutputPayload = z.infer<typeof AssetValuationOutputZodSchema>;
export type TuvForensicsOutputPayload = z.infer<typeof TuvForensicsOutputZodSchema>;
export type PublicRegistersOutputPayload = z.infer<typeof PublicRegistersOutputZodSchema>;
export type DebtRecoveryOutputPayload = z.infer<typeof DebtRecoveryOutputZodSchema>;
