'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Fine } from '@tpt/api-client';
import { useAuth } from '../../lib/auth-context';
import { getAuthedClient } from '../../lib/api';

export default function FinesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [fines, setFines] = useState<Fine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login');
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    getAuthedClient().fines.list({ patronId: user.id, pageSize: 100 })
      .then((res) => setFines(res.data))
      .catch(() => setError('Failed to load fines.'))
      .finally(() => setLoading(false));
  }, [user]);

  if (authLoading || !user) return null;

  const unpaid = fines.filter((f) => f.status === 'OPEN');
  const totalUnpaid = unpaid.reduce((sum, f) => sum + f.amount, 0);

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <nav className="mb-6 text-sm text-slate-500">
        <Link href="/account" className="hover:text-blue-600">My Account</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-900">Fines</span>
      </nav>

      <h1 className="mb-6 text-2xl font-bold text-slate-950">Fines &amp; payments</h1>

      {error && (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div role="status" className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-lg bg-slate-200" />
          ))}
        </div>
      ) : (
        <>
          {totalUnpaid > 0 && (
            <div className="mb-6 flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 p-4">
              <div>
                <p className="text-sm font-medium text-amber-800">Outstanding balance</p>
                <p className="text-2xl font-bold text-amber-900">${totalUnpaid.toFixed(2)}</p>
              </div>
              <p className="text-xs text-amber-700">Contact the library to pay in person or by phone.</p>
            </div>
          )}

          {fines.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-white px-5 py-12 text-center text-slate-500">
              No fines on record.
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
              {fines.map((fine) => (
                <li key={fine.id} className="flex items-center justify-between px-5 py-4">
                  <div>
                    <h2 className="font-medium text-slate-950">{fine.description}</h2>
                    <p className="text-xs text-slate-400">{new Date(fine.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-slate-900">${fine.amount.toFixed(2)}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        fine.status === 'PAID' || fine.status === 'WAIVED'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {fine.status === 'OPEN' ? 'Unpaid' : fine.status === 'PAID' ? 'Paid' : fine.status}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
