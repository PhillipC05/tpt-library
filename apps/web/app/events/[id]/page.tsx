import Link from 'next/link';

const DEMO_EVENT = {
  id: 'e1',
  title: 'Summer Reading Kickoff',
  date: '2026-07-01',
  time: '10:00 AM - 12:00 PM',
  location: 'Main Branch',
  address: '123 Library Lane',
  category: 'Children',
  description:
    'Join us for the start of our summer reading program! Pick up your reading log, enjoy refreshments, and meet our summer reading volunteers. Activities for all ages.',
  capacity: 50,
  registered: 30,
};

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = { ...DEMO_EVENT, id };

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <nav className="mb-6 text-sm text-slate-500">
        <Link href="/events" className="hover:text-blue-600">Events</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-900">{event.title}</span>
      </nav>

      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700">
            {event.category}
          </span>
          <span className="text-xs text-slate-400">
            {event.capacity - event.registered} spots remaining
          </span>
        </div>

        <h1 className="mb-4 text-3xl font-bold text-slate-950">{event.title}</h1>

        <dl className="mb-6 space-y-3 text-sm">
          <div className="flex gap-3">
            <dt className="w-24 font-medium text-slate-500">Date</dt>
            <dd className="text-slate-900">{new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</dd>
          </div>
          <div className="flex gap-3">
            <dt className="w-24 font-medium text-slate-500">Time</dt>
            <dd className="text-slate-900">{event.time}</dd>
          </div>
          <div className="flex gap-3">
            <dt className="w-24 font-medium text-slate-500">Location</dt>
            <dd className="text-slate-900">{event.location} · {event.address}</dd>
          </div>
        </dl>

        <p className="mb-6 text-slate-700">{event.description}</p>

        <div className="flex gap-3">
          <button className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
            Register
          </button>
          <Link
            href="/events"
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Back to events
          </Link>
        </div>
      </div>
    </div>
  );
}
