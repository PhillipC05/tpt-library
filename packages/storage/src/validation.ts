export const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "application/pdf",
  "text/csv",
  "application/json",
  "application/epub+zip",
];

export const MAX_FILE_SIZE = 50 * 1024 * 1024;

export function validateFileType(mimeType: string): boolean {
  return ALLOWED_MIME_TYPES.includes(mimeType);
}

export function validateFileSize(size: number): boolean {
  return size > 0 && size <= MAX_FILE_SIZE;
}

export function validateFile(
  mimeType: string,
  size: number,
): { valid: boolean; error?: string } {
  if (!validateFileType(mimeType)) {
    return {
      valid: false,
      error: `File type '${mimeType}' is not allowed. Allowed types: ${ALLOWED_MIME_TYPES.join(", ")}`,
    };
  }

  if (!validateFileSize(size)) {
    if (size <= 0) {
      return { valid: false, error: "File size must be greater than 0 bytes" };
    }
    return {
      valid: false,
      error: `File size ${size} bytes exceeds maximum of ${MAX_FILE_SIZE} bytes (${Math.round(MAX_FILE_SIZE / 1024 / 1024)}MB)`,
    };
  }

  return { valid: true };
}
