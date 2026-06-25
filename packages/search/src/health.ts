import type { OpenSearchClient } from './client.js';
import { CATALOG_INDEX } from './catalog-index.js';

export type HealthStatus = 'healthy' | 'unhealthy';

export type HealthCheckResult = {
  status: HealthStatus;
  cluster: string;
  indices: string[];
};

export class SearchHealthChecker {
  private client: OpenSearchClient;

  constructor(client: OpenSearchClient) {
    this.client = client;
  }

  async check(): Promise<HealthCheckResult> {
    try {
      const clusterHealth = await this.client.clusterHealth();
      const indexExists = await this.client.indicesExists({ index: CATALOG_INDEX });
      const indices = indexExists ? [CATALOG_INDEX] : [];

      return {
        status: clusterHealth.cluster_name ? 'healthy' : 'unhealthy',
        cluster: clusterHealth.cluster_name,
        indices,
      };
    } catch {
      return {
        status: 'unhealthy',
        cluster: '',
        indices: [],
      };
    }
  }
}
