import type {
  ReportParams,
  ReportResult,
  DigitalReportItem,
} from './types.js';

const MOCK_DATA: DigitalReportItem[] = [
  { title: 'The Great Gatsby', format: 'ePub', downloads: 342, size: 1.2 },
  { title: 'The Great Gatsby', format: 'PDF', downloads: 189, size: 2.1 },
  { title: '1984', format: 'ePub', downloads: 567, size: 1.4 },
  { title: '1984', format: 'PDF', downloads: 234, size: 2.3 },
  { title: 'Dune', format: 'ePub', downloads: 891, size: 3.2 },
  { title: 'Dune', format: 'Audiobook', downloads: 1204, size: 450.0 },
  { title: 'Foundation', format: 'ePub', downloads: 278, size: 1.8 },
  { title: 'Foundation', format: 'PDF', downloads: 145, size: 2.5 },
  { title: 'Neuromancer', format: 'ePub', downloads: 423, size: 1.1 },
  { title: 'Brave New World', format: 'Audiobook', downloads: 678, size: 380.0 },
];

export class DigitalReport {
  generate(params: ReportParams = {}): ReportResult<DigitalReportItem> {
    let data = [...MOCK_DATA];

    if (params.from) {
      data = data.filter((_item) => true);
    }
    if (params.branch) {
      data = data.map((item) => ({
        ...item,
        downloads: Math.round(item.downloads * 0.4),
      }));
    }

    const totalDownloads = data.reduce(
      (sum, item) => sum + item.downloads,
      0,
    );
    const totalSize = data.reduce((sum, item) => sum + item.size, 0);
    const uniqueTitles = [...new Set(data.map((item) => item.title))].length;

    return {
      generatedAt: new Date().toISOString(),
      type: 'digital',
      params,
      data,
      summary: {
        totalDownloads,
        totalSizeMB: Math.round(totalSize * 100) / 100,
        uniqueTitles,
        formats: [...new Set(data.map((item) => item.format))].length,
      },
    };
  }
}
