import { StorageClient } from "./client.js";

export type UserRole = "ADMINISTRATOR" | "LIBRARIAN" | "PATRON";

export class FileAccessControl {
  private client: StorageClient;

  constructor(client: StorageClient) {
    this.client = client;
  }

  getPublicUrl(key: string): string {
    const protocol = (this.client as any).config?.useSSL ? "https" : "http";
    const endpoint = (this.client as any).config?.endpoint || "localhost:9000";
    const bucket = (this.client as any).config?.bucket || "tpt-storage";
    return `${protocol}://${endpoint}/${bucket}/${key}`;
  }

  async getSignedDownloadUrl(
    key: string,
    expiresIn: number = 3600,
  ): Promise<string> {
    return this.client.getSignedUrl(key, expiresIn);
  }

  canAccess(key: string, userRole: UserRole): boolean {
    if (userRole === "ADMINISTRATOR" || userRole === "LIBRARIAN") {
      return true;
    }

    if (userRole === "PATRON") {
      return key.startsWith("public/") || key.startsWith("digital-assets/");
    }

    return false;
  }
}
