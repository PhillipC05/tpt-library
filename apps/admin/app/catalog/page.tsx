'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Button, Input, Badge, EmptyState } from '@tpt/ui';
import type { CatalogRecord } from '@tpt/api-client';
import { getAuthedClient } from '../lib/api';

const PAGE_SIZE = 20;

export default function CatalogListPage() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [records, setRecords] = useState<CatalogRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => { setDebouncedSearch(search); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const fetchRecords = useCallback(() => {
    setLoading(true);
    setError('');
    getAuthedClient().catalog.list({ q: debouncedSearch || undefined, page, pageSize: PAGE_SIZE })
      .then((res) => { setRecords(res.data); setTotal(res.total); })
      .catch(() => setError('Failed to load catalog records.'))
      .finally(() => setLoading(false));
  }, [debouncedSearch, page]);

  useEffect(() => { fetchRecords(); }, [fetchRecords]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  function availabilityBadge(record: CatalogRecord) {
    const copies = record.copies ?? [];
    const available = copies.filter((c) => c.status === 'AVAILABLE').length;
    if (available === 0) return <Badge variant="danger">Unavailable</Badge>;
    if (available < copies.length) return <Badge variant="warning">{available}/{copies.length}</Badge>;
    return <Badge variant="success">{available}/{copies.length}</Badge>;
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Catalog</h1>
          <p className="mt-1 text-sm text-slate-500">Manage bibliographic records and item copies.</p>
        </div>
      </div>

      <div className="mb-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <Input
          placeholder="Search by title, author, or ISBN..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-md"
        />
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
      ) : records.length === 0 ? (
        <EmptyState title="No records found" description="Try adjusting your search terms." />
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Title</th>
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Author</th>
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Format</th>
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Copies</th>
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Link href={`/catalog/${record.id}`} className="font-medium text-blue-600 hover:underline">
                        {record.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{record.author}</td>
                    <td className="px-4 py-3">
                      <Badge variant="info">{record.format}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {(record.copies?.filter((c) => c.status === 'AVAILABLE').length ?? 0)}/{record.copies?.length ?? 0}
                    </td>
                    <td className="px-4 py-3">{availabilityBadge(record)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-500">
            <span>
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total} records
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
