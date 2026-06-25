'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button, Input, Select, Badge, Modal, FormField, Table, TableHead, TableBody, TableRow, TableHeader, TableCell, EmptyState } from '@tpt/ui';
import type { ILLRequest } from '@tpt/api-client';
import { getAuthedClient } from '../lib/api';

const PAGE_SIZE = 20;

const statusVariant: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  pending: 'warning',
  'in-transit': 'info',
  received: 'success',
  returned: 'default',
  completed: 'success',
  denied: 'danger',
};

const emptyForm = { title: '', author: '', partnerLibrary: '' };

export default function InterlibraryLoansPage() {
  const [requests, setRequests] = useState<ILLRequest[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const fetchRequests = useCallback(() => {
    setLoading(true);
    setError('');
    getAuthedClient().interLibraryLoans.list({
      status: filterStatus === 'all' ? undefined : filterStatus,
      page,
      pageSize: PAGE_SIZE,
    })
      .then((res) => { setRequests(res.data); setTotal(res.total); })
      .catch(() => setError('Failed to load ILL requests.'))
      .finally(() => setLoading(false));
  }, [filterStatus, page]);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const filtered = requests.filter(
    (r) =>
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.patronName.toLowerCase().includes(search.toLowerCase()) ||
      r.partnerLibrary.toLowerCase().includes(search.toLowerCase()),
  );

  function handleCreate() {
    getAuthedClient().interLibraryLoans.create({
      patronId: '',
      title: form.title,
      author: form.author || undefined,
      partnerLibrary: form.partnerLibrary,
    })
      .then(() => { setModalOpen(false); setForm(emptyForm); fetchRequests(); })
      .catch(() => setError('Failed to create ILL request.'));
  }

  function handleDelete(id: string) {
    getAuthedClient().interLibraryLoans.updateStatus(id, 'denied')
      .then(() => fetchRequests())
      .catch(() => setError('Failed to update ILL request.'));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Interlibrary Loans</h1>
          <p className="mt-1 text-sm text-slate-500">Manage borrowing and lending requests with partner libraries.</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>Create Request</Button>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Input
            placeholder="Search by title, patron, or library..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
          <Select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }} className="w-48">
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in-transit">In Transit</option>
            <option value="received">Received</option>
            <option value="returned">Returned</option>
            <option value="completed">Completed</option>
            <option value="denied">Denied</option>
          </Select>
        </div>

        {loading ? (
          <div role="status" className="space-y-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded bg-slate-200" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState title="No ILL requests found" description="Create a new interlibrary loan request." action={<Button onClick={() => setModalOpen(true)}>Create Request</Button>} />
        ) : (
          <>
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Request ID</TableHeader>
                  <TableHeader>Patron</TableHeader>
                  <TableHeader>Title</TableHeader>
                  <TableHeader>Partner Library</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader>Requested</TableHeader>
                  <TableHeader>Due Date</TableHeader>
                  <TableHeader className="text-right">Actions</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.id}</TableCell>
                    <TableCell>{r.patronName}</TableCell>
                    <TableCell>{r.title}</TableCell>
                    <TableCell>{r.partnerLibrary}</TableCell>
                    <TableCell>
                      <Badge variant={statusVariant[r.status] ?? 'default'}>{r.status.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</Badge>
                    </TableCell>
                    <TableCell>{r.requestedDate}</TableCell>
                    <TableCell>{r.dueDate || '—'}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="danger" onClick={() => handleDelete(r.id)}>Delete</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-500">
              <span>
                Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total} requests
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
          </>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create ILL Request">
        <div className="space-y-4">
          <FormField label="Title" required>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </FormField>
          <FormField label="Author">
            <Input value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
          </FormField>
          <FormField label="Partner Library" required>
            <Input value={form.partnerLibrary} onChange={(e) => setForm({ ...form, partnerLibrary: e.target.value })} />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate}>Create Request</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
