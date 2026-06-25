import type { OpenSearchClient } from './client.js';
import { FacetQueryBuilder } from './facets.js';
import { CATALOG_INDEX } from './catalog-index.js';
import type { SearchFacet, CatalogSearchResult, CatalogSearchResponse } from './index.js';

export type CatalogSearchFilters = {
  format?: string;
  availability?: string;
  branch?: string;
};

export type PaginationParams = {
  limit: number;
  offset: number;
};

export const DEFAULT_PAGINATION: PaginationParams = {
  limit: 20,
  offset: 0,
};

export class CatalogSearchService {
  private client: OpenSearchClient;
  private facetBuilder: FacetQueryBuilder;

  constructor(client: OpenSearchClient) {
    this.client = client;
    this.facetBuilder = new FacetQueryBuilder();
  }

  async search(
    query: string,
    filters?: CatalogSearchFilters,
    pagination: PaginationParams = DEFAULT_PAGINATION,
    facetFields: string[] = ['format', 'availability', 'branch'],
  ): Promise<CatalogSearchResponse> {
    const must: Record<string, unknown>[] = [];

    if (query) {
      must.push({
        multi_match: {
          query,
          fields: ['title^3', 'author^2', 'isbn', 'description'],
          fuzziness: 'AUTO',
        },
      });
    } else {
      must.push({ match_all: {} });
    }

    const filter: Record<string, unknown>[] = [];

    if (filters?.format) {
      filter.push({ term: { format: filters.format } });
    }
    if (filters?.availability) {
      filter.push({ term: { availability: filters.availability } });
    }
    if (filters?.branch) {
      filter.push({ term: { branch: filters.branch } });
    }

    const aggregations = this.facetBuilder.buildAggregations(facetFields);

    const body = {
      query: {
        bool: {
          must,
          ...(filter.length > 0 && { filter }),
        },
      },
      from: pagination.offset,
      size: pagination.limit,
      ...aggregations,
    };

    const response = await this.client.search({
      index: CATALOG_INDEX,
      body,
    });

    const results: CatalogSearchResult[] = (response.hits?.hits ?? []).map((hit: Record<string, unknown>) => ({
      id: hit._id as string,
      title: (hit._source as Record<string, unknown>)?.title as string,
      score: hit._score as number,
    }));

    const facets: SearchFacet[] = [];
    if (response.aggregations) {
      const parsed = this.facetBuilder.parseAggregationResults(
        response.aggregations as Record<string, { buckets: Array<{ key: string; doc_count: number }> }>,
      );
      for (const facet of parsed) {
        facets.push({
          field: facet.field,
          values: facet.values,
        });
      }
    }

    const total = response.hits?.total;
    const totalHits = typeof total === 'number'
      ? total
      : (total as Record<string, unknown>)?.value as number ?? 0;

    return {
      results,
      facets,
      total: totalHits,
    };
  }
}
