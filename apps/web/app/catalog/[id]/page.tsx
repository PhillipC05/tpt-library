'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Button } from '@tpt/ui';
import type { CatalogRecord } from '@tpt/api-client';
import { getApiClient } from '../../lib/api';

export default function ItemDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [item, setItem] = useState<CatalogRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchItem = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getApiClient().catalog.get(id);
      setItem(data);
    } catch {
      setError('Item not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchItem(); }, [fetchItem]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-8">
        <div className="space-y-4">
          <div className="h-6 w-32 animate-pulse rounded bg-slate-200" />
          <div className="h-10 w-64 animate-pulse rounded bg-slate-200" />
          <div className="h-48 animate-pulse rounded bg-slate-200" />
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-8">
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error || 'Item not found.'}
        </div>
      </div>
    );
  }

  const copies = item.copies ?? [];
  const availableCount = copies.filter((c) => c.status === 'AVAILABLE').length;

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <nav className="mb-6 text-sm text-slate-500">
        <Link href="/catalog" className="hover:text-blue-600">Catalog</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-900">{item.title}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-[1fr_300px]">
        <div>
          <h1 className="mb-2 text-3xl font-bold text-slate-950">{item.title}</h1>
          <p className="mb-4 text-lg text-slate-600">by {item.author}</p>

          <dl className="mb-6 grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="font-medium text-slate-500">Format</dt>
              <dd className="text-slate-900">{item.format}</dd>
            </div>
            {item.isbn && (
              <div>
                <dt className="font-medium text-slate-500">ISBN</dt>
                <dd className="text-slate-900">{item.isbn}</dd>
              </div>
            )}
            {item.publisher && (
              <div>
                <dt className="font-medium text-slate-500">Publisher</dt>
                <dd className="text-slate-900">{item.publisher}</dd>
              </div>
            )}
            {item.year && (
              <div>
                <dt className="font-medium text-slate-500">Year</dt>
                <dd className="text-slate-900">{item.year}</dd>
              </div>
            )}
          </dl>

          {item.description && (
            <div className="mb-6">
              <h2 className="mb-2 text-sm font-medium text-slate-500">Description</h2>
              <p className="text-slate-700">{item.description}</p>
            </div>
          )}

          {item.subjects && item.subjects.length > 0 && (
            <div>
              <h2 className="mb-2 text-sm font-medium text-slate-500">Subjects</h2>
              <div className="flex flex-wrap gap-1">
                {item.subjects.map((s) => (
                  <span key={s} className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-medium text-slate-900">Availability</h2>
            {copies.length === 0 ? (
              <p className="text-sm text-slate-400">No copies available.</p>
            ) : (
              <ul className="space-y-3">
                {copies.map((copy) => (
                  <li key={copy.id} className="text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-900">{copy.branch}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          copy.status === 'AVAILABLE'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {copy.status === 'AVAILABLE' ? 'Available' : copy.status === 'CHECKED_OUT' ? 'Checked out' : copy.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {copy.shelf}
                      {copy.dueDate ? ` · Due ${new Date(copy.dueDate).toLocaleDateString()}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            {availableCount > 0 && (
              <p className="mt-4 text-sm text-green-600 font-medium">
                {availableCount} cop{availableCount === 1 ? 'y' : 'ies'} available
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
