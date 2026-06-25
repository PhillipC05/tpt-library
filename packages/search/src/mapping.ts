export const catalogMapping = {
  settings: {
    number_of_shards: 1,
    number_of_replicas: 0,
  },
  mappings: {
    properties: {
      title: {
        type: 'text',
        analyzer: 'standard',
      },
      author: {
        type: 'text',
      },
      isbn: {
        type: 'keyword',
      },
      format: {
        type: 'keyword',
      },
      subjects: {
        type: 'text',
      },
      publisher: {
        type: 'text',
      },
      year: {
        type: 'integer',
      },
      description: {
        type: 'text',
      },
      availability: {
        type: 'keyword',
      },
      branch: {
        type: 'keyword',
      },
      copies_count: {
        type: 'integer',
      },
    },
  },
};
