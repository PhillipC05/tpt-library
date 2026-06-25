'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Button, Input, Select, Badge, FormField, Modal, EmptyState } from '@tpt/ui';
import type { ItemCopy, CatalogRecord } from '@tpt/api-client';
import { getAuthedClient } from '../../../lib/api';

export default function CatalogItemsPage() {
  const params = useParams();
  const recordId = params.id as string;
  const [record, setRecord] = useState<CatalogRecord | null>(null);
  const [copies, setCopies] = useState<ItemCopy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState({ barcode: '', branch: 'Main Library', shelf: '' });

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [rec, items] = await Promise.all([
        getAuthedClient().catalog.get(recordId),
        getAuthedClient().items.list(recordId),
      ]);
      setRecord(rec);
      setCopies(items as ItemCopy[]);
    } catch {
      setError('Failed to load item copies.');
    } finally {
      setLoading(false);
    }
  }, [recordId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openAdd = () => {
    setEditingId(null);
    setDraft({ barcode: '', branch: 'Main Library', shelf: '' });
    setModalOpen(true);
  };

  const openEdit = (copy: ItemCopy) => {
    setEditingId(copy.id);
    setDraft({ barcode: copy.barcode, branch: copy.branch, shelf: copy.shelf });
    setModalOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editingId) {
        await getAuthedClient().items.update(editingId, draft);
      } else {
        await getAuthedClient().items.create(recordId, draft);
      }
      setModalOpen(false);
      fetchData();
    } catch {
      setError('Failed to save copy.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await getAuthedClient().items.delete(id);
      fetchData();
    } catch {
      setError('Failed to delete copy.');
    }
  };

  const updateDraft = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setDraft((prev) => ({ ...prev, [field]: e.target.value }));
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-12 animate-pulse rounded bg-slate-200" />
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <Link href={`/catalog/${recordId}`} className="mb-2 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          Back to record
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-950">Item copies</h1>
            <p className="mt-1 text-sm text-slate-500">Manage physical copies of &quot;{record?.title ?? '...'}&quot;.</p>
          </div>
          <Button onClick={openAdd}>
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add copy
          </Button>
        </div>
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {copies.length === 0 ? (
        <EmptyState
          title="No copies yet"
          description="Add a copy to start tracking items in circulation."
          action={<Button onClick={openAdd}>Add first copy</Button>}
        />
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Barcode</th>
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Branch</th>
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Shelf</th>
                  <th className="px-4 py-3 text-left font-medium text-slate-600">Status</th>
                  <th className="px-4 py-3 text-right font-medium text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {copies.map((copy) => (
                  <tr key={copy.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs">{copy.barcode}</td>
                    <td className="px-4 py-3 text-slate-600">{copy.branch}</td>
                    <td className="px-4 py-3 text-slate-600">{copy.shelf}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          copy.status === 'AVAILABLE' ? 'success' : copy.status === 'CHECKED_OUT' ? 'warning' : 'danger'
                        }
                      >
                        {copy.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" onClick={() => openEdit(copy)}>
                          Edit
                        </Button>
                        <Button variant="ghost" onClick={() => handleDelete(copy.id)}>
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit copy' : 'Add copy'}>
        <div className="space-y-4">
          <FormField label="Barcode" required>
            <Input value={draft.barcode} onChange={updateDraft('barcode')} placeholder="e.g. TPT-00001" />
          </FormField>
          <FormField label="Branch">
            <Select value={draft.branch} onChange={updateDraft('branch')}>
              <option value="Main Library">Main Library</option>
              <option value="North Branch">North Branch</option>
              <option value="South Branch">South Branch</option>
            </Select>
          </FormField>
          <FormField label="Shelf location">
            <Input value={draft.shelf} onChange={updateDraft('shelf')} placeholder="e.g. F-12" />
          </FormField>
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editingId ? 'Save changes' : 'Add copy'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
