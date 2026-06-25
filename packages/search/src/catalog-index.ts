import type { OpenSearchClient } from './client.js';
import { catalogMapping } from './mapping.js';

export type CatalogRecord = {
  id: string;
  title: string;
  author?: string;
  isbn?: string;
  format?: string;
  subjects?: string[];
  publisher?: string;
  year?: number;
  description?: string;
  availability?: string;
  branch?: string;
  copies_count?: number;
};

export const CATALOG_INDEX = 'catalog';

export class CatalogIndexer {
  private client: OpenSearchClient;

  constructor(client: OpenSearchClient) {
    this.client = client;
  }

  async indexRecord(record: CatalogRecord): Promise<void> {
    const { id, ...document } = record;
    await this.client.index({
      index: CATALOG_INDEX,
      id,
      body: {
        ...document,
        subjects: document.subjects?.join(', '),
      },
    });
  }

  async indexBulk(records: CatalogRecord[]): Promise<void> {
    if (records.length === 0) return;

    const body: unknown[] = [];
    for (const record of records) {
      body.push({ index: { _index: CATALOG_INDEX, _id: record.id } });
      body.push({
        title: record.title,
        author: record.author,
        isbn: record.isbn,
        format: record.format,
        subjects: record.subjects?.join(', '),
        publisher: record.publisher,
        year: record.year,
        description: record.description,
        availability: record.availability,
        branch: record.branch,
        copies_count: record.copies_count,
      });
    }

    await this.client.bulk({
      index: CATALOG_INDEX,
      body: body as Parameters<typeof this.client.bulk>[0]['body'],
    });
  }

  async deleteRecord(id: string): Promise<void> {
    await this.client.delete({
      index: CATALOG_INDEX,
      id,
    });
  }

  async ensureIndex(): Promise<void> {
    const exists = await this.client.indicesExists({ index: CATALOG_INDEX });
    if (!exists) {
      await this.client.indicesCreate({
        index: CATALOG_INDEX,
        body: catalogMapping as Parameters<typeof this.client.indicesCreate>[0]['body'],
      });
    }
  }

  async reindexAll(dataSource: () => Promise<CatalogRecord[]>): Promise<void> {
    const records = await dataSource();
    await this.client.indicesDelete({ index: CATALOG_INDEX });
    await this.client.indicesCreate({
      index: CATALOG_INDEX,
      body: catalogMapping as Parameters<typeof this.client.indicesCreate>[0]['body'],
    });
    await this.indexBulk(records);
  }
}
