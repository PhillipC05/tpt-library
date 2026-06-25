'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button, Input, Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '@tpt/ui';

type Activity = {
  id: string;
  type: 'checkout' | 'return' | 'renew' | 'hold' | 'overdue';
  item: string;
  patron: string;
  timestamp: string;
};

const mockActivity: Activity[] = [
  { id: '1', type: 'checkout', item: 'The Great Gatsby', patron: 'Jane Patron', timestamp: '2 min ago' },
  { id: '2', type: 'return', item: 'Dune', patron: 'Bob Reader', timestamp: '8 min ago' },
  { id: '3', type: 'renew', item: 'Atomic Habits', patron: 'Alice Student', timestamp: '15 min ago' },
  { id: '4', type: 'hold', item: '1984', patron: 'Bob Reader', timestamp: '22 min ago' },
  { id: '5', type: 'checkout', item: 'Project Hail Mary', patron: 'Carol Writer', timestamp: '30 min ago' },
  { id: '6', type: 'overdue', item: 'The Hobbit', patron: 'Dan Scholar', timestamp: '1 hr ago' },
  { id: '7', type: 'return', item: 'Sapiens', patron: 'Eve Teacher', timestamp: '1 hr ago' },
  { id: '8', type: 'checkout', item: 'Educated', patron: 'Frank Baker', timestamp: '2 hr ago' },
];

const typeStyles: Record<Activity['type'], string> = {
  checkout: 'bg-green-100 text-green-700',
  return: 'bg-blue-100 text-blue-700',
  renew: 'bg-purple-100 text-purple-700',
  hold: 'bg-amber-100 text-amber-700',
  overdue: 'bg-red-100 text-red-700',
};

export default function CirculationDeskPage() {
  const [barcode, setBarcode] = useState('');
  const [activity, setActivity] = useState<Activity[]>(mockActivity);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleScan = () => {
    if (!barcode.trim()) return;
    setStatusMsg(`Barcode "${barcode.trim()}" scanned — select checkout or return.`);
    setBarcode('');
  };

  const simulateAction = (type: Activity['type'], item: string) => {
    const newEntry: Activity = {
      id: String(Date.now()),
      type,
      item,
      patron: 'Demo Patron',
      timestamp: 'just now',
    };
    setActivity((prev) => [newEntry, ...prev]);
    setStatusMsg(`${type === 'checkout' ? 'Checked out' : type === 'return' ? 'Returned' : type === 'renew' ? 'Renewed' : type} "${item}" successfully.`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Circulation Desk</h1>
        <p className="mt-1 text-sm text-slate-500">Scan barcodes or perform quick checkout and return operations.</p>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-sm font-medium text-slate-900">Barcode Scanner</h2>
        <div className="flex gap-2">
          <Input
            placeholder="Scan or enter barcode..."
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleScan()}
            className="flex-1"
          />
          <Button onClick={handleScan} className="bg-blue-600 text-white hover:bg-blue-700">Scan</Button>
        </div>
        {statusMsg && (
          <p className="mt-2 text-sm text-green-600">{statusMsg}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link href="/circulation/checkout" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-blue-200">
          <p className="text-lg font-semibold text-slate-900">Checkout</p>
          <p className="mt-1 text-sm text-slate-500">Check out items to patrons</p>
        </Link>
        <Link href="/circulation/return" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-blue-200">
          <p className="text-lg font-semibold text-slate-900">Return</p>
          <p className="mt-1 text-sm text-slate-500">Process item returns and fines</p>
        </Link>
        <Link href="/circulation/renew" className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-blue-200">
          <p className="text-lg font-semibold text-slate-900">Renew</p>
          <p className="mt-1 text-sm text-slate-500">Renew active loans</p>
        </Link>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-sm font-medium text-slate-900">Recent Activity</h2>
        </div>
        <Table>
          <TableHead>
            <TableRow>
              <TableHeader>Type</TableHeader>
              <TableHeader>Item</TableHeader>
              <TableHeader>Patron</TableHeader>
              <TableHeader>Time</TableHeader>
              <TableHeader className="w-32">Quick Actions</TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            {activity.map((a) => (
              <TableRow key={a.id}>
                <TableCell>
                  <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${typeStyles[a.type]}`}>
                    {a.type}
                  </span>
                </TableCell>
                <TableCell className="font-medium text-slate-900">{a.item}</TableCell>
                <TableCell className="text-slate-600">{a.patron}</TableCell>
                <TableCell className="text-slate-500">{a.timestamp}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <button onClick={() => simulateAction('checkout', a.item)} className="text-xs text-green-600 hover:underline">Checkout</button>
                    <button onClick={() => simulateAction('return', a.item)} className="text-xs text-blue-600 hover:underline">Return</button>
                    <button onClick={() => simulateAction('renew', a.item)} className="text-xs text-purple-600 hover:underline">Renew</button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
