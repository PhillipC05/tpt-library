'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Button, Input, Select, FormField, Card, EmptyState } from '@tpt/ui';
import type { CatalogRecord } from '@tpt/api-client';
import { getAuthedClient } from '../../lib/api';

export default function CatalogEditPage() {
  const params = useParams();
  const id = params.id as string;
  const [record, setRecord] = useState<CatalogRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [isbn, setIsbn] = useState('');
  const [format, setFormat] = useState('Book');
  const [publisher, setPublisher] = useState('');
  const [year, setYear] = useState('');
  const [description, setDescription] = useState('');
  const [subjects, setSubjects] = useState('');

  const fetchRecord = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAuthedClient().catalog.get(id);
      setRecord(data);
      setTitle(data.title);
      setAuthor(data.author);
      setIsbn(data.isbn ?? '');
      setFormat(data.format);
      setPublisher(data.publisher ?? '');
      setYear(String(data.year ?? ''));
      setDescription(data.description ?? '');
      setSubjects((data.subjects ?? []).join(', '));
    } catch {
      setError('Failed to load record.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchRecord(); }, [fetchRecord]);

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      await getAuthedClient().catalog.update(id, {
        title,
        author,
        isbn: isbn || undefined,
        format,
        publisher: publisher || undefined,
        year: year ? Number(year) : undefined,
        description: description || undefined,
        subjects: subjects ? subjects.split(',').map((s) => s.trim()).filter(Boolean) : [],
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      setError('Failed to save record.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
        <div className="h-64 animate-pulse rounded bg-slate-200" />
      </div>
    );
  }

  if (error && !record) {
    return (
      <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <Link href="/catalog" className="mb-2 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          Back to catalog
        </Link>
        <h1 className="text-2xl font-bold text-slate-950">Edit record</h1>
        <p className="mt-1 text-sm text-slate-500">Update bibliographic details for this record.</p>
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="max-w-2xl space-y-6">
        <Card>
          <h2 className="mb-4 text-sm font-medium text-slate-900">Basic information</h2>
          <div className="space-y-4">
            <FormField label="Title" required>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </FormField>
            <FormField label="Author" required>
              <Input value={author} onChange={(e) => setAuthor(e.target.value)} />
            </FormField>
            <FormField label="ISBN">
              <Input value={isbn} onChange={(e) => setIsbn(e.target.value)} />
            </FormField>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 text-sm font-medium text-slate-900">Publication details</h2>
          <div className="space-y-4">
            <FormField label="Format">
              <Select value={format} onChange={(e) => setFormat(e.target.value)}>
                <option value="Book">Book</option>
                <option value="eBook">eBook</option>
                <option value="Audiobook">Audiobook</option>
                <option value="DVD">DVD</option>
                <option value="CD">CD</option>
              </Select>
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Publisher">
                <Input value={publisher} onChange={(e) => setPublisher(e.target.value)} />
              </FormField>
              <FormField label="Year">
                <Input value={year} onChange={(e) => setYear(e.target.value)} />
              </FormField>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 text-sm font-medium text-slate-900">Additional details</h2>
          <div className="space-y-4">
            <FormField label="Description">
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </FormField>
            <FormField label="Subjects">
              <Input value={subjects} onChange={(e) => setSubjects(e.target.value)} placeholder="Comma-separated subjects" />
            </FormField>
          </div>
        </Card>

        <div className="flex items-center gap-3">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save changes'}
          </Button>
          <Link href="/catalog">
            <Button variant="secondary">Cancel</Button>
          </Link>
          {saved && <span className="text-sm text-green-600">Saved successfully.</span>}
        </div>
      </div>
    </div>
  );
}
