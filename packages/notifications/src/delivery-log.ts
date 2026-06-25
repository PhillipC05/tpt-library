export type DeliveryLogEntry = {
  id: string;
  recipientEmail: string;
  subject: string;
  template: string;
  status: "sent" | "failed" | "pending";
  sentAt: Date;
  error?: string;
};

export interface DeliveryLogger {
  log(entry: Omit<DeliveryLogEntry, "id" | "sentAt">): Promise<DeliveryLogEntry>;
  getRecent(limit: number): Promise<DeliveryLogEntry[]>;
  getByPatron(patronId: string): Promise<DeliveryLogEntry[]>;
}
