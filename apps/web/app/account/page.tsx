'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Loan, Hold, Fine } from '@tpt/api-client';
import { useAuth } from '../lib/auth-context';
import { getAuthedClient } from '../lib/api';

export default function AccountPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [holds, setHolds] = useState<Hold[]>([]);
  const [fines, setFines] = useState<Fine[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    const client = getAuthedClient();
    Promise.all([
      client.circulation.loans({ patronId: user.id, status: 'ACTIVE', pageSize: 100 }),
      client.holds.list({ patronId: user.id, pageSize: 100 }),
      client.fines.list({ patronId: user.id, pageSize: 100 }),
    ])
      .then(([loansRes, holdsRes, finesRes]) => {
        setLoans(loansRes.data);
        setHolds(holdsRes.data.filter((h) => h.status === 'PENDING' || h.status === 'READY'));
        setFines(finesRes.data.filter((f) => f.status === 'OPEN'));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (authLoading || !user) return null;

  const totalFines = fines.reduce((sum, f) => sum + f.amount, 0);

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-950">My Account</h1>

      <div className="mb-8 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-700"
            aria-hidden="true"
          >
            {user.name?.charAt(0) ?? user.email.charAt(0)}
          </div>
          <div>
            <h2 className="font-semibold text-slate-950">{user.name ?? user.email}</h2>
            <p className="text-sm text-slate-500">{user.email}</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div role="status" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-lg bg-slate-200" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link href="/account/loans" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-blue-200 hover:bg-blue-50">
            <p className="text-3xl font-bold text-blue-600">{loans.length}</p>
            <p className="mt-1 text-sm font-medium text-slate-700">Active loans</p>
          </Link>

          <Link href="/account/holds" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-blue-200 hover:bg-blue-50">
            <p className="text-3xl font-bold text-blue-600">{holds.length}</p>
            <p className="mt-1 text-sm font-medium text-slate-700">Pending holds</p>
          </Link>

          <Link href="/account/fines" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-blue-200 hover:bg-blue-50">
            <p className="text-3xl font-bold text-blue-600">${totalFines.toFixed(2)}</p>
            <p className="mt-1 text-sm font-medium text-slate-700">Outstanding fines</p>
          </Link>

          <Link href="/events" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-blue-200 hover:bg-blue-50">
            <p className="text-3xl font-bold text-blue-600">→</p>
            <p className="mt-1 text-sm font-medium text-slate-700">Browse events</p>
          </Link>
        </div>
      )}
    </div>
  );
}
