'use client';

import { useState, useRef } from 'react';
import { Button, Input, Select, Badge, Modal, FormField, Table, TableHead, TableBody, TableRow, TableHeader, TableCell, EmptyState } from '@tpt/ui';

type DigitalAsset = {
  id: string;
  title: string;
  type: 'ebook' | 'audiobook' | 'video' | 'image' | 'document';
  format: string;
  size: string;
  downloads: number;
  uploadedDate: string;
  status: 'active' | 'archived';
};

const initialAssets: DigitalAsset[] = [
  { id: 'd1', title: 'The Digital Library Handbook', type: 'ebook', format: 'PDF', size: '4.2 MB', downloads: 1247, uploadedDate: '2026-03-10', status: 'active' },
  { id: 'd2', title: 'Local History Photo Archive', type: 'image', format: 'ZIP', size: '156 MB', downloads: 89, uploadedDate: '2026-04-05', status: 'active' },
  { id: 'd3', title: 'Children\'s Storytime Vol. 1', type: 'audiobook', format: 'MP3', size: '82 MB', downloads: 534, uploadedDate: '2026-01-20', status: 'active' },
  { id: 'd4', title: 'Genealogy Research Guide', type: 'document', format: 'PDF', size: '1.8 MB', downloads: 312, uploadedDate: '2026-02-14', status: 'active' },
  { id: 'd5', title: 'Community Event Highlights 2025', type: 'video', format: 'MP4', size: '340 MB', downloads: 67, uploadedDate: '2025-12-31', status: 'archived' },
];

const typeVariant: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  ebook: 'info',
  audiobook: 'success',
  video: 'warning',
  image: 'default',
  document: 'danger',
};

const emptyForm = { title: '', type: 'ebook' as DigitalAsset['type'], format: '', size: '' };

export default function DigitalPage() {
  const [assets, setAssets] = useState<DigitalAsset[]>(initialAssets);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = assets.filter(
    (a) =>
      (a.title.toLowerCase().includes(search.toLowerCase()) ||
        a.format.toLowerCase().includes(search.toLowerCase())) &&
      (filterType === 'all' || a.type === filterType),
  );

  function handleUpload() {
    const newAsset: DigitalAsset = {
      id: `d${Date.now()}`,
      title: form.title,
      type: form.type,
      format: form.format || 'PDF',
      size: form.size || '1.0 MB',
      downloads: 0,
      uploadedDate: new Date().toISOString().split('T')[0],
      status: 'active',
    };
    setAssets((prev) => [...prev, newAsset]);
    setModalOpen(false);
    setForm(emptyForm);
  }

  function handleDelete(id: string) {
    setAssets((prev) => prev.filter((a) => a.id !== id));
  }

  function handleToggleStatus(id: string) {
    setAssets((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: a.status === 'active' ? 'archived' : 'active' } : a,
      ),
    );
  }

  const totalDownloads = assets.reduce((sum, a) => sum + a.downloads, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Digital Collections</h1>
          <p className="mt-1 text-sm text-slate-500">Manage ebooks, audiobooks, and other digital assets available to patrons.</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>Upload Asset</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-2xl font-bold text-blue-600">{assets.length}</p>
          <p className="mt-1 text-sm text-slate-600">Total Assets</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-2xl font-bold text-green-600">{assets.filter((a) => a.status === 'active').length}</p>
          <p className="mt-1 text-sm text-slate-600">Active</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-2xl font-bold text-amber-600">{totalDownloads.toLocaleString()}</p>
          <p className="mt-1 text-sm text-slate-600">Total Downloads</p>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Input
            placeholder="Search assets..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
          <Select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="w-40">
            <option value="all">All Types</option>
            <option value="ebook">E-Books</option>
            <option value="audiobook">Audiobooks</option>
            <option value="video">Video</option>
            <option value="image">Images</option>
            <option value="document">Documents</option>
          </Select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="No digital assets found" description="Upload your first digital asset to get started." action={<Button onClick={() => setModalOpen(true)}>Upload Asset</Button>} />
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Title</TableHeader>
                <TableHeader>Type</TableHeader>
                <TableHeader>Format</TableHeader>
                <TableHeader>Size</TableHeader>
                <TableHeader>Downloads</TableHeader>
                <TableHeader>Status</TableHeader>
                <TableHeader className="text-right">Actions</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium">{a.title}</TableCell>
                  <TableCell>
                    <Badge variant={typeVariant[a.type]}>{a.type.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</Badge>
                  </TableCell>
                  <TableCell>{a.format}</TableCell>
                  <TableCell>{a.size}</TableCell>
                  <TableCell>{a.downloads.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge variant={a.status === 'active' ? 'success' : 'default'}>{a.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" onClick={() => handleToggleStatus(a.id)}>
                        {a.status === 'active' ? 'Archive' : 'Activate'}
                      </Button>
                      <Button variant="danger" onClick={() => handleDelete(a.id)}>Delete</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Upload Digital Asset">
        <div className="space-y-4">
          <FormField label="Title" required>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </FormField>
          <FormField label="Type">
            <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as DigitalAsset['type'] })}>
              <option value="ebook">E-Book</option>
              <option value="audiobook">Audiobook</option>
              <option value="video">Video</option>
              <option value="image">Image</option>
              <option value="document">Document</option>
            </Select>
          </FormField>
          <FormField label="Format">
            <Input value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value })} placeholder="e.g. PDF, EPUB, MP3" />
          </FormField>
          <FormField label="File">
            <input
              ref={fileRef}
              type="file"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setForm({
                    ...form,
                    title: form.title || file.name.replace(/\.[^.]+$/, ''),
                    size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
                  });
                }
              }}
              className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-blue-700 hover:file:bg-blue-100"
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleUpload}>Upload Asset</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
