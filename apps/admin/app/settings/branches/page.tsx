'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button, Input, Label, Modal, Table, TableHead, TableBody, TableRow, TableHeader, TableCell, EmptyState } from '@tpt/ui';
import type { Branch } from '@tpt/api-client';
import { getAuthedClient } from '../../lib/api';

export default function BranchesPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [form, setForm] = useState({ name: '', address: '', phone: '', email: '' });

  const fetchBranches = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAuthedClient().settings.branches();
      setBranches(data);
    } catch {
      // keep empty
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBranches(); }, [fetchBranches]);

  const openAdd = () => {
    setEditingBranch(null);
    setForm({ name: '', address: '', phone: '', email: '' });
    setIsModalOpen(true);
  };

  const openEdit = (b: Branch) => {
    setEditingBranch(b);
    setForm({ name: b.name, address: b.address, phone: '', email: '' });
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!form.name) return;
    if (editingBranch) {
      setBranches((prev) =>
        prev.map((b) => (b.id === editingBranch.id ? { ...b, name: form.name, address: form.address } : b))
      );
    } else {
      setBranches((prev) => [
        ...prev,
        { id: String(Date.now()), name: form.name, address: form.address, shelves: [] },
      ]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setBranches((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Branches & Locations</h1>
          <p className="mt-1 text-sm text-slate-500">Manage library branches, locations, and shelf assignments.</p>
        </div>
        <Button onClick={openAdd} className="bg-blue-600 text-white hover:bg-blue-700">Add Branch</Button>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white">
        {loading ? (
          <div className="px-6 py-12 text-center text-sm text-slate-400">Loading…</div>
        ) : branches.length === 0 ? (
          <EmptyState title="No branches" description="Add a branch to get started." />
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Name</TableHeader>
                <TableHeader>Address</TableHeader>
                <TableHeader>Shelves</TableHeader>
                <TableHeader className="w-32">Actions</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {branches.map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="font-medium text-slate-900">{b.name}</TableCell>
                  <TableCell className="text-slate-600">{b.address}</TableCell>
                  <TableCell className="text-slate-600">{b.shelves.length}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(b)} className="text-sm text-blue-600 hover:underline">Edit</button>
                      <button onClick={() => handleDelete(b.id)} className="text-sm text-red-600 hover:underline">Delete</button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Modal open={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingBranch ? 'Edit Branch' : 'Add Branch'}>
        <div className="space-y-4">
          <div>
            <Label htmlFor="branch-name">Name</Label>
            <Input id="branch-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" />
          </div>
          <div>
            <Label htmlFor="branch-address">Address</Label>
            <Input id="branch-address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="mt-1" />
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
