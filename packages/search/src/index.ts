export type SearchFacet = {
  field: string;
  values: Array<{ value: string; count: number }>;
};

export type CatalogSearchResult = {
  id: string;
  title: string;
  score: number;
};

export type CatalogSearchResponse = {
  results: CatalogSearchResult[];
  facets: SearchFacet[];
  total: number;
};

export interface CatalogSearchClient {
  searchCatalog(query: string, limit?: number, offset?: number): Promise<CatalogSearchResponse>;
  health(): Promise<boolean>;
}

export {
  OpenSearchClient,
  type OpenSearchClientConfig,
} from './client.js';

export {
  CatalogIndexer,
  type CatalogRecord,
  CATALOG_INDEX,
} from './catalog-index.js';

export {
  catalogMapping,
} from './mapping.js';

export {
  FacetQueryBuilder,
  type AggregationBucket,
  type TermsAggregation,
  type AggregationBody,
  type ParsedFacet,
} from './facets.js';

export {
  CatalogSearchService,
  type CatalogSearchFilters,
  type PaginationParams,
  DEFAULT_PAGINATION,
} from './search.js';

export {
  SearchHealthChecker,
  type HealthStatus,
  type HealthCheckResult,
} from './health.js';

export {
  ReindexCommand,
  type ReindexResult,
  type DataSource,
} from './reindex.js';
