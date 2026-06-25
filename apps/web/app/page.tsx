import { Button, Card } from '@tpt/ui';

export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <section className="mb-10 rounded-2xl bg-blue-50 p-8">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-blue-700">TPT Library</p>
        <h1 className="mb-4 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
          Discover, borrow, and manage library services.
        </h1>
        <p className="max-w-2xl text-lg text-slate-700">
          A modern open-source library platform built for public libraries, patrons, and staff.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="primary">Search catalog</Button>
          <Button variant="secondary">Learn more</Button>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <h2 className="mb-2 text-lg font-semibold">Catalog</h2>
          <p className="text-slate-600">Browse holdings, availability, branches, and digital collections.</p>
        </Card>
        <Card>
          <h2 className="mb-2 text-lg font-semibold">Patron account</h2>
          <p className="text-slate-600">Manage loans, holds, events, fines, and notifications.</p>
        </Card>
        <Card>
          <h2 className="mb-2 text-lg font-semibold">Open platform</h2>
          <p className="text-slate-600">Self-host locally, on a VPS, or on a LAN with Docker Compose.</p>
        </Card>
      </div>
    </main>
  );
}