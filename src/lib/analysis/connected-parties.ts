import type {
  ShareholderRecord,
  DirectorRecord,
  BankTransactionRecord,
  ConnectedPartyResult
} from '../types';

/**
 * Map connected parties under Insolvency Act 1986 Section 435.
 * Cross-references directors, shareholders, known associates, and bank transaction counterparties.
 */
export function mapConnectedParties(
  shareholderReg: ShareholderRecord[],
  directorReg: DirectorRecord[],
  directorRelationships: Record<string, string> = {},
  bankTxns: BankTransactionRecord[] = []
): ConnectedPartyResult[] {
  const connected: ConnectedPartyResult[] = [];
  const processedNames = new Set<string>();

  // 1. Process shareholders
  for (const sh of shareholderReg) {
    const name = sh.name.trim();
    if (!name) continue;
    processedNames.add(name.toLowerCase());

    let role = 'shareholder';
    let s435Connected = false;
    let detail = '';

    // Check if director
    if (directorReg.some((d) => d.name.toLowerCase() === name.toLowerCase())) {
      role = 'director';
      s435Connected = true;
      detail = 'Statutory director (s.435(2))';
    }

    // Check family or company relationship dictionary
    for (const [relType, relName] of Object.entries(directorRelationships)) {
      if (
        relName &&
        (name.toLowerCase().includes(relName.toLowerCase()) ||
          relName.toLowerCase().includes(name.toLowerCase()))
      ) {
        s435Connected = true;
        detail = `${relType}: ${relName} (s.435(8))`;
      }
    }

    // Check if relationship specified on shareholder record
    if (sh.relationship && sh.relationship.toLowerCase().includes('connected')) {
      s435Connected = true;
      detail = sh.relationship;
    }

    // Significant shareholding (>20% or >50%)
    const pct = typeof sh.shareholding_pct === 'number' ? sh.shareholding_pct : parseFloat(String(sh.shareholding_pct)) || 0;
    if (pct >= 50) {
      s435Connected = true;
      detail = detail ? `${detail}; Controlling shareholder (${pct}%)` : `Controlling shareholder (${pct}%)`;
    }

    // Calculate transaction total if present in bank txns
    const txns = bankTxns.filter((t) =>
      t.counterparty.toLowerCase().includes(name.toLowerCase())
    );
    const txnsTotal = txns.reduce((sum, t) => sum + Math.abs(t.amount), 0);

    connected.push({
      name,
      role,
      shareholding_pct: sh.shareholding_pct,
      s435_connected: s435Connected ? 'Y' : 'N',
      relationship_detail: detail,
      total_transactions_value: txnsTotal,
      flag: s435Connected ? 'REVIEW - s.435 connected party' : 'OK'
    });
  }

  // 2. Process directors not in shareholder list
  for (const dir of directorReg) {
    const name = dir.name.trim();
    if (!name || processedNames.has(name.toLowerCase())) continue;
    processedNames.add(name.toLowerCase());

    const txns = bankTxns.filter((t) =>
      t.counterparty.toLowerCase().includes(name.toLowerCase())
    );
    const txnsTotal = txns.reduce((sum, t) => sum + Math.abs(t.amount), 0);

    connected.push({
      name,
      role: 'director',
      shareholding_pct: dir.shares_held_pct || 0,
      s435_connected: 'Y',
      relationship_detail: `${dir.role || 'Director'} (s.435(2))`,
      total_transactions_value: txnsTotal,
      flag: 'REVIEW - statutory director'
    });
  }

  return connected;
}
