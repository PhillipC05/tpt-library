import type { OpenSearchClient } from './client.js';
import { catalogMapping } from './mapping.js';
import { CatalogIndexer, CATALOG_INDEX, type CatalogRecord } from './catalog-index.js';

export type ReindexResult = {
  success: boolean;
  recordsIndexed: number;
  errors: string[];
};

export type DataSource = () => Promise<CatalogRecord[]>;

export class ReindexCommand {
  private client: OpenSearchClient;
  private indexer: CatalogIndexer;

  constructor(client: OpenSearchClient) {
    this.client = client;
    this.indexer = new CatalogIndexer(client);
  }

  async execute(dataSource: DataSource): Promise<ReindexResult> {
    const errors: string[] = [];

    try {
      await this.client.indicesDelete({ index: CATALOG_INDEX });
    } catch (error) {
      errors.push(`Failed to delete index: ${error instanceof Error ? error.message : String(error)}`);
    }

    try {
      await this.client.indicesCreate({
        index: CATALOG_INDEX,
        body: catalogMapping as Parameters<typeof this.client.indicesCreate>[0]['body'],
      });
    } catch (error) {
      errors.push(`Failed to create index: ${error instanceof Error ? error.message : String(error)}`);
      return {
        success: false,
        recordsIndexed: 0,
        errors,
      };
    }

    let records: CatalogRecord[];
    try {
      records = await dataSource();
    } catch (error) {
      errors.push(`Failed to fetch data: ${error instanceof Error ? error.message : String(error)}`);
      return {
        success: false,
        recordsIndexed: 0,
        errors,
      };
    }

    if (records.length === 0) {
      return {
        success: true,
        recordsIndexed: 0,
        errors,
      };
    }

    const BATCH_SIZE = 500;
    let indexed = 0;

    for (let i = 0; i < records.length; i += BATCH_SIZE) {
      const batch = records.slice(i, i + BATCH_SIZE);
      try {
        await this.indexer.indexBulk(batch);
        indexed += batch.length;
      } catch (error) {
        errors.push(
          `Failed to index batch at offset ${i}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }

    return {
      success: errors.length === 0,
      recordsIndexed: indexed,
      errors,
    };
  }
}
