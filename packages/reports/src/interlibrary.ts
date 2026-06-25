import type {
  ReportParams,
  ReportResult,
  ILLReportItem,
} from './types.js';

const MOCK_DATA: ILLReportItem[] = [
  { partner: 'Metro Public Library', borrowed: 45, lent: 38, pending: 5 },
  { partner: 'University Library System', borrowed: 62, lent: 28, pending: 12 },
  { partner: 'County Library Network', borrowed: 31, lent: 44, pending: 3 },
  { partner: 'State Digital Consortium', borrowed: 78, lent: 15, pending: 8 },
  { partner: 'Regional Academic Center', borrowed: 23, lent: 32, pending: 2 },
  { partner: 'Community College Libraries', borrowed: 19, lent: 27, pending: 6 },
];

export class ILLReport {
  generate(params: ReportParams = {}): ReportResult<ILLReportItem> {
    let data = [...MOCK_DATA];

    if (params.branch) {
      data = data.slice(0, 3);
    }

    const totalBorrowed = data.reduce((sum, item) => sum + item.borrowed, 0);
    const totalLent = data.reduce((sum, item) => sum + item.lent, 0);
    const totalPending = data.reduce((sum, item) => sum + item.pending, 0);

    return {
      generatedAt: new Date().toISOString(),
      type: 'interlibrary',
      params,
      data,
      summary: {
        totalPartners: data.length,
        totalBorrowed,
        totalLent,
        totalPending,
        netFlow: totalBorrowed - totalLent,
      },
    };
  }
}
