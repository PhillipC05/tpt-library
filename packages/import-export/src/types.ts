export type ImportStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface ImportError {
  row: number;
  field: string;
  message: string;
  value: string;
}

export interface ImportJob {
  id: string;
  type: 'catalog' | 'patron';
  status: ImportStatus;
  totalRows: number;
  processedRows: number;
  errorRows: number;
  errors: ImportError[];
  createdAt: Date;
  completedAt: Date | null;
}

export type ImportFormat = 'csv' | 'json';

export type ExportFormat = 'csv' | 'json' | 'dublin-core' | 'marc';
