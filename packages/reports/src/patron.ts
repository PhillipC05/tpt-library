import type {
  ReportParams,
  ReportResult,
  PatronReportItem,
} from './types.js';

const MOCK_DATA: PatronReportItem[] = [
  { name: 'Alice Johnson', email: 'alice@example.com', activeLoans: 3, holds: 1, fines: 0, status: 'active' },
  { name: 'Bob Smith', email: 'bob@example.com', activeLoans: 7, holds: 2, fines: 12.50, status: 'active' },
  { name: 'Carol Davis', email: 'carol@example.com', activeLoans: 0, holds: 0, fines: 0, status: 'expired' },
  { name: 'David Wilson', email: 'david@example.com', activeLoans: 5, holds: 3, fines: 5.00, status: 'active' },
  { name: 'Eva Martinez', email: 'eva@example.com', activeLoans: 2, holds: 0, fines: 0, status: 'active' },
  { name: 'Frank Brown', email: 'frank@example.com', activeLoans: 0, holds: 1, fines: 25.00, status: 'suspended' },
  { name: 'Grace Lee', email: 'grace@example.com', activeLoans: 4, holds: 2, fines: 0, status: 'active' },
  { name: 'Henry Taylor', email: 'henry@example.com', activeLoans: 1, holds: 0, fines: 3.75, status: 'active' },
];

export class PatronReport {
  generate(params: ReportParams = {}): ReportResult<PatronReportItem> {
    let data = [...MOCK_DATA];

    if (params.branch) {
      data = data.slice(0, 5);
    }

    const totalLoans = data.reduce((sum, item) => sum + item.activeLoans, 0);
    const totalHolds = data.reduce((sum, item) => sum + item.holds, 0);
    const totalFines = data.reduce((sum, item) => sum + item.fines, 0);
    const activeCount = data.filter((item) => item.status === 'active').length;

    return {
      generatedAt: new Date().toISOString(),
      type: 'patron',
      params,
      data,
      summary: {
        totalPatrons: data.length,
        activePatrons: activeCount,
        totalActiveLoans: totalLoans,
        totalHolds: totalHolds,
        totalFinesOutstanding: totalFines,
      },
    };
  }
}
