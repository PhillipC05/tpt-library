'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Button, Select, Badge, Card, Alert, FormField } from '@tpt/ui';
import type { ImportJob } from '@tpt/api-client';
import { getAuthedClient } from '../lib/api';

const statusVariant: Record<string, 'success' | 'warning' | 'danger'> = {
  completed: 'success',
  processing: 'warning',
  failed: 'danger',
};

export default function ImportExportPage() {
  const [importType, setImportType] = useState('catalog');
  const [importFormat, setImportFormat] = useState('csv');
  const [exportTarget, setExportTarget] = useState('catalog');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [imports, setImports] = useState<ImportJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAuthedClient().importExport.list();
      setImports(res.data);
    } catch {
      // keep empty
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) setUploadedFile(file);
  }

  async function handleImport() {
    if (!uploadedFile) return;
    setImporting(true);
    setErrorMsg(null);
    try {
      await getAuthedClient().importExport.importCsv(importType, uploadedFile);
      setUploadedFile(null);
      if (fileRef.current) fileRef.current.value = '';
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
      await fetchHistory();
    } catch {
      setErrorMsg('Import failed. Please try again.');
    } finally {
      setImporting(false);
    }
  }

  function handleExport() {
    alert(`Exporting ${exportTarget} data as CSV...`);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-950">Import & Export</h1>
        <p className="mt-1 text-sm text-slate-500">Import data from external sources or export library data for backup and analysis.</p>
      </div>

      {showSuccess && <Alert variant="success">Import completed successfully.</Alert>}
      {errorMsg && <p className="text-sm text-red-600">{errorMsg}</p>}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Import Data</h2>
          <div className="space-y-4">
            <FormField label="Data Type">
              <Select value={importType} onChange={(e) => setImportType(e.target.value)}>
                <option value="catalog">Catalog (Books, Media)</option>
                <option value="patrons">Patrons</option>
                <option value="circulation">Circulation Records</option>
              </Select>
            </FormField>
            <FormField label="File Format">
              <Select value={importFormat} onChange={(e) => setImportFormat(e.target.value)}>
                <option value="csv">CSV</option>
                <option value="json">JSON</option>
              </Select>
            </FormField>
            <FormField label="Upload File">
              <input
                ref={fileRef}
                type="file"
                accept={importFormat === 'csv' ? '.csv' : '.json'}
                onChange={handleFileChange}
                className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-blue-700 hover:file:bg-blue-100"
              />
              {uploadedFile && (
                <p className="mt-2 text-xs text-slate-500">Selected: {uploadedFile.name} ({(uploadedFile.size / 1024).toFixed(1)} KB)</p>
              )}
            </FormField>
            <Button onClick={handleImport} disabled={!uploadedFile || importing}>
              {importing ? 'Importing…' : 'Start Import'}
            </Button>
          </div>
        </Card>

        <Card className="border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Export Data</h2>
          <div className="space-y-4">
            <FormField label="Export Target">
              <Select value={exportTarget} onChange={(e) => setExportTarget(e.target.value)}>
                <option value="catalog">Full Catalog</option>
                <option value="patrons">All Patrons</option>
                <option value="circulation">Circulation History</option>
                <option value="fines">Fines & Payments</option>
                <option value="events">Events & Registrations</option>
              </Select>
            </FormField>
            <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
              <p className="text-xs text-slate-500">
                Export will generate a CSV file containing all records. Large exports may take a few minutes to process.
              </p>
            </div>
            <Button variant="secondary" onClick={handleExport}>
              Download CSV
            </Button>
          </div>
        </Card>
      </div>

      <Card className="border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Recent Imports</h2>
        {loading ? (
          <p className="text-sm text-slate-500">Loading…</p>
        ) : imports.length === 0 ? (
          <p className="text-sm text-slate-500">No import history yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  <th className="pb-2 pr-4">ID</th>
                  <th className="pb-2 pr-4">Status</th>
                  <th className="pb-2 pr-4">Rows</th>
                  <th className="pb-2 pr-4">Processed</th>
                  <th className="pb-2 pr-4">Errors</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {imports.map((imp) => (
                  <tr key={imp.id}>
                    <td className="py-2.5 pr-4 font-medium text-slate-900">{imp.id}</td>
                    <td className="py-2.5 pr-4">
                      <Badge variant={statusVariant[imp.status] ?? 'default'}>{imp.status}</Badge>
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600">{imp.totalRows}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{imp.processedRows}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{imp.errorRows}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
