export type { StorageConfig } from "./config.js";
export { createConfig } from "./config.js";

export { StorageClient } from "./client.js";

export type { UploadResult, DigitalAsset } from "./upload.js";
export { UploadService } from "./upload.js";

export {
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE,
  validateFileType,
  validateFileSize,
  validateFile,
} from "./validation.js";

export type { UserRole } from "./access.js";
export { FileAccessControl } from "./access.js";

export type { ScanResult, VirusScanner } from "./virus-scan.js";
export { ClamAVScanner, NoopVirusScanner } from "./virus-scan.js";
