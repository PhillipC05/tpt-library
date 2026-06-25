'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Event } from '@tpt/api-client';
import { getApiClient } from '../lib/api';

const CATEGORIES = ['All', 'Children', 'Teens', 'Adults'];

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    getApiClient().events.list({ upcoming: true })
      .then((res) => setEvents(res.data))
      .catch(() => setError('Failed to load events.'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = category === 'All' ? events : events.filter((e) => e.category === category);

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-950">Events &amp; Programs</h1>

      <div className="mb-6 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              category === cat
                ? 'bg-blue-100 text-blue-700'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div role="status" className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-lg bg-slate-200" />
          ))}
        </div>
      ) : error ? (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white px-5 py-12 text-center text-slate-500">
          No upcoming events.
        </div>
      ) : (
        <ul className="space-y-4">
          {filtered.map((event) => {
            const d = new Date(event.date);
            const spotsLeft = event.capacity - event.registered;
            return (
              <li key={event.id}>
                <Link
                  href={`/events/${event.id}`}
                  className="block rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-blue-200 hover:bg-blue-50/50"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex gap-4">
                      <div className="flex h-14 w-14 flex-col items-center justify-center rounded-lg bg-blue-50 text-center" aria-hidden="true">
                        <span className="text-xs font-medium text-blue-600">
                          {d.toLocaleDateString('en-US', { month: 'short' })}
                        </span>
                        <span className="text-lg font-bold text-blue-700">{d.getDate()}</span>
                      </div>
                      <div>
                        <h2 className="font-semibold text-slate-950">{event.title}</h2>
                        <p className="text-sm text-slate-500">
                          {event.time} · {event.location}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                        {event.category}
                      </span>
                      <span className="text-xs text-slate-400">{spotsLeft} spots left</span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
