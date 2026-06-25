'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import type { CatalogRecord } from '@tpt/api-client';
import { getApiClient } from '../lib/api';
import { CatalogFilters } from './catalog-filters';

export default function CatalogPage() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const format = searchParams.get('format') ?? '';

  const [records, setRecords] = useState<CatalogRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    getApiClient().catalog.list({ q: query || undefined, format: format || undefined, pageSize: 50 })
      .then((res) => {
        if (!cancelled) {
          setRecords(res.data);
          setTotal(res.total);
        }
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load catalog. Please try again.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [query, format]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-950">Catalog</h1>

      <CatalogFilters />

      <div className="mt-8">
        {loading ? (
          <div role="status" className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-lg bg-slate-200" />
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            {error}
          </div>
        ) : records.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white px-5 py-12 text-center text-slate-500">
            No items found.
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-slate-500">{total} result{total !== 1 ? 's' : ''}</p>
            <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
              {records.map((item) => {
                const available = item.copies?.some((c) => c.status === 'AVAILABLE');
                return (
                  <li key={item.id}>
                    <Link
                      href={`/catalog/${item.id}`}
                      className="flex items-center justify-between px-5 py-4 transition-colors hover:bg-slate-50"
                    >
                      <div>
                        <h2 className="font-medium text-slate-950">{item.title}</h2>
                        <p className="text-sm text-slate-500">{item.author}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                          {item.format}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            available
                              ? 'bg-green-100 text-green-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {available ? 'Available' : 'Checked out'}
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
