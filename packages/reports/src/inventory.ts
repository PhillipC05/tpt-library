import type {
  ReportParams,
  ReportResult,
  InventoryReportItem,
} from './types.js';

const MOCK_DATA: InventoryReportItem[] = [
  { format: 'Book', total: 12450, available: 9800, checkedOut: 2350, lost: 300 },
  { format: 'eBook', total: 3200, available: 3200, checkedOut: 0, lost: 0 },
  { format: 'DVD', total: 1800, available: 1350, checkedOut: 410, lost: 40 },
  { format: 'Audiobook', total: 950, available: 870, checkedOut: 75, lost: 5 },
  { format: 'Magazine', total: 420, available: 380, checkedOut: 35, lost: 5 },
  { format: 'CD', total: 2100, available: 1780, checkedOut: 290, lost: 30 },
  { format: 'Newspaper', total: 85, available: 80, checkedOut: 5, lost: 0 },
];

export class InventoryReport {
  generate(params: ReportParams = {}): ReportResult<InventoryReportItem> {
    let data = [...MOCK_DATA];

    if (params.branch) {
      data = data.map((item) => ({
        ...item,
        total: Math.round(item.total * 0.6),
        available: Math.round(item.available * 0.6),
        checkedOut: Math.round(item.checkedOut * 0.6),
        lost: Math.round(item.lost * 0.6),
      }));
    }

    const totalItems = data.reduce((sum, item) => sum + item.total, 0);
    const totalAvailable = data.reduce((sum, item) => sum + item.available, 0);
    const totalCheckedOut = data.reduce(
      (sum, item) => sum + item.checkedOut,
      0,
    );
    const totalLost = data.reduce((sum, item) => sum + item.lost, 0);

    return {
      generatedAt: new Date().toISOString(),
      type: 'inventory',
      params,
      data,
      summary: {
        totalItems,
        totalAvailable,
        totalCheckedOut,
        totalLost,
        formats: data.length,
      },
    };
  }
}
