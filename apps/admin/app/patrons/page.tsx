'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Input, Badge, Button, EmptyState } from '@tpt/ui';
import type { Patron } from '@tpt/api-client';
import { getAuthedClient } from '../lib/api';

const PAGE_SIZE = 20;

function statusVariant(status: string): 'success' | 'danger' | 'warning' {
  if (status === 'ACTIVE') return 'success';
  if (status === 'SUSPENDED') return 'danger';
  return 'warning';
}

export default function PatronsPage() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [patrons, setPatrons] = useState<Patron[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => { setDebouncedSearch(search); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const fetchPatrons = useCallback(() => {
    setLoading(true);
    setError('');
    getAuthedClient().patrons.list({ q: debouncedSearch || undefined, page, pageSize: PAGE_SIZE })
      .then((res) => { setPatrons(res.data); setTotal(res.total); })
      .catch(() => setError('Failed to load patrons.'))
      .finally(() => setLoading(false));
  }, [debouncedSearch, page]);

  useEffect(() => { fetchPatrons(); }, [fetchPatrons]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-slate-950">Patrons</h1>
      <p className="mb-6 text-sm text-slate-500">Manage library patron accounts and memberships.</p>

      <div className="mb-6 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Input
            placeholder="Search by name, email, or card number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-md"
          />
          <Button variant="secondary">Add patron</Button>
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
      ) : patrons.length === 0 ? (
        <EmptyState title="No patrons found" description="Try adjusting your search terms." />
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Name</th>
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Email</th>
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Card #</th>
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Status</th>
                  <th className="px-4 py-3 text-right font-medium text-slate-600">Active Loans</th>
                  <th className="px-4 py-3 text-right font-medium text-slate-600">Fines Owed</th>
                  <th className="px-4 py-3 text-right font-medium text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patrons.map((patron) => (
                  <tr key={patron.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{patron.name}</td>
                    <td className="px-4 py-3 text-slate-600">{patron.email}</td>
                    <td className="px-4 py-3 font-mono text-slate-600">{patron.cardNumber}</td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant(patron.status)}>{patron.status.toLowerCase()}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right text-slate-700">{patron.activeLoans}</td>
                    <td className="px-4 py-3 text-right text-slate-700">
                      {patron.outstandingFines > 0 ? `$${patron.outstandingFines.toFixed(2)}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/patrons/${patron.id}`}
                        className="text-sm font-medium text-blue-600 hover:text-blue-800"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-500">
            <span>
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total} patrons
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
