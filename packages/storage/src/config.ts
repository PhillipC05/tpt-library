export interface StorageConfig {
  endpoint: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  useSSL: boolean;
  forcePathStyle: boolean;
}

export function createConfig(): StorageConfig {
  return {
    endpoint: process.env.S3_ENDPOINT || "localhost:9000",
    region: process.env.S3_REGION || "us-east-1",
    bucket: process.env.S3_BUCKET || "tpt-storage",
    accessKeyId: process.env.S3_ACCESS_KEY || "minioadmin",
    secretAccessKey: process.env.S3_SECRET_KEY || "minioadmin",
    useSSL: process.env.S3_SSL === "true",
    forcePathStyle: process.env.S3_PATH_STYLE !== "false",
  };
}
