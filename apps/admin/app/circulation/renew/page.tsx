'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button, Input, Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '@tpt/ui';
import type { Loan } from '@tpt/api-client';
import { ApiError } from '@tpt/api-client';
import { getAuthedClient } from '../../lib/api';

type RenewalRecord = {
  id: string;
  patron: string;
  item: string;
  newDueDate: string;
  timestamp: string;
};

export default function RenewPage() {
  const [query, setQuery] = useState('');
  const [searchMode, setSearchMode] = useState<'patron' | 'item'>('item');
  const [loans, setLoans] = useState<Loan[]>([]);
  const [searched, setSearched] = useState(false);
  const [matchedLabel, setMatchedLabel] = useState<string | null>(null);
  const [renewals, setRenewals] = useState<RenewalRecord[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [renewingId, setRenewingId] = useState<string | null>(null);

  const search = async () => {
    if (!query.trim()) {
      setLoans([]);
      setMatchedLabel(null);
      setSearched(false);
      return;
    }
    setSearching(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const client = getAuthedClient();
      if (searchMode === 'item') {
        const lookup = await client.barcode.lookup(query.trim());
        const loansRes = await client.circulation.loans({ itemId: lookup.item.id, status: 'ACTIVE' });
        if (loansRes.data.length === 0) {
          setLoans([]);
          setMatchedLabel(null);
          setErrorMsg(`No active loan found for barcode "${query.trim()}".`);
        } else {
          setLoans(loansRes.data);
          setMatchedLabel(null);
        }
      } else {
        const patronsRes = await client.patrons.list({ q: query.trim(), pageSize: 5 });
        if (patronsRes.data.length === 0) {
          setLoans([]);
          setMatchedLabel(null);
          setErrorMsg(`No patron found for "${query.trim()}".`);
        } else {
          const patron = patronsRes.data[0];
          const loansRes = await client.circulation.loans({ patronId: patron.id, status: 'ACTIVE' });
          setLoans(loansRes.data);
          setMatchedLabel(patron.name);
        }
      }
      setSearched(true);
    } catch (err) {
      setLoans([]);
      setMatchedLabel(null);
      setSearched(true);
      setErrorMsg(err instanceof ApiError ? err.message : 'Search failed.');
    } finally {
      setSearching(false);
      setQuery('');
    }
  };

  const renewLoan = async (loan: Loan) => {
    setRenewingId(loan.id);
    setErrorMsg(null);
    try {
      const renewed = await getAuthedClient().circulation.renew(loan.id);
      const record: RenewalRecord = {
        id: renewed.id,
        patron: renewed.patronName,
        item: renewed.itemTitle,
        newDueDate: new Date(renewed.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        timestamp: new Date().toLocaleTimeString(),
      };
      setRenewals((prev) => [record, ...prev]);
      setLoans((prev) => prev.map((l) => (l.id === loan.id ? renewed : l)));
      setStatusMsg(`"${renewed.itemTitle}" renewed. New due date: ${record.newDueDate}.`);
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Renewal failed. Please try again.');
    } finally {
      setRenewingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/circulation" className="text-sm text-slate-500 hover:text-slate-700">Circulation</Link>
        <span className="text-slate-300">/</span>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Renew</h1>
          <p className="mt-1 text-sm text-slate-500">Renew active loans by scanning an item or searching for a patron.</p>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-sm font-medium text-slate-900">Search</h2>
        <div className="flex gap-2">
          <div className="flex rounded-md border border-slate-200 overflow-hidden">
            <button
              onClick={() => setSearchMode('item')}
              className={`px-3 py-2 text-sm font-medium ${searchMode === 'item' ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
            >
              By Item
            </button>
            <button
              onClick={() => setSearchMode('patron')}
              className={`px-3 py-2 text-sm font-medium ${searchMode === 'patron' ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
            >
              By Patron
            </button>
          </div>
          <Input
            placeholder={searchMode === 'item' ? 'Enter item barcode...' : 'Enter patron name or barcode...'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && search()}
            className="flex-1"
          />
          <Button onClick={search} disabled={searching} className="bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60">
            {searching ? '…' : 'Search'}
          </Button>
        </div>
      </div>

      {errorMsg && <p className="text-sm text-red-600">{errorMsg}</p>}
      {statusMsg && <p className="text-sm text-green-600">{statusMsg}</p>}

      <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-sm font-medium text-slate-900">
            {matchedLabel ? `Loans for ${matchedLabel}` : searched ? 'Search Results' : 'Search to find loans'}
          </h2>
        </div>
        {!searched ? (
          <div className="px-6 py-12 text-center text-sm text-slate-400">Enter a barcode or patron name to search for active loans.</div>
        ) : loans.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-400">No active loans found.</div>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Patron</TableHeader>
                <TableHeader>Item</TableHeader>
                <TableHeader>Due Date</TableHeader>
                <TableHeader>Status</TableHeader>
                <TableHeader className="w-24">Action</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {loans.map((loan) => {
                const isOverdue = new Date(loan.dueDate) < new Date();
                const isRenewing = renewingId === loan.id;
                return (
                  <TableRow key={loan.id}>
                    <TableCell className="font-medium text-slate-900">{loan.patronName}</TableCell>
                    <TableCell className="text-slate-600">{loan.itemTitle}</TableCell>
                    <TableCell className="text-slate-600">{new Date(loan.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</TableCell>
                    <TableCell>
                      {isOverdue ? (
                        <span className="inline-flex rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">Overdue</span>
                      ) : (
                        <span className="inline-flex rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">Active</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <button
                        onClick={() => renewLoan(loan)}
                        disabled={isOverdue || isRenewing}
                        className="text-sm text-blue-600 hover:underline disabled:cursor-not-allowed disabled:text-slate-300"
                      >
                        {isRenewing ? '…' : 'Renew'}
                      </button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>

      {renewals.length > 0 && (
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-sm font-medium text-slate-900">Today&apos;s Renewals</h2>
          </div>
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Patron</TableHeader>
                <TableHeader>Item</TableHeader>
                <TableHeader>New Due Date</TableHeader>
                <TableHeader>Time</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {renewals.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium text-slate-900">{r.patron}</TableCell>
                  <TableCell className="text-slate-600">{r.item}</TableCell>
                  <TableCell className="text-slate-600">{r.newDueDate}</TableCell>
                  <TableCell className="text-slate-500">{r.timestamp}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
