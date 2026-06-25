import { StorageClient } from "./client.js";
import { validateFile, MAX_FILE_SIZE } from "./validation.js";

export interface UploadResult {
  key: string;
  url: string;
  size: number;
  contentType: string;
}

export interface DigitalAsset {
  title: string;
  format: string;
  file: File | Blob;
}

export class UploadService {
  private client: StorageClient;

  constructor(client: StorageClient) {
    this.client = client;
  }

  async uploadFile(file: File | Blob, key: string): Promise<UploadResult> {
    const contentType = file.type || "application/octet-stream";
    const size = file.size;

    const validation = validateFile(contentType, size);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    await this.client.upload(key, buffer, contentType);

    return {
      key,
      url: await this.client.getSignedUrl(key, 3600),
      size,
      contentType,
    };
  }

  async uploadDigitalAsset(asset: DigitalAsset): Promise<UploadResult> {
    const sanitizedTitle = asset.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const key = `digital-assets/${sanitizedTitle}.${asset.format}`;

    return this.uploadFile(asset.file, key);
  }
}
