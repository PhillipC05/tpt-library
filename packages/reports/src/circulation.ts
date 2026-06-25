import type {
  ReportParams,
  ReportResult,
  CirculationReportItem,
} from './types.js';

const MOCK_DATA: CirculationReportItem[] = [
  { date: '2026-01-01', checkouts: 142, returns: 138, renewals: 27 },
  { date: '2026-01-02', checkouts: 98, returns: 105, renewals: 19 },
  { date: '2026-01-03', checkouts: 167, returns: 154, renewals: 34 },
  { date: '2026-01-04', checkouts: 89, returns: 92, renewals: 15 },
  { date: '2026-01-05', checkouts: 134, returns: 128, renewals: 22 },
  { date: '2026-01-06', checkouts: 76, returns: 81, renewals: 11 },
  { date: '2026-01-07', checkouts: 155, returns: 149, renewals: 30 },
  { date: '2026-01-08', checkouts: 121, returns: 115, renewals: 24 },
  { date: '2026-01-09', checkouts: 143, returns: 137, renewals: 28 },
  { date: '2026-01-10', checkouts: 110, returns: 118, renewals: 20 },
];

export class CirculationReport {
  generate(params: ReportParams = {}): ReportResult<CirculationReportItem> {
    let data = [...MOCK_DATA];

    if (params.from) {
      data = data.filter((item) => item.date >= params.from!);
    }
    if (params.to) {
      data = data.filter((item) => item.date <= params.to!);
    }

    const totalCheckouts = data.reduce((sum, item) => sum + item.checkouts, 0);
    const totalReturns = data.reduce((sum, item) => sum + item.returns, 0);
    const totalRenewals = data.reduce((sum, item) => sum + item.renewals, 0);

    return {
      generatedAt: new Date().toISOString(),
      type: 'circulation',
      params,
      data,
      summary: {
        totalCheckouts,
        totalReturns,
        totalRenewals,
        dateRange: data.length,
      },
    };
  }
}
