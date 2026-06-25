import type {
  ReportParams,
  ReportResult,
  FinesReportItem,
} from './types.js';

const MOCK_DATA: FinesReportItem[] = [
  { patronName: 'Bob Smith', description: 'Overdue fine - Great Gatsby', amount: 2.50, status: 'unpaid', date: '2026-01-05' },
  { patronName: 'Bob Smith', description: 'Overdue fine - 1984', amount: 5.00, status: 'unpaid', date: '2026-01-08' },
  { patronName: 'Bob Smith', description: 'Overdue fine - Dune', amount: 5.00, status: 'unpaid', date: '2026-01-10' },
  { patronName: 'David Wilson', description: 'Overdue fine - Foundation', amount: 3.00, status: 'paid', date: '2026-01-03' },
  { patronName: 'David Wilson', description: 'Damage fine - Neuromancer', amount: 2.00, status: 'paid', date: '2026-01-06' },
  { patronName: 'Frank Brown', description: 'Overdue fine - Brave New World', amount: 10.00, status: 'unpaid', date: '2025-12-20' },
  { patronName: 'Frank Brown', description: 'Lost item - Slaughterhouse-Five', amount: 15.00, status: 'unpaid', date: '2025-12-28' },
  { patronName: 'Henry Taylor', description: 'Overdue fine - Catch-22', amount: 3.75, status: 'unpaid', date: '2026-01-09' },
];

export class FinesReport {
  generate(params: ReportParams = {}): ReportResult<FinesReportItem> {
    let data = [...MOCK_DATA];

    if (params.from) {
      data = data.filter((item) => item.date >= params.from!);
    }
    if (params.to) {
      data = data.filter((item) => item.date <= params.to!);
    }

    const totalAmount = data.reduce((sum, item) => sum + item.amount, 0);
    const unpaidAmount = data
      .filter((item) => item.status === 'unpaid')
      .reduce((sum, item) => sum + item.amount, 0);
    const paidAmount = totalAmount - unpaidAmount;

    return {
      generatedAt: new Date().toISOString(),
      type: 'fines',
      params,
      data,
      summary: {
        totalFines: data.length,
        totalAmount,
        unpaidAmount,
        paidAmount,
      },
    };
  }
}
