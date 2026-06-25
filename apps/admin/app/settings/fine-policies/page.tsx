'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button, Input, Label, Modal, Table, TableHead, TableBody, TableRow, TableHeader, TableCell, EmptyState } from '@tpt/ui';
import type { FinePolicy } from '@tpt/api-client';
import { getAuthedClient } from '../../lib/api';

const formats = ['Book', 'Media', 'Audiobook', 'Reference', 'Periodical'];

export default function FinePoliciesPage() {
  const [policies, setPolicies] = useState<FinePolicy[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<FinePolicy | null>(null);
  const [form, setForm] = useState({ name: '', format: 'Book', dailyRate: 0.25, maxFine: 10.0 });

  const fetchPolicies = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAuthedClient().settings.finePolicies();
      setPolicies(data);
    } catch {
      // keep empty
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPolicies(); }, [fetchPolicies]);

  const openAdd = () => {
    setEditingPolicy(null);
    setForm({ name: '', format: 'Book', dailyRate: 0.25, maxFine: 10.0 });
    setIsModalOpen(true);
  };

  const openEdit = (p: FinePolicy) => {
    setEditingPolicy(p);
    setForm({ name: p.name, format: p.format, dailyRate: p.dailyRate, maxFine: p.maxFine });
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!form.name) return;
    if (editingPolicy) {
      setPolicies((prev) => prev.map((p) => (p.id === editingPolicy.id ? { ...p, ...form } : p)));
    } else {
      setPolicies((prev) => [...prev, { id: String(Date.now()), ...form }]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setPolicies((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Fine Policies</h1>
          <p className="mt-1 text-sm text-slate-500">Configure daily rates and maximum fines by format.</p>
        </div>
        <Button onClick={openAdd} className="bg-blue-600 text-white hover:bg-blue-700">Add Policy</Button>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white">
        {loading ? (
          <div className="px-6 py-12 text-center text-sm text-slate-400">Loading…</div>
        ) : policies.length === 0 ? (
          <EmptyState title="No fine policies" description="Add a policy to get started." />
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Name</TableHeader>
                <TableHeader>Format</TableHeader>
                <TableHeader>Daily Rate</TableHeader>
                <TableHeader>Max Fine</TableHeader>
                <TableHeader className="w-32">Actions</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {policies.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium text-slate-900">{p.name}</TableCell>
                  <TableCell className="text-slate-600">{p.format}</TableCell>
                  <TableCell className="text-slate-600">${p.dailyRate.toFixed(2)}</TableCell>
                  <TableCell className="text-slate-600">${p.maxFine.toFixed(2)}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(p)} className="text-sm text-blue-600 hover:underline">Edit</button>
                      <button onClick={() => handleDelete(p.id)} className="text-sm text-red-600 hover:underline">Delete</button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Modal open={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingPolicy ? 'Edit Policy' : 'Add Policy'}>
        <div className="space-y-4">
          <div>
            <Label htmlFor="fine-policy-name">Name</Label>
            <Input id="fine-policy-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" />
          </div>
          <div>
            <Label htmlFor="fine-policy-format">Format</Label>
            <select
              id="fine-policy-format"
              value={form.format}
              onChange={(e) => setForm({ ...form, format: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {formats.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="fine-policy-rate">Daily Rate ($)</Label>
              <Input id="fine-policy-rate" type="number" min={0} step={0.05} value={form.dailyRate} onChange={(e) => setForm({ ...form, dailyRate: Number(e.target.value) })} className="mt-1" />
            </div>
            <div>
              <Label htmlFor="fine-policy-max">Max Fine ($)</Label>
              <Input id="fine-policy-max" type="number" min={0} step={0.5} value={form.maxFine} onChange={(e) => setForm({ ...form, maxFine: Number(e.target.value) })} className="mt-1" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} className="bg-blue-600 text-white hover:bg-blue-700">Save</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
