import type {
  ReportParams,
  ReportResult,
  EventsReportItem,
} from './types.js';

const MOCK_DATA: EventsReportItem[] = [
  { title: 'Story Time for Kids', date: '2026-01-10', registrations: 25, capacity: 30, attendance: 22 },
  { title: 'Author Talk: Science Fiction', date: '2026-01-12', registrations: 48, capacity: 50, attendance: 45 },
  { title: 'Digital Literacy Workshop', date: '2026-01-15', registrations: 15, capacity: 20, attendance: 14 },
  { title: 'Book Club Meeting', date: '2026-01-18', registrations: 12, capacity: 15, attendance: 11 },
  { title: 'Summer Reading Kickoff', date: '2026-01-20', registrations: 85, capacity: 100, attendance: 78 },
  { title: 'Genealogy Research Help', date: '2026-01-22', registrations: 8, capacity: 10, attendance: 7 },
  { title: 'Teen Coding Club', date: '2026-01-25', registrations: 18, capacity: 20, attendance: 16 },
  { title: 'Movie Night: Classic Film', date: '2026-01-28', registrations: 35, capacity: 40, attendance: 32 },
];

export class EventsReport {
  generate(params: ReportParams = {}): ReportResult<EventsReportItem> {
    let data = [...MOCK_DATA];

    if (params.from) {
      data = data.filter((item) => item.date >= params.from!);
    }
    if (params.to) {
      data = data.filter((item) => item.date <= params.to!);
    }

    const totalRegistrations = data.reduce(
      (sum, item) => sum + item.registrations,
      0,
    );
    const totalCapacity = data.reduce(
      (sum, item) => sum + item.capacity,
      0,
    );
    const totalAttendance = data.reduce(
      (sum, item) => sum + item.attendance,
      0,
    );

    return {
      generatedAt: new Date().toISOString(),
      type: 'events',
      params,
      data,
      summary: {
        totalEvents: data.length,
        totalRegistrations,
        totalCapacity,
        totalAttendance,
        averageFillRate:
          totalCapacity > 0
            ? Math.round((totalAttendance / totalCapacity) * 100)
            : 0,
      },
    };
  }
}
