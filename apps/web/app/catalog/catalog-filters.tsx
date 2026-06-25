'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const FORMAT_FILTERS = ['Book', 'E-Book', 'Audiobook', 'DVD', 'CD', 'Magazine'];
const AVAILABILITY_FILTERS = ['Available now', 'All items'];
const BRANCH_FILTERS = ['Main Branch', 'East Branch', 'West Branch'];

export function CatalogFilters() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [format, setFormat] = useState('');
  const [availability, setAvailability] = useState('');
  const [branch, setBranch] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (format) params.set('format', format);
    if (availability) params.set('availability', availability);
    if (branch) params.set('branch', branch);
    router.push(`/catalog?${params.toString()}`);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex gap-2">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title, author, ISBN..."
          className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          aria-label="Search catalog"
        />
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          Search
        </button>
      </div>

      <div className="flex flex-wrap gap-4">
        <fieldset>
          <legend className="mb-1 text-xs font-medium text-slate-500">Format</legend>
          <div className="flex flex-wrap gap-1">
            {FORMAT_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFormat(format === f ? '' : f)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  format === f
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-1 text-xs font-medium text-slate-500">Availability</legend>
          <div className="flex flex-wrap gap-1">
            {AVAILABILITY_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setAvailability(availability === f ? '' : f)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  availability === f
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-1 text-xs font-medium text-slate-500">Branch</legend>
          <div className="flex flex-wrap gap-1">
            {BRANCH_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setBranch(branch === f ? '' : f)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  branch === f
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
    </form>
  );
}
