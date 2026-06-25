'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button, Input, Select, Badge, Modal, FormField, Table, TableHead, TableBody, TableRow, TableHeader, TableCell, EmptyState } from '@tpt/ui';
import type { Event } from '@tpt/api-client';
import { getAuthedClient } from '../lib/api';

const PAGE_SIZE = 20;

const emptyForm = { title: '', date: '', time: '', location: '', category: 'Adult', capacity: 0, description: '' };

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const fetchEvents = useCallback(() => {
    setLoading(true);
    setError('');
    getAuthedClient().events.list({ page, pageSize: PAGE_SIZE })
      .then((res) => { setEvents(res.data); setTotal(res.total); })
      .catch(() => setError('Failed to load events.'))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const filtered = events.filter(
    (e) =>
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.category.toLowerCase().includes(search.toLowerCase()),
  );

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(ev: Event) {
    setEditingId(ev.id);
    setForm({ title: ev.title, date: ev.date, time: ev.time, location: ev.location, category: ev.category, capacity: ev.capacity, description: ev.description });
    setModalOpen(true);
  }

  function handleSave() {
    if (editingId) {
      getAuthedClient().events.update(editingId, form)
        .then(() => { setModalOpen(false); fetchEvents(); })
        .catch(() => setError('Failed to update event.'));
    } else {
      getAuthedClient().events.create(form)
        .then(() => { setModalOpen(false); fetchEvents(); })
        .catch(() => setError('Failed to create event.'));
    }
  }

  function handleDelete(id: string) {
    getAuthedClient().events.delete(id)
      .then(() => fetchEvents())
      .catch(() => setError('Failed to delete event.'));
  }

  function capacityBadge(ev: Event) {
    if (ev.registered >= ev.capacity) return <Badge variant="danger">Full</Badge>;
    if (ev.registered >= ev.capacity * 0.8) return <Badge variant="warning">Almost Full</Badge>;
    return <Badge variant="success">Open</Badge>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Events</h1>
          <p className="mt-1 text-sm text-slate-500">Manage library events, programs, and registrations.</p>
        </div>
        <Button onClick={openCreate}>Create Event</Button>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4">
          <Input
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>

        {loading ? (
          <div role="status" className="space-y-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded bg-slate-200" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState title="No events found" description="Create your first event to get started." action={<Button onClick={openCreate}>Create Event</Button>} />
        ) : (
          <>
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Title</TableHeader>
                  <TableHeader>Date</TableHeader>
                  <TableHeader>Location</TableHeader>
                  <TableHeader>Category</TableHeader>
                  <TableHeader>Capacity</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader className="text-right">Actions</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((ev) => (
                  <TableRow key={ev.id}>
                    <TableCell className="font-medium">{ev.title}</TableCell>
                    <TableCell>{ev.date}</TableCell>
                    <TableCell>{ev.location}</TableCell>
                    <TableCell>
                      <Badge variant={ev.category === 'Children' ? 'info' : 'default'}>{ev.category}</Badge>
                    </TableCell>
                    <TableCell>{ev.registered}/{ev.capacity}</TableCell>
                    <TableCell>{capacityBadge(ev)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" onClick={() => openEdit(ev)}>Edit</Button>
                        <Button variant="danger" onClick={() => handleDelete(ev.id)}>Delete</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-500">
              <span>
                Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total} events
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Event' : 'Create Event'}>
        <div className="space-y-4">
          <FormField label="Title" required>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </FormField>
          <FormField label="Date" required>
            <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </FormField>
          <FormField label="Location" required>
            <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </FormField>
          <FormField label="Category">
            <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option value="Adult">Adult</option>
              <option value="Children">Children</option>
              <option value="Teen">Teen</option>
              <option value="Family">Family</option>
            </Select>
          </FormField>
          <FormField label="Capacity">
            <Input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editingId ? 'Save Changes' : 'Create Event'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
