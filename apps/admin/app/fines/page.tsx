'use client';

import { useCallback, useEffect, useState } from 'react';
import { Badge, Button, Input, EmptyState, Alert } from '@tpt/ui';
import type { Fine } from '@tpt/api-client';
import { getAuthedClient } from '../lib/api';

const PAGE_SIZE = 20;

function statusVariant(status: string): 'success' | 'warning' | 'info' {
  switch (status) {
    case 'paid':
      return 'success';
    case 'pending':
      return 'warning';
    case 'waived':
      return 'info';
    default:
      return 'warning';
  }
}

export default function FinesPage() {
  const [fines, setFines] = useState<Fine[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [search, setSearch] = useState('');

  const fetchFines = useCallback(() => {
    setLoading(true);
    setError('');
    getAuthedClient().fines.list({ page, pageSize: PAGE_SIZE })
      .then((res) => { setFines(res.data); setTotal(res.total); })
      .catch(() => setError('Failed to load fines.'))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => { fetchFines(); }, [fetchFines]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const filtered = fines.filter(
    (f) =>
      f.patronName.toLowerCase().includes(search.toLowerCase()) ||
      f.description.toLowerCase().includes(search.toLowerCase()),
  );

  const totalPending = fines
    .filter((f) => f.status === 'pending')
    .reduce((sum, f) => sum + f.amount, 0);

  async function handleWaive(id: string) {
    try {
      await getAuthedClient().fines.waive(id);
      setAlert({ type: 'success', message: 'Fine waived.' });
      fetchFines();
    } catch {
      setAlert({ type: 'error', message: 'Failed to waive fine.' });
    }
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-slate-950">Fines &amp; Fees</h1>
      <p className="mb-6 text-sm text-slate-500">Track and manage patron fines and fees.</p>

      {alert && (
        <div className="mb-4">
          <Alert variant={alert.type}>{alert.message}</Alert>
        </div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Total pending</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">${totalPending.toFixed(2)}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Total fines</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            ${fines.reduce((sum, f) => sum + f.amount, 0).toFixed(2)}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Outstanding items</p>
          <p className="mt-1 text-2xl font-bold text-red-600">
            {fines.filter((f) => f.status === 'pending').length}
          </p>
        </div>
      </div>

      <div className="mb-6 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Input
            placeholder="Search by patron or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-md"
          />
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
      ) : filtered.length === 0 ? (
        <EmptyState title="No fines found" description="No fines match your search." />
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Patron</th>
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Description</th>
                  <th className="px-4 py-3 text-right font-medium text-slate-600">Amount</th>
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Status</th>
                  <th className="px-4 py-3 text-right font-medium text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((fine) => (
                  <tr key={fine.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{fine.patronName}</td>
                    <td className="px-4 py-3 text-slate-700">{fine.description}</td>
                    <td className="px-4 py-3 text-right font-medium text-slate-900">
                      ${fine.amount.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant(fine.status)}>{fine.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {fine.status === 'pending' && (
                        <div className="flex items-center justify-end gap-2">
                          <Button className="px-3 py-1 text-xs" variant="secondary" onClick={() => handleWaive(fine.id)}>
                            Waive
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-500">
            <span>
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total} fines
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
