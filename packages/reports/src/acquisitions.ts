import type {
  ReportParams,
  ReportResult,
  AcquisitionsReportItem,
} from './types.js';

const MOCK_DATA: AcquisitionsReportItem[] = [
  { vendor: 'Baker & Taylor', totalOrders: 145, totalSpent: 12450.00, pendingOrders: 12 },
  { vendor: 'Ingram Library Services', totalOrders: 98, totalSpent: 8720.50, pendingOrders: 8 },
  { vendor: 'EBSCO', totalOrders: 67, totalSpent: 5430.00, pendingOrders: 5 },
  { vendor: 'OCLC', totalOrders: 34, totalSpent: 2890.75, pendingOrders: 3 },
  { vendor: 'Gale (Cengage)', totalOrders: 52, totalSpent: 4100.25, pendingOrders: 7 },
  { vendor: 'ProQuest', totalOrders: 28, totalSpent: 3250.00, pendingOrders: 2 },
];

export class AcquisitionsReport {
  generate(params: ReportParams = {}): ReportResult<AcquisitionsReportItem> {
    let data = [...MOCK_DATA];

    if (params.branch) {
      data = data.slice(0, 3);
    }

    const totalOrders = data.reduce(
      (sum, item) => sum + item.totalOrders,
      0,
    );
    const totalSpent = data.reduce((sum, item) => sum + item.totalSpent, 0);
    const pendingOrders = data.reduce(
      (sum, item) => sum + item.pendingOrders,
      0,
    );

    return {
      generatedAt: new Date().toISOString(),
      type: 'acquisitions',
      params,
      data,
      summary: {
        totalVendors: data.length,
        totalOrders,
        totalSpent: Math.round(totalSpent * 100) / 100,
        pendingOrders,
      },
    };
  }
}
