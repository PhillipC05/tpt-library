import { Event } from './types.js';

export class EventService {
  private events = new Map<string, Event>();

  create(data: Omit<Event, 'id' | 'registered' | 'status'>): Event {
    const event: Event = {
      ...data,
      id: crypto.randomUUID(),
      registered: 0,
      status: 'active',
    };
    this.events.set(event.id, event);
    return event;
  }

  update(id: string, data: Partial<Omit<Event, 'id'>>): Event | undefined {
    const event = this.events.get(id);
    if (!event) return undefined;
    const updated = { ...event, ...data };
    this.events.set(id, updated);
    return updated;
  }

  cancel(id: string): Event | undefined {
    const event = this.events.get(id);
    if (!event) return undefined;
    const updated = { ...event, status: 'cancelled' as const };
    this.events.set(id, updated);
    return updated;
  }

  getById(id: string): Event | undefined {
    return this.events.get(id);
  }

  list(filter: { category?: string; upcoming?: boolean } = {}): Event[] {
    let results = Array.from(this.events.values());
    if (filter.category) {
      results = results.filter((e) => e.category === filter.category);
    }
    if (filter.upcoming) {
      const now = new Date().toISOString().slice(0, 10);
      results = results.filter((e) => e.date >= now);
    }
    return results;
  }

  isFull(eventId: string): boolean {
    const event = this.events.get(eventId);
    if (!event) return false;
    return event.registered >= event.capacity;
  }

  getSpotsLeft(eventId: string): number {
    const event = this.events.get(eventId);
    if (!event) return 0;
    return Math.max(0, event.capacity - event.registered);
  }
}
