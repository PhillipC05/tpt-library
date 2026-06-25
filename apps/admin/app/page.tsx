'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { getAuthedClient } from './lib/api';

export default function AdminHomePage() {
  const [stats, setStats] = useState({ checkouts: 0, holds: 0, fines: 0, patrons: 0 });
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const client = getAuthedClient();
      const [patronsRes, holdsRes, finesRes, loansRes] = await Promise.all([
        client.patrons.list({ pageSize: 1 }),
        client.holds.list({ status: 'WAITING', pageSize: 1 }),
        client.fines.list({ pageSize: 100 }),
        client.circulation.loans({ status: 'ACTIVE', pageSize: 1 }),
      ]);
      setStats({
        checkouts: loansRes.total ?? 0,
        holds: holdsRes.total ?? 0,
        fines: finesRes.data.reduce((sum, f) => f.status === 'PENDING' ? sum + f.amount : sum, 0),
        patrons: patronsRes.total ?? 0,
      });
    } catch {
      // Stats are non-critical; show zeros
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-slate-950">Dashboard</h1>
      <p className="mb-8 text-sm text-slate-500">Welcome to the TPT Library admin console.</p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/circulation" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-blue-200">
          {loading ? (
            <div className="h-9 w-16 animate-pulse rounded bg-slate-200" />
          ) : (
            <p className="text-3xl font-bold text-blue-600">{stats.checkouts}</p>
          )}
          <p className="mt-1 text-sm font-medium text-slate-700">Active loans</p>
        </Link>
        <Link href="/holds" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-blue-200">
          {loading ? (
            <div className="h-9 w-16 animate-pulse rounded bg-slate-200" />
          ) : (
            <p className="text-3xl font-bold text-amber-600">{stats.holds}</p>
          )}
          <p className="mt-1 text-sm font-medium text-slate-700">Holds waiting</p>
        </Link>
        <Link href="/fines" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-blue-200">
          {loading ? (
            <div className="h-9 w-16 animate-pulse rounded bg-slate-200" />
          ) : (
            <p className="text-3xl font-bold text-red-600">${stats.fines.toFixed(2)}</p>
          )}
          <p className="mt-1 text-sm font-medium text-slate-700">Outstanding fines</p>
        </Link>
        <Link href="/patrons" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-blue-200">
          {loading ? (
            <div className="h-9 w-16 animate-pulse rounded bg-slate-200" />
          ) : (
            <p className="text-3xl font-bold text-green-600">{stats.patrons}</p>
          )}
          <p className="mt-1 text-sm font-medium text-slate-700">Active patrons</p>
        </Link>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-3 text-sm font-medium text-slate-900">Quick actions</h2>
          <div className="flex flex-wrap gap-2">
            <Link href="/circulation/checkout" className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
              Open circulation desk
            </Link>
            <Link href="/catalog" className="rounded-md bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200">
              Manage catalog
            </Link>
            <Link href="/reports" className="rounded-md bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200">
              View reports
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
