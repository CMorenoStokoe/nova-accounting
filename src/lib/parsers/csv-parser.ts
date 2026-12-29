import Papa from 'papaparse';

/**
 * Clean and convert raw string value to number
 * Handles negatives like (500), -500, strings with currency symbols and commas.
 */
export function cleanNumber(val: unknown, defaultVal = 0): number {
  if (val === null || val === undefined || val === '') return defaultVal;
  if (typeof val === 'number') return isNaN(val) ? defaultVal : val;

  let str = String(val).trim();
  if (str === '') return defaultVal;

  let isNegative = false;
  if (str.startsWith('(') && str.endsWith(')')) {
    isNegative = true;
    str = str.slice(1, -1);
  } else if (str.startsWith('-')) {
    isNegative = true;
    str = str.slice(1);
  }

  // Strip £, $, €, commas, spaces
  str = str.replace(/[£$€,\s]/g, '');
  const parsed = parseFloat(str);
  if (isNaN(parsed)) return defaultVal;

  return isNegative ? -parsed : parsed;
}

/**
 * Standardize date strings to YYYY-MM-DD
 */
export function cleanDate(val: unknown): string {
  if (!val) return '';
  const str = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;

  // Handle DD/MM/YYYY
  const ukMatch = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (ukMatch) {
    const day = ukMatch[1].padStart(2, '0');
    const month = ukMatch[2].padStart(2, '0');
    const year = ukMatch[3];
    return `${year}-${month}-${day}`;
  }

  const d = new Date(str);
  if (!isNaN(d.getTime())) {
    return d.toISOString().split('T')[0];
  }
  return str;
}

/**
 * Parse CSV text into array of generic objects with header normalization
 */
export function parseCsvText<T = Record<string, string>>(csvText: string): T[] {
  if (!csvText || !csvText.trim()) return [];
  const results = Papa.parse<T>(csvText.trim(), {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (header: string) => header.trim().toLowerCase().replace(/[\s\-\/\.]+/g, '_')
  });

  return results.data || [];
}
