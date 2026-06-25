'use client';

import { useCallback, useEffect, useState } from 'react';
import { Badge, Button, Input, EmptyState, Alert } from '@tpt/ui';
import type { Hold as HoldType } from '@tpt/api-client';
import { getAuthedClient } from '../lib/api';

const PAGE_SIZE = 20;

function statusVariant(status: string): 'success' | 'danger' | 'warning' | 'info' {
  switch (status) {
    case 'ready':
      return 'success';
    case 'waiting':
      return 'warning';
    case 'fulfilled':
      return 'info';
    case 'cancelled':
      return 'danger';
    default:
      return 'info';
  }
}

export default function HoldsPage() {
  const [holds, setHolds] = useState<HoldType[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [filterStatus, setFilterStatus] = useState('');

  const fetchHolds = useCallback(() => {
    setLoading(true);
    setError('');
    getAuthedClient().holds.list({ status: filterStatus || undefined, page, pageSize: PAGE_SIZE })
      .then((res) => { setHolds(res.data); setTotal(res.total); })
      .catch(() => setError('Failed to load holds.'))
      .finally(() => setLoading(false));
  }, [filterStatus, page]);

  useEffect(() => { fetchHolds(); }, [fetchHolds]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  async function handleFulfill(id: string) {
    try {
      await getAuthedClient().holds.fulfill(id);
      setAlert({ type: 'success', message: 'Hold fulfilled successfully.' });
      fetchHolds();
    } catch {
      setAlert({ type: 'error', message: 'Failed to fulfill hold.' });
    }
  }

  async function handleCancel(id: string) {
    try {
      await getAuthedClient().holds.cancel(id);
      setAlert({ type: 'success', message: 'Hold cancelled.' });
      fetchHolds();
    } catch {
      setAlert({ type: 'error', message: 'Failed to cancel hold.' });
    }
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-slate-950">Holds</h1>
      <p className="mb-6 text-sm text-slate-500">Manage patron holds on catalog items.</p>

      {alert && (
        <div className="mb-4">
          <Alert variant={alert.type}>{alert.message}</Alert>
        </div>
      )}

      <div className="mb-6 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <select
            value={filterStatus}
            onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="waiting">Waiting</option>
            <option value="ready">Ready</option>
            <option value="fulfilled">Fulfilled</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div role="status" className="space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded bg-slate-200" />
          ))}
        </div>
      ) : holds.length === 0 ? (
        <EmptyState title="No holds found" description="No holds match your filter." />
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Patron</th>
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Title</th>
                  <th className="px-4 py-3 text-right font-medium text-slate-600">Position</th>
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Status</th>
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Branch</th>
                  <th className="px-4 py-3 text-right font-medium text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {holds.map((hold) => (
                  <tr key={hold.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{hold.patronName}</td>
                    <td className="px-4 py-3 text-slate-700">{hold.recordTitle}</td>
                    <td className="px-4 py-3 text-right text-slate-700">#{hold.position}</td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant(hold.status)}>{hold.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{hold.branch ?? '—'}</td>
                    <td className="px-4 py-3 text-right">
                      {hold.status === 'ready' && (
                        <div className="flex items-center justify-end gap-2">
                          <Button className="px-3 py-1 text-xs" onClick={() => handleFulfill(hold.id)}>
                            Fulfill
                          </Button>
                          <Button className="px-3 py-1 text-xs" variant="secondary" onClick={() => handleCancel(hold.id)}>
                            Cancel
                          </Button>
                        </div>
                      )}
                      {hold.status === 'waiting' && (
                        <Button className="px-3 py-1 text-xs" variant="secondary" onClick={() => handleCancel(hold.id)}>
                          Cancel
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-500">
            <span>
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total} holds
            </span>
            {totalPages > 1 && (
              <nav aria-label="Pagination" className="flex gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="rounded px-2 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                >
                  ‹ Prev
                </button>
                <span className="px-2 py-1">
                  {page} / {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="rounded px-2 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                >
                  Next ›
                </button>
              </nav>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
