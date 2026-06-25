export type AggregationBucket = {
  key: string;
  doc_count: number;
};

export type TermsAggregation = {
  terms: {
    field: string;
    size: number;
  };
};

export type AggregationBody = {
  aggregations: Record<string, TermsAggregation>;
};

export type ParsedFacet = {
  field: string;
  values: Array<{ value: string; count: number }>;
};

export class FacetQueryBuilder {
  private defaultSize: number;

  constructor(defaultSize: number = 10) {
    this.defaultSize = defaultSize;
  }

  buildAggregations(fields: string[]): AggregationBody {
    const aggregations: Record<string, TermsAggregation> = {};

    for (const field of fields) {
      aggregations[field] = {
        terms: {
          field,
          size: this.defaultSize,
        },
      };
    }

    return { aggregations };
  }

  parseAggregationResults(
    aggregations: Record<string, { buckets: AggregationBucket[] }>,
  ): ParsedFacet[] {
    return Object.entries(aggregations).map(([field, agg]) => ({
      field,
      values: agg.buckets.map((bucket) => ({
        value: bucket.key,
        count: bucket.doc_count,
      })),
    }));
  }
}
