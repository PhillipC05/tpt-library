export type ReportType =
  | 'circulation'
  | 'inventory'
  | 'patron'
  | 'fines'
  | 'events'
  | 'digital'
  | 'acquisitions'
  | 'interlibrary';

export interface ReportParams {
  from?: string;
  to?: string;
  branch?: string;
  format?: 'json' | 'csv';
}

export interface ReportResult<T> {
  generatedAt: string;
  type: ReportType;
  params: ReportParams;
  data: T[];
  summary: Record<string, unknown>;
}

export interface CirculationReportItem {
  date: string;
  checkouts: number;
  returns: number;
  renewals: number;
}

export interface InventoryReportItem {
  format: string;
  total: number;
  available: number;
  checkedOut: number;
  lost: number;
}

export interface PatronReportItem {
  name: string;
  email: string;
  activeLoans: number;
  holds: number;
  fines: number;
  status: string;
}

export interface FinesReportItem {
  patronName: string;
  description: string;
  amount: number;
  status: string;
  date: string;
}

export interface EventsReportItem {
  title: string;
  date: string;
  registrations: number;
  capacity: number;
  attendance: number;
}

export interface DigitalReportItem {
  title: string;
  format: string;
  downloads: number;
  size: number;
}

export interface AcquisitionsReportItem {
  vendor: string;
  totalOrders: number;
  totalSpent: number;
  pendingOrders: number;
}

export interface ILLReportItem {
  partner: string;
  borrowed: number;
  lent: number;
  pending: number;
}
