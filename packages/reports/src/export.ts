import type { ReportResult } from './types.js';

export class ReportExporter {
  toJSON(result: ReportResult<unknown>): string {
    return JSON.stringify(result, null, 2);
  }

  toCSV(result: ReportResult<unknown>): string {
    if (result.data.length === 0) return '';

    const headers = Object.keys(result.data[0] as object);
    const rows = result.data.map((item) =>
      headers
        .map((header) => {
          const value = (item as Record<string, unknown>)[header];
          const str = String(value ?? '');
          return str.includes(',') || str.includes('"') || str.includes('\n')
            ? `"${str.replace(/"/g, '""')}"`
            : str;
        })
        .join(','),
    );

    return [headers.join(','), ...rows].join('\n');
  }

  exportReport(
    result: ReportResult<unknown>,
    format: 'json' | 'csv',
  ): string {
    switch (format) {
      case 'csv':
        return this.toCSV(result);
      case 'json':
      default:
        return this.toJSON(result);
    }
  }
}
