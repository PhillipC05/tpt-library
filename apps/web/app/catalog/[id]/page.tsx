'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import type { CatalogRecord } from '@tpt/api-client';
import { getAuthedClient, getToken } from '../../lib/api';

export default function ItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<CatalogRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [holdPlacing, setHoldPlacing] = useState(false);
  const [holdMessage, setHoldMessage] = useState('');

  const fetchItem = useCallback(() => {
    setLoading(true);
    setError('');
    getAuthedClient().catalog.get(id)
      .then((record) => { setItem(record); })
      .catch(() => setError('Failed to load item.'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { fetchItem(); }, [fetchItem]);

  const handlePlaceHold = () => {
    const token = getToken();
    if (!token) {
      setHoldMessage('Please log in to place a hold.');
      return;
    }
    setHoldPlacing(true);
    setHoldMessage('');
    getAuthedClient().holds.place({ patronId: 'me', recordId: id })
      .then(() => { setHoldMessage('Hold placed successfully!'); })
      .catch(() => { setHoldMessage('Failed to place hold. Please try again.'); })
      .finally(() => { setHoldPlacing(false); });
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-8">
        <nav className="mb-6 text-sm text-slate-500">
          <Link href="/catalog" className="hover:text-blue-600">Catalog</Link>
          <span className="mx-2">/</span>
          <span className="text-slate-200">Loading...</span>
        </nav>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded bg-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-8">
        <nav className="mb-6 text-sm text-slate-500">
          <Link href="/catalog" className="hover:text-blue-600">Catalog</Link>
          <span className="mx-2">/</span>
          <span className="text-slate-900">Not found</span>
        </nav>
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error || 'Item not found.'}
        </div>
      </div>
    );
  }

  const availableCopies = item.copies?.filter((c) => c.status === 'AVAILABLE') ?? [];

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

          {item.subjects?.length > 0 && (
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
            {item.copies?.length > 0 ? (
              <ul className="space-y-3">
                {item.copies.map((copy) => (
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
                        {copy.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {copy.shelf}
                      {copy.dueDate ? ` · Due ${copy.dueDate}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">No copies available.</p>
            )}

            <div className="mt-4 border-t border-slate-200 pt-4">
              {availableCopies.length > 0 ? (
                <button
                  onClick={handlePlaceHold}
                  disabled={holdPlacing}
                  className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {holdPlacing ? 'Placing hold...' : 'Place a Hold'}
                </button>
              ) : (
                <p className="text-center text-sm text-slate-500">Currently unavailable for hold.</p>
              )}
              {holdMessage && (
                <p className={`mt-2 text-center text-sm ${holdMessage.includes('success') ? 'text-green-600' : 'text-red-600'}`}>
                  {holdMessage}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
