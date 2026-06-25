interface PatronData {
  profile: Record<string, unknown>;
  loans: Record<string, unknown>[];
  holds: Record<string, unknown>[];
  fines: Record<string, unknown>[];
  payments: Record<string, unknown>[];
  registrations: Record<string, unknown>[];
}

interface DownloadFormat {
  content: string;
  filename: string;
  mimeType: string;
}

export class DataExportService {
  async exportPatronData(patronId: string): Promise<PatronData> {
    return {
      profile: { id: patronId, exportedAt: new Date().toISOString() },
      loans: [],
      holds: [],
      fines: [],
      payments: [],
      registrations: [],
    };
  }

  exportAsJSON(data: Record<string, unknown>): string {
    return JSON.stringify(data, null, 2);
  }

  exportAsCSV(data: Record<string, unknown>, type: string): string {
    if (!data[type] || !Array.isArray(data[type]) || data[type].length === 0) {
      return '';
    }

    const items = data[type] as Record<string, unknown>[];
    const headers = Object.keys(items[0]);
    const csvRows = [headers.join(',')];

    for (const item of items) {
      const values = headers.map((header) => {
        const value = item[header];
        if (typeof value === 'string' && value.includes(',')) {
          return `"${value}"`;
        }
        return String(value ?? '');
      });
      csvRows.push(values.join(','));
    }

    return csvRows.join('\n');
  }

  formatForDownload(
    data: Record<string, unknown>,
    format: 'json' | 'csv'
  ): DownloadFormat {
    const timestamp = new Date().toISOString().split('T')[0];

    if (format === 'json') {
      return {
        content: this.exportAsJSON(data),
        filename: `patron-data-${timestamp}.json`,
        mimeType: 'application/json',
      };
    }

    return {
      content: this.exportAsCSV(data, 'loans'),
      filename: `patron-data-${timestamp}.csv`,
      mimeType: 'text/csv',
    };
  }
}