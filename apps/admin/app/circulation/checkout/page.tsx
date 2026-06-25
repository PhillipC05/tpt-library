'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Button, Input, Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '@tpt/ui';
import type { Patron, BarcodeLookupResult, Loan } from '@tpt/api-client';
import { ApiError } from '@tpt/api-client';
import { getAuthedClient } from '../../lib/api';

type CheckoutRecord = {
  id: string;
  patron: string;
  item: string;
  dueDate: string;
  timestamp: string;
};

export default function CheckoutPage() {
  const [patronQuery, setPatronQuery] = useState('');
  const [patronResults, setPatronResults] = useState<Patron[]>([]);
  const [patronSearching, setPatronSearching] = useState(false);
  const [selectedPatron, setSelectedPatron] = useState<Patron | null>(null);
  const [itemBarcode, setItemBarcode] = useState('');
  const [scannedItem, setScannedItem] = useState<BarcodeLookupResult | null>(null);
  const [checkedOut, setCheckedOut] = useState<CheckoutRecord[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const searchTimeout = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (!patronQuery.trim()) { setPatronResults([]); return; }
    clearTimeout(searchTimeout.current);
    setPatronSearching(true);
    searchTimeout.current = setTimeout(() => {
      getAuthedClient().patrons.list({ q: patronQuery, pageSize: 8 })
        .then((res) => setPatronResults(res.data))
        .catch(() => setPatronResults([]))
        .finally(() => setPatronSearching(false));
    }, 300);
  }, [patronQuery]);

  const selectPatron = (p: Patron) => {
    setSelectedPatron(p);
    setPatronQuery('');
    setPatronResults([]);
    setErrorMsg(null);
    setStatusMsg(`Patron selected: ${p.name}`);
  };

  const clearPatron = () => {
    setSelectedPatron(null);
    setScannedItem(null);
    setStatusMsg(null);
    setErrorMsg(null);
  };

  const scanItem = async () => {
    if (!itemBarcode.trim()) return;
    setErrorMsg(null);
    setScannedItem(null);
    try {
      const result = await getAuthedClient().barcode.lookup(itemBarcode.trim());
      if (result.item.status !== 'AVAILABLE') {
        setErrorMsg(`"${result.record.title}" is not available for checkout (status: ${result.item.status}).`);
      } else {
        setScannedItem(result);
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : `No item found with barcode "${itemBarcode.trim()}".`);
    }
    setItemBarcode('');
  };

  const confirmCheckout = async () => {
    if (!selectedPatron || !scannedItem) return;
    setCheckingOut(true);
    setErrorMsg(null);
    try {
      const loan: Loan = await getAuthedClient().circulation.checkout({
        patronId: selectedPatron.id,
        itemId: scannedItem.item.id,
      });
      const record: CheckoutRecord = {
        id: loan.id,
        patron: selectedPatron.name,
        item: scannedItem.record.title,
        dueDate: new Date(loan.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        timestamp: new Date().toLocaleTimeString(),
      };
      setCheckedOut((prev) => [record, ...prev]);
      setStatusMsg(`"${scannedItem.record.title}" checked out to ${selectedPatron.name}. Due ${record.dueDate}.`);
      setScannedItem(null);
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Checkout failed. Please try again.');
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/circulation" className="text-sm text-slate-500 hover:text-slate-700">Circulation</Link>
        <span className="text-slate-300">/</span>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
          <p className="mt-1 text-sm text-slate-500">Check out items to patrons.</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-sm font-medium text-slate-900">Step 1: Select Patron</h2>
            {selectedPatron ? (
              <div className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-4 py-3">
                <div>
                  <p className="font-medium text-slate-900">{selectedPatron.name}</p>
                  <p className="text-sm text-slate-500">{selectedPatron.email} · {selectedPatron.activeLoans} active loans</p>
                </div>
                <button onClick={clearPatron} className="text-sm text-red-600 hover:underline">Change</button>
              </div>
            ) : (
              <div>
                <Input
                  placeholder="Search by name, barcode, or email..."
                  value={patronQuery}
                  onChange={(e) => setPatronQuery(e.target.value)}
                />
                {patronSearching && <p className="mt-2 text-xs text-slate-400">Searching…</p>}
                {!patronSearching && patronResults.length > 0 && (
                  <div className="mt-2 rounded-md border border-slate-200 bg-white shadow-sm">
                    {patronResults.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => selectPatron(p)}
                        className="flex w-full items-center justify-between px-4 py-2 text-left hover:bg-slate-50"
                      >
                        <div>
                          <p className="text-sm font-medium text-slate-900">{p.name}</p>
                          <p className="text-xs text-slate-500">{p.email}</p>
                        </div>
                        <span className="text-xs text-slate-400">{p.activeLoans} loans</span>
                      </button>
                    ))}
                  </div>
                )}
                {!patronSearching && patronQuery.trim() && patronResults.length === 0 && (
                  <p className="mt-2 text-sm text-slate-400">No patrons found.</p>
                )}
              </div>
            )}
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-sm font-medium text-slate-900">Step 2: Scan Item</h2>
            <div className="flex gap-2">
              <Input
                placeholder="Scan or enter item barcode..."
                value={itemBarcode}
                onChange={(e) => setItemBarcode(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && scanItem()}
                disabled={!selectedPatron}
                className="flex-1"
              />
              <Button onClick={scanItem} disabled={!selectedPatron} className="bg-blue-600 text-white hover:bg-blue-700">Scan</Button>
            </div>
          </div>

          {scannedItem && (
            <div className="rounded-lg border border-green-200 bg-green-50 p-6 shadow-sm">
              <h2 className="mb-3 text-sm font-medium text-green-800">Item Found</h2>
              <p className="text-sm text-green-900">
                <span className="font-medium">{scannedItem.record.title}</span> · {scannedItem.record.format}
              </p>
              <p className="mt-1 text-xs text-green-600">Barcode: {scannedItem.item.barcode} · {scannedItem.item.branch}</p>
              <Button
                onClick={confirmCheckout}
                disabled={checkingOut}
                className="mt-4 bg-green-600 text-white hover:bg-green-700 disabled:opacity-60"
              >
                {checkingOut ? 'Processing…' : 'Confirm Checkout'}
              </Button>
            </div>
          )}

          {errorMsg && <p role="alert" className="text-sm text-red-600">{errorMsg}</p>}
          {statusMsg && !errorMsg && <p className="text-sm text-green-600">{statusMsg}</p>}
        </div>

        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-sm font-medium text-slate-900">Today&apos;s Checkouts</h2>
          </div>
          {checkedOut.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-slate-400">No checkouts yet today.</div>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Patron</TableHeader>
                  <TableHeader>Item</TableHeader>
                  <TableHeader>Due Date</TableHeader>
                  <TableHeader>Time</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {checkedOut.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium text-slate-900">{c.patron}</TableCell>
                    <TableCell className="text-slate-600">{c.item}</TableCell>
                    <TableCell className="text-slate-600">{c.dueDate}</TableCell>
                    <TableCell className="text-slate-500">{c.timestamp}</TableCell>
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
