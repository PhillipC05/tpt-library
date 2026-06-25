import { createHash, createHmac } from "node:crypto";
import type { StorageConfig } from "./config.js";

export class StorageClient {
  private config: StorageConfig;
  private baseUrl: string;

  constructor(config: StorageConfig) {
    this.config = config;
    const protocol = config.useSSL ? "https" : "http";
    this.baseUrl = `${protocol}://${config.endpoint}`;
  }

  private async signRequest(
    method: string,
    path: string,
    headers: Record<string, string>,
    body?: Buffer,
    expiresIn?: number,
  ): Promise<Record<string, string>> {
    const now = new Date();
    const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
    const dateStamp = amzDate.slice(0, 8);

    const signedHeaders = Object.keys(headers)
      .sort()
      .map((h) => h.toLowerCase())
      .join(";");

    const payloadHash = body
      ? createHash("sha256").update(body).digest("hex")
      : "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";

    const canonicalHeaders = Object.keys(headers)
      .sort()
      .map((h) => `${h.toLowerCase()}:${headers[h].trim()}`)
      .join("\n");

    const canonicalRequest = [
      method,
      path,
      "",
      canonicalHeaders,
      "",
      signedHeaders,
      payloadHash,
    ].join("\n");

    const credentialScope = `${dateStamp}/${this.config.region}/s3/aws4_request`;
    const stringToSign = [
      "AWS4-HMAC-SHA256",
      amzDate,
      credentialScope,
      createHash("sha256").update(canonicalRequest).digest("hex"),
    ].join("\n");

    const signingKey = [
      "AWS4",
      this.config.secretAccessKey,
      dateStamp,
      this.config.region,
      "s3",
      "aws4_request",
    ].reduce(
      (key, data) => createHmac("sha256", key).update(data).digest(),
      Buffer.alloc(0),
    );

    const signature = createHmac("sha256", signingKey)
      .update(stringToSign)
      .digest("hex");

    const authHeader = `AWS4-HMAC-SHA256 Credential=${this.config.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

    const result: Record<string, string> = {
      ...headers,
      Authorization: authHeader,
      "x-amz-date": amzDate,
      "x-amz-content-sha256": payloadHash,
    };

    if (expiresIn) {
      result["x-amz-expires"] = expiresIn.toString();
    }

    return result;
  }

  async upload(key: string, body: Buffer, contentType: string): Promise<void> {
    const headers: Record<string, string> = {
      "Content-Type": contentType,
      Host: this.config.endpoint,
    };

    const signedHeaders = await this.signRequest(
      "PUT",
      `/${this.config.bucket}/${key}`,
      headers,
      body,
    );

    const response = await fetch(`${this.baseUrl}/${this.config.bucket}/${key}`, {
      method: "PUT",
      headers: signedHeaders,
      body,
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.status} ${response.statusText}`);
    }
  }

  async download(key: string): Promise<Buffer> {
    const headers: Record<string, string> = {
      Host: this.config.endpoint,
    };

    const signedHeaders = await this.signRequest(
      "GET",
      `/${this.config.bucket}/${key}`,
      headers,
    );

    const response = await fetch(`${this.baseUrl}/${this.config.bucket}/${key}`, {
      method: "GET",
      headers: signedHeaders,
    });

    if (!response.ok) {
      throw new Error(`Download failed: ${response.status} ${response.statusText}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
  }

  async delete(key: string): Promise<void> {
    const headers: Record<string, string> = {
      Host: this.config.endpoint,
    };

    const signedHeaders = await this.signRequest(
      "DELETE",
      `/${this.config.bucket}/${key}`,
      headers,
    );

    const response = await fetch(`${this.baseUrl}/${this.config.bucket}/${key}`, {
      method: "DELETE",
      headers: signedHeaders,
    });

    if (!response.ok) {
      throw new Error(`Delete failed: ${response.status} ${response.statusText}`);
    }
  }

  async getSignedUrl(key: string, expiresIn: number = 3600): Promise<string> {
    const now = new Date();
    const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
    const dateStamp = amzDate.slice(0, 8);

    const credentialScope = `${dateStamp}/${this.config.region}/s3/aws4_request`;
    const payloadHash = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";

    const canonicalRequest = [
      "GET",
      `/${this.config.bucket}/${key}`,
      `X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=${encodeURIComponent(this.config.accessKeyId + "/" + credentialScope)}&X-Amz-Date=${amzDate}&X-Amz-Expires=${expiresIn}&X-Amz-SignedHeaders=host`,
      "host:" + this.config.endpoint,
      "",
      "host",
      payloadHash,
    ].join("\n");

    const stringToSign = [
      "AWS4-HMAC-SHA256",
      amzDate,
      credentialScope,
      createHash("sha256").update(canonicalRequest).digest("hex"),
    ].join("\n");

    const signingKey = [
      "AWS4",
      this.config.secretAccessKey,
      dateStamp,
      this.config.region,
      "s3",
      "aws4_request",
    ].reduce(
      (key, data) => createHmac("sha256", key).update(data).digest(),
      Buffer.alloc(0),
    );

    const signature = createHmac("sha256", signingKey)
      .update(stringToSign)
      .digest("hex");

    const protocol = this.config.useSSL ? "https" : "http";
    const params = new URLSearchParams({
      "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
      "X-Amz-Credential": `${this.config.accessKeyId}/${credentialScope}`,
      "X-Amz-Date": amzDate,
      "X-Amz-Expires": expiresIn.toString(),
      "X-Amz-SignedHeaders": "host",
      "X-Amz-Signature": signature,
    });

    return `${protocol}://${this.config.endpoint}/${this.config.bucket}/${key}?${params.toString()}`;
  }

  async listKeys(prefix: string): Promise<string[]> {
    const headers: Record<string, string> = {
      Host: this.config.endpoint,
    };

    const url = new URL(`/${this.config.bucket}`, this.baseUrl);
    url.searchParams.set("prefix", prefix);
    url.searchParams.set("list-type", "2");

    const pathWithQuery = `${url.pathname}${url.search}`;
    const signedHeaders = await this.signRequest("GET", pathWithQuery, headers);

    const response = await fetch(`${url.toString()}`, {
      method: "GET",
      headers: signedHeaders,
    });

    if (!response.ok) {
      throw new Error(`List failed: ${response.status} ${response.statusText}`);
    }

    const text = await response.text();
    const keyMatches = text.match(/<Key>([^<]+)<\/Key>/g) || [];
    return keyMatches.map((match) => match.replace(/<\/?Key>/g, ""));
  }
}
