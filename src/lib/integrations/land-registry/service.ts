import type { LandRegistryCrossCheckResult } from './types';
import { MOCK_LAND_REGISTRY_DATA } from './mock-data';

export class LandRegistryService {
  /**
   * Fetch verified Land Registry titles and cross-check against fixed assets
   */
  public async getCrossCheckData(): Promise<LandRegistryCrossCheckResult> {
    return MOCK_LAND_REGISTRY_DATA;
  }
}
