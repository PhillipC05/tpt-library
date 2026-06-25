'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Loan } from '@tpt/api-client';
import { ApiError } from '@tpt/api-client';
import { useAuth } from '../../lib/auth-context';
import { getAuthedClient } from '../../lib/api';

export default function LoansPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [renewingId, setRenewingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login');
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    getAuthedClient().circulation.loans({ patronId: user.id, status: 'ACTIVE', pageSize: 100 })
      .then((res) => setLoans(res.data))
      .catch(() => setError('Failed to load loans.'))
      .finally(() => setLoading(false));
  }, [user]);

  async function handleRenew(loanId: string) {
    setRenewingId(loanId);
    try {
      const updated = await getAuthedClient().circulation.renew(loanId);
      setLoans((prev) => prev.map((l) => (l.id === loanId ? updated : l)));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Renewal failed. Please try again.');
    } finally {
      setRenewingId(null);
    }
  }

  if (authLoading || !user) return null;

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <nav className="mb-6 text-sm text-slate-500">
        <Link href="/account" className="hover:text-blue-600">My Account</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-900">Loans</span>
      </nav>

      <h1 className="mb-6 text-2xl font-bold text-slate-950">Checked-out items</h1>

      {error && (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div role="status" className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg bg-slate-200" />
          ))}
        </div>
      ) : loans.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white px-5 py-12 text-center text-slate-500">
          No active loans.
        </div>
      ) : (
        <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {loans.map((loan) => {
            const due = new Date(loan.dueDate);
            const overdue = due < new Date();
            return (
              <li key={loan.id} className="flex items-center justify-between px-5 py-4">
                <div>
                  <h2 className="font-medium text-slate-950">{loan.itemTitle}</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Due{' '}
                    <span className={overdue ? 'text-red-600 font-medium' : ''}>
                      {due.toLocaleDateString()}
                    </span>
                  </p>
                </div>
                <button
                  onClick={() => handleRenew(loan.id)}
                  disabled={renewingId === loan.id}
                  className="rounded-md bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 disabled:opacity-60"
                >
                  {renewingId === loan.id ? 'Renewing…' : 'Renew'}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
