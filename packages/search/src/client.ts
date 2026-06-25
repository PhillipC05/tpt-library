import { Client, RequestParams, type ClientOptions } from '@opensearch-project/opensearch';

export type OpenSearchClientConfig = {
  node: string;
  auth?: ClientOptions['auth'];
  timeout?: number;
};

export class OpenSearchClient {
  private client: Client;
  private timeout: number;

  constructor(config: OpenSearchClientConfig) {
    this.timeout = config.timeout ?? 30000;

    this.client = new Client({
      node: config.node,
      auth: config.auth,
      requestTimeout: this.timeout,
    });
  }

  async search(params: RequestParams.Search) {
    const response = await this.client.search(params);
    return response.body;
  }

  async index(params: RequestParams.Index) {
    const response = await this.client.index(params);
    return response.body;
  }

  async bulk(params: RequestParams.Bulk) {
    const response = await this.client.bulk(params);
    return response.body;
  }

  async delete(params: RequestParams.Delete) {
    const response = await this.client.delete(params);
    return response.body;
  }

  async indicesDelete(params: RequestParams.IndicesDelete) {
    const response = await this.client.indices.delete(params);
    return response.body;
  }

  async indicesCreate(params: RequestParams.IndicesCreate) {
    const response = await this.client.indices.create(params);
    return response.body;
  }

  async indicesExists(params: RequestParams.IndicesExists) {
    const response = await this.client.indices.exists(params);
    return response.body;
  }

  async clusterHealth() {
    const response = await this.client.cluster.health();
    return response.body;
  }

  async ping(): Promise<boolean> {
    try {
      await this.client.ping();
      return true;
    } catch {
      return false;
    }
  }

  getClient(): Client {
    return this.client;
  }
}
