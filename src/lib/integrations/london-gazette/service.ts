import type { LondonGazetteCrossCheckResult } from './types';
import { MOCK_LONDON_GAZETTE_DATA } from './mock-data';

export class LondonGazetteService {
  /**
   * Fetch Gazette statutory notices and cross-check against bank transactions
   */
  public async getCrossCheckData(): Promise<LondonGazetteCrossCheckResult> {
    return MOCK_LONDON_GAZETTE_DATA;
  }
}
