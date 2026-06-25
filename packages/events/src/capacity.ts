import { Event, Registration } from './types.js';

export class CapacityManager {
  canRegister(event: Event): boolean {
    return event.registered < event.capacity;
  }

  getRemainingCapacity(event: Event): number {
    return Math.max(0, event.capacity - event.registered);
  }

  getWaitlistPosition(event: Event, registrations: Registration[]): number | null {
    const waitlisted = registrations
      .filter((r) => r.eventId === event.id && r.status === 'waitlisted')
      .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));

    if (waitlisted.length === 0) return null;
    return waitlisted.length;
  }

  isAtCapacity(event: Event): boolean {
    return event.registered >= event.capacity;
  }
}
