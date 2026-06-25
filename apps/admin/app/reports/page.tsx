'use client';

import { useState } from 'react';
import { Button, Select, Card, Badge } from '@tpt/ui';
import type { ReportResult } from '@tpt/api-client';
import { getAuthedClient } from '../lib/api';

type ReportType = {
  id: string;
  title: string;
  description: string;
  category: string;
  lastGenerated: string | null;
  schedule: string;
};

const reports: ReportType[] = [
  { id: 'circ-monthly', title: 'Monthly Circulation', description: 'Checkouts, returns, and renewal statistics by branch and format.', category: 'Circulation', lastGenerated: '2026-06-01', schedule: 'Monthly' },
  { id: 'circ-overdue', title: 'Overdue Items', description: 'List of all currently overdue items with patron details.', category: 'Circulation', lastGenerated: '2026-06-24', schedule: 'Daily' },
  { id: 'inv-holds', title: 'Inventory Holdings', description: 'Current catalog holdings with copy counts and condition status.', category: 'Inventory', lastGenerated: '2026-06-15', schedule: 'Quarterly' },
  { id: 'inv-lost', title: 'Lost & Damaged', description: 'Items reported lost, damaged, or in need of repair.', category: 'Inventory', lastGenerated: '2026-06-20', schedule: 'Weekly' },
  { id: 'patron-active', title: 'Active Patrons', description: 'Patron registration and activity trends over time.', category: 'Patron', lastGenerated: '2026-06-01', schedule: 'Monthly' },
  { id: 'patron-demographics', title: 'Patron Demographics', description: 'Age groups, zip codes, and membership status breakdown.', category: 'Patron', lastGenerated: null, schedule: 'Quarterly' },
  { id: 'fines-summary', title: 'Fines Summary', description: 'Outstanding fines, collections, and waivers by period.', category: 'Fines', lastGenerated: '2026-06-22', schedule: 'Monthly' },
  { id: 'fines-ageing', title: 'Ageing Receivables', description: 'Fines grouped by age brackets for collection follow-up.', category: 'Fines', lastGenerated: null, schedule: 'Weekly' },
  { id: 'events-attendance', title: 'Event Attendance', description: 'Attendance rates and capacity utilization per event.', category: 'Events', lastGenerated: '2026-06-15', schedule: 'Monthly' },
  { id: 'events-popularity', title: 'Event Popularity', description: 'Most popular event categories and registration trends.', category: 'Events', lastGenerated: null, schedule: 'Quarterly' },
];

const categoryColors: Record<string, 'info' | 'success' | 'warning' | 'default'> = {
  Circulation: 'info',
  Inventory: 'success',
  Patron: 'warning',
  Fines: 'warning',
  Events: 'default',
};

export default function ReportsPage() {
  const [filterCategory, setFilterCategory] = useState('all');
  const [generating, setGenerating] = useState<string | null>(null);
  const [reportData, setReportData] = useState<Record<string, ReportResult>>({});
  const [viewingId, setViewingId] = useState<string | null>(null);

  const filtered = reports.filter((r) => filterCategory === 'all' || r.category === filterCategory);

  async function handleGenerate(id: string) {
    setGenerating(id);
    try {
      const client = getAuthedClient();
      let result: ReportResult;
      switch (id) {
        case 'circ-monthly':
        case 'circ-overdue':
          result = await client.reports.circulation();
          break;
        case 'inv-holds':
        case 'inv-lost':
          result = await client.reports.inventory();
          break;
        case 'patron-active':
        case 'patron-demographics':
          result = await client.reports.patrons();
          break;
        case 'fines-summary':
        case 'fines-ageing':
          result = await client.reports.fines();
          break;
        default:
          return;
      }
      setReportData((prev) => ({ ...prev, [id]: result }));
      setViewingId(id);
    } catch {
      // silent
    } finally {
      setGenerating(null);
    }
  }

  const viewingReport = viewingId ? reportData[viewingId] : null;
  const viewingMeta = viewingId ? reports.find((r) => r.id === viewingId) : null;
  const columns = viewingReport?.data?.[0] ? Object.keys(viewingReport.data[0]) : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Reports</h1>
          <p className="mt-1 text-sm text-slate-500">Generate and export library analytics and operational reports.</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm text-slate-500">Filter by category:</span>
        <Select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="w-48">
          <option value="all">All Categories</option>
          <option value="Circulation">Circulation</option>
          <option value="Inventory">Inventory</option>
          <option value="Patron">Patron</option>
          <option value="Fines">Fines</option>
          <option value="Events">Events</option>
        </Select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((r) => (
          <Card key={r.id} className="border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-3 flex items-start justify-between">
              <h3 className="text-sm font-semibold text-slate-900">{r.title}</h3>
              <Badge variant={categoryColors[r.category] ?? 'default'}>{r.category}</Badge>
            </div>
            <p className="text-xs text-slate-500">{r.description}</p>
            <div className="mt-4 space-y-1 text-xs text-slate-400">
              <p>Schedule: {r.schedule}</p>
              <p>Last generated: {r.lastGenerated ?? 'Never'}</p>
            </div>
            <div className="mt-4 flex gap-2">
              <Button
                variant="primary"
                className="text-xs"
                disabled={generating === r.id}
                onClick={() => handleGenerate(r.id)}
              >
                {generating === r.id ? 'Generating...' : 'Generate'}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {viewingReport && viewingMeta && (
        <Card className="border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">{viewingMeta.title}</h2>
            <Button variant="secondary" className="text-xs" onClick={() => setViewingId(null)}>Close</Button>
          </div>
          <p className="mb-2 text-xs text-slate-400">Generated at: {new Date(viewingReport.generatedAt).toLocaleString()}</p>
          {viewingReport.data.length === 0 ? (
            <p className="text-sm text-slate-500">No data returned.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                    {columns.map((col) => (
                      <th key={col} className="pb-2 pr-4">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {viewingReport.data.map((row, i) => (
                    <tr key={i}>
                      {columns.map((col) => (
                        <td key={col} className="py-2.5 pr-4 text-slate-600">{String(row[col] ?? '')}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
