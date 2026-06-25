'use client';

import { useCallback, useEffect, useState } from 'react';
import { Badge, Button, Input, EmptyState, Alert, Modal } from '@tpt/ui';
import type { Payment } from '@tpt/api-client';
import { getAuthedClient } from '../lib/api';

const PAGE_SIZE = 20;

function methodVariant(method: string): 'info' | 'success' | 'warning' | 'danger' {
  switch (method) {
    case 'card':
      return 'info';
    case 'cash':
      return 'success';
    case 'check':
      return 'warning';
    case 'online':
      return 'danger';
    default:
      return 'info';
  }
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [newPayment, setNewPayment] = useState({ patronId: '', amount: '', method: 'card' });

  const fetchPayments = useCallback(() => {
    setLoading(true);
    setError('');
    getAuthedClient().payments.list({ page, pageSize: PAGE_SIZE })
      .then((res) => { setPayments(res.data); setTotal(res.total); })
      .catch(() => setError('Failed to load payments.'))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => { fetchPayments(); }, [fetchPayments]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const filtered = payments.filter(
    (p) =>
      p.patronName.toLowerCase().includes(search.toLowerCase()) ||
      p.method.toLowerCase().includes(search.toLowerCase()),
  );

  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);

  async function handleCreatePayment() {
    if (!newPayment.patronId || !newPayment.amount) {
      setAlert({ type: 'error', message: 'Patron ID and amount are required.' });
      return;
    }
    try {
      await getAuthedClient().payments.create({
        patronId: newPayment.patronId,
        fineIds: [],
        amount: parseFloat(newPayment.amount),
        method: newPayment.method,
      });
      setNewPayment({ patronId: '', amount: '', method: 'card' });
      setModalOpen(false);
      setAlert({ type: 'success', message: 'Payment recorded successfully.' });
      fetchPayments();
    } catch {
      setAlert({ type: 'error', message: 'Failed to record payment.' });
    }
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-slate-950">Payments</h1>
      <p className="mb-6 text-sm text-slate-500">Track payments made by patrons against fines and fees.</p>

      {alert && (
        <div className="mb-4">
          <Alert variant={alert.type}>{alert.message}</Alert>
        </div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Total collected</p>
          <p className="mt-1 text-2xl font-bold text-green-600">${totalCollected.toFixed(2)}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Total transactions</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{payments.length}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">This month</p>
          <p className="mt-1 text-2xl font-bold text-blue-600">
            ${payments
              .filter((p) => p.createdAt.startsWith(new Date().getFullYear() + '-' + String(new Date().getMonth() + 1).padStart(2, '0')))
              .reduce((sum, p) => sum + p.amount, 0)
              .toFixed(2)}
          </p>
        </div>
      </div>

      <div className="mb-6 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Input
            placeholder="Search by patron or method..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-md"
          />
          <Button onClick={() => setModalOpen(true)}>Create payment</Button>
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
      ) : filtered.length === 0 ? (
        <EmptyState title="No payments found" description="No payments match your search." />
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Patron</th>
                  <th className="px-4 py-3 text-right font-medium text-slate-600">Amount</th>
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Method</th>
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Date</th>
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Fines Covered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((payment) => (
                  <tr key={payment.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{payment.patronName}</td>
                    <td className="px-4 py-3 text-right font-medium text-slate-900">
                      ${payment.amount.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={methodVariant(payment.method)}>{payment.method}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {new Date(payment.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {payment.fineIds.length > 0 ? (
                        <span>{payment.fineIds.length} fine(s)</span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-500">
            <span>
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total} payments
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Record payment">
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Patron ID</label>
            <Input
              placeholder="Enter patron ID"
              value={newPayment.patronId}
              onChange={(e) => setNewPayment((prev) => ({ ...prev, patronId: e.target.value }))}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Amount ($)</label>
            <Input
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={newPayment.amount}
              onChange={(e) => setNewPayment((prev) => ({ ...prev, amount: e.target.value }))}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Payment method</label>
            <select
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              value={newPayment.method}
              onChange={(e) => setNewPayment((prev) => ({ ...prev, method: e.target.value }))}
            >
              <option value="card">Card</option>
              <option value="cash">Cash</option>
              <option value="check">Check</option>
              <option value="online">Online</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreatePayment}>Save payment</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
