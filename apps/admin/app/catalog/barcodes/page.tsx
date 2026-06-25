'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button, Input, Card, Badge, Table, TableHead, TableBody, TableRow, TableHeader, TableCell, Alert } from '@tpt/ui';
import type { BarcodeLookupResult } from '@tpt/api-client';
import { ApiError } from '@tpt/api-client';
import { getAuthedClient } from '../../lib/api';

export default function BarcodesPage() {
  const [lookupValue, setLookupValue] = useState('');
  const [result, setResult] = useState<BarcodeLookupResult | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [looking, setLooking] = useState(false);
  const [bulkCount, setBulkCount] = useState('10');
  const [bulkGenerated, setBulkGenerated] = useState<string[]>([]);

  const handleLookup = async () => {
    if (!lookupValue.trim()) return;
    setLooking(true);
    setNotFound(false);
    setResult(null);
    try {
      const data = await getAuthedClient().barcode.lookup(lookupValue.trim());
      setResult(data);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setNotFound(true);
      } else {
        setNotFound(true);
      }
    } finally {
      setLooking(false);
    }
  };

  const handleGenerateBulk = () => {
    const count = Math.min(parseInt(bulkCount, 10) || 0, 100);
    const generated = Array.from({ length: count }, (_, i) => {
      const num = String(10001 + i).padStart(5, '0');
      return `TPT-${num}`;
    });
    setBulkGenerated(generated);
  };

  return (
    <div>
      <div className="mb-6">
        <Link href="/catalog" className="mb-2 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          Back to catalog
        </Link>
        <h1 className="text-2xl font-bold text-slate-950">Barcode management</h1>
        <p className="mt-1 text-sm text-slate-500">Look up items by barcode or generate new barcode sequences.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-sm font-medium text-slate-900">Barcode lookup</h2>
          <div className="flex gap-2">
            <Input
              placeholder="Enter barcode (e.g. TPT-00001)"
              value={lookupValue}
              onChange={(e) => {
                setLookupValue(e.target.value);
                setNotFound(false);
                setResult(null);
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleLookup()}
            />
            <Button onClick={handleLookup} disabled={looking}>
              {looking ? '...' : 'Look up'}
            </Button>
          </div>

          {result && (
            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="mb-2 flex items-center gap-2">
                <span className="font-mono text-sm font-medium text-slate-900">{result.item.barcode}</span>
                <Badge variant={result.item.status === 'AVAILABLE' ? 'success' : 'warning'}>{result.item.status}</Badge>
              </div>
              <p className="text-sm text-slate-700">{result.record.title}</p>
              <p className="text-xs text-slate-500">{result.item.branch} · {result.item.shelf}</p>
            </div>
          )}

          {notFound && (
            <div className="mt-4">
              <Alert variant="warning">No item found with barcode &quot;{lookupValue}&quot;.</Alert>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="mb-4 text-sm font-medium text-slate-900">Bulk barcode generation</h2>
          <p className="mb-4 text-sm text-slate-500">
            Generate a sequence of unused barcodes for new items. Maximum 100 per batch.
          </p>
          <div className="flex gap-2">
            <Input
              type="number"
              min={1}
              max={100}
              value={bulkCount}
              onChange={(e) => setBulkCount(e.target.value)}
              className="w-24"
            />
            <Button onClick={handleGenerateBulk}>Generate</Button>
          </div>

          {bulkGenerated.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-xs font-medium text-slate-500">
                Generated {bulkGenerated.length} barcodes:
              </p>
              {bulkGenerated.length <= 50 ? (
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableHeader>#</TableHeader>
                      <TableHeader>Barcode</TableHeader>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {bulkGenerated.map((code, i) => (
                      <TableRow key={code}>
                        <TableCell className="text-slate-400">{i + 1}</TableCell>
                        <TableCell className="font-mono text-xs">{code}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="max-h-60 overflow-y-auto rounded-lg border border-slate-200 bg-white">
                  <ul className="divide-y divide-slate-100 text-sm">
                    {bulkGenerated.map((code, i) => (
                      <li key={code} className="flex items-center justify-between px-4 py-2">
                        <span className="text-slate-400">{i + 1}</span>
                        <span className="font-mono text-xs text-slate-900">{code}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
