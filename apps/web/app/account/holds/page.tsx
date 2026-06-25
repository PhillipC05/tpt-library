'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Hold } from '@tpt/api-client';
import { ApiError } from '@tpt/api-client';
import { useAuth } from '../../lib/auth-context';
import { getAuthedClient } from '../../lib/api';

export default function HoldsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [holds, setHolds] = useState<Hold[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login');
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    getAuthedClient().holds.list({ patronId: user.id, pageSize: 100 })
      .then((res) => setHolds(res.data))
      .catch(() => setError('Failed to load holds.'))
      .finally(() => setLoading(false));
  }, [user]);

  async function handleCancel(holdId: string) {
    setCancellingId(holdId);
    try {
      await getAuthedClient().holds.cancel(holdId);
      setHolds((prev) => prev.filter((h) => h.id !== holdId));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not cancel hold. Please try again.');
    } finally {
      setCancellingId(null);
    }
  }

  if (authLoading || !user) return null;

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <nav className="mb-6 text-sm text-slate-500">
        <Link href="/account" className="hover:text-blue-600">My Account</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-900">Holds</span>
      </nav>

      <h1 className="mb-6 text-2xl font-bold text-slate-950">Hold requests</h1>

      {error && (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div role="status" className="space-y-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg bg-slate-200" />
          ))}
        </div>
      ) : holds.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white px-5 py-12 text-center text-slate-500">
          No active holds.
        </div>
      ) : (
        <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {holds.map((hold) => (
            <li key={hold.id} className="flex items-center justify-between px-5 py-4">
              <div>
                <h2 className="font-medium text-slate-950">{hold.recordTitle}</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Position #{hold.position}{hold.branch ? ` · ${hold.branch}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    hold.status === 'READY'
                      ? 'bg-green-100 text-green-700'
                      : hold.status === 'PENDING'
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-blue-100 text-blue-700'
                  }`}
                >
                  {hold.status === 'READY' ? 'Ready for pickup' : hold.status === 'PENDING' ? 'Waiting' : hold.status}
                </span>
                {hold.status === 'PENDING' && (
                  <button
                    onClick={() => handleCancel(hold.id)}
                    disabled={cancellingId === hold.id}
                    className="rounded-md bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100 disabled:opacity-60"
                  >
                    {cancellingId === hold.id ? 'Cancelling…' : 'Cancel'}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
