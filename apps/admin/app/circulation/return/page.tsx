'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button, Input, Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '@tpt/ui';
import type { Loan, BarcodeLookupResult } from '@tpt/api-client';
import { ApiError } from '@tpt/api-client';
import { getAuthedClient } from '../../lib/api';

type ReturnRecord = {
  id: string;
  patron: string;
  item: string;
  fine: number;
  timestamp: string;
};

export default function ReturnPage() {
  const [barcode, setBarcode] = useState('');
  const [scannedItem, setScannedItem] = useState<BarcodeLookupResult | null>(null);
  const [activeLoan, setActiveLoan] = useState<Loan | null>(null);
  const [returns, setReturns] = useState<ReturnRecord[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [returning, setReturning] = useState(false);

  const scanItem = async () => {
    if (!barcode.trim()) return;
    setScanning(true);
    setErrorMsg(null);
    setScannedItem(null);
    setActiveLoan(null);
    setStatusMsg(null);
    try {
      const client = getAuthedClient();
      const lookup = await client.barcode.lookup(barcode.trim());
      if (lookup.item.status !== 'CHECKED_OUT') {
        setErrorMsg(`"${lookup.record.title}" does not have an active loan (status: ${lookup.item.status}).`);
        setBarcode('');
        return;
      }
      const loansRes = await client.circulation.loans({ itemId: lookup.item.id, status: 'ACTIVE', pageSize: 1 });
      const loan = loansRes.data[0] ?? null;
      if (!loan) {
        setErrorMsg(`No active loan found for this item.`);
        setBarcode('');
        return;
      }
      setScannedItem(lookup);
      setActiveLoan(loan);
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : `No item found with barcode "${barcode.trim()}".`);
    } finally {
      setScanning(false);
      setBarcode('');
    }
  };

  const confirmReturn = async () => {
    if (!activeLoan || !scannedItem) return;
    setReturning(true);
    setErrorMsg(null);
    try {
      await getAuthedClient().circulation.return(activeLoan.id);
      const due = new Date(activeLoan.dueDate);
      const now = new Date();
      const daysOverdue = due < now ? Math.floor((now.getTime() - due.getTime()) / 86_400_000) : 0;
      const fine = daysOverdue * 0.25;
      const record: ReturnRecord = {
        id: activeLoan.id,
        patron: activeLoan.patronName,
        item: scannedItem.record.title,
        fine,
        timestamp: new Date().toLocaleTimeString(),
      };
      setReturns((prev) => [record, ...prev]);
      setStatusMsg(
        fine > 0
          ? `"${scannedItem.record.title}" returned. Estimated fine: $${fine.toFixed(2)} (${daysOverdue} days overdue).`
          : `"${scannedItem.record.title}" returned successfully.`,
      );
      setScannedItem(null);
      setActiveLoan(null);
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Return failed. Please try again.');
    } finally {
      setReturning(false);
    }
  };

  const totalFines = returns.reduce((sum, r) => sum + r.fine, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/circulation" className="text-sm text-slate-500 hover:text-slate-700">Circulation</Link>
        <span className="text-slate-300">/</span>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Return</h1>
          <p className="mt-1 text-sm text-slate-500">Process item returns and assess overdue fines.</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-sm font-medium text-slate-900">Scan Item Barcode</h2>
            <div className="flex gap-2">
              <Input
                placeholder="Scan or enter item barcode..."
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && scanItem()}
                className="flex-1"
              />
              <Button onClick={scanItem} disabled={scanning} className="bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60">
                {scanning ? '…' : 'Scan'}
              </Button>
            </div>
          </div>

          {scannedItem && activeLoan && (() => {
            const due = new Date(activeLoan.dueDate);
            const overdue = due < new Date();
            const daysOverdue = overdue ? Math.floor((Date.now() - due.getTime()) / 86_400_000) : 0;
            const fine = daysOverdue * 0.25;
            return (
              <div className={`rounded-lg border p-6 shadow-sm ${overdue ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}`}>
                <h2 className={`mb-3 text-sm font-medium ${overdue ? 'text-red-800' : 'text-green-800'}`}>
                  {overdue ? 'Overdue Item' : 'Item Found'}
                </h2>
                <div className="space-y-1 text-sm">
                  <p className="text-slate-900"><span className="font-medium">{scannedItem.record.title}</span> · {scannedItem.record.format}</p>
                  <p className="text-slate-600">Patron: {activeLoan.patronName}</p>
                  <p className="text-slate-600">Due: {due.toLocaleDateString()}</p>
                  {overdue && (
                    <p className="mt-2 font-medium text-red-700">
                      {daysOverdue} day{daysOverdue !== 1 ? 's' : ''} overdue · Estimated fine: ${fine.toFixed(2)}
                    </p>
                  )}
                </div>
                <Button
                  onClick={confirmReturn}
                  disabled={returning}
                  className="mt-4 bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {returning ? 'Processing…' : 'Confirm Return'}
                </Button>
              </div>
            );
          })()}

          {errorMsg && <p role="alert" className="text-sm text-red-600">{errorMsg}</p>}
          {statusMsg && !errorMsg && <p className="text-sm text-green-600">{statusMsg}</p>}
        </div>

        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h2 className="text-sm font-medium text-slate-900">Today&apos;s Returns</h2>
            {totalFines > 0 && (
              <span className="text-sm font-medium text-red-600">Total fines: ${totalFines.toFixed(2)}</span>
            )}
          </div>
          {returns.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-slate-400">No returns processed yet.</div>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Item</TableHeader>
                  <TableHeader>Patron</TableHeader>
                  <TableHeader>Fine</TableHeader>
                  <TableHeader>Time</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {returns.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium text-slate-900">{r.item}</TableCell>
                    <TableCell className="text-slate-600">{r.patron}</TableCell>
                    <TableCell>
                      {r.fine > 0 ? (
                        <span className="font-medium text-red-600">${r.fine.toFixed(2)}</span>
                      ) : (
                        <span className="text-slate-400">&mdash;</span>
                      )}
                    </TableCell>
                    <TableCell className="text-slate-500">{r.timestamp}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </div>
  );
}
