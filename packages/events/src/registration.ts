import { Registration, WaitlistEntry } from './types.js';
import { EventService } from './service.js';

export class RegistrationService {
  private registrations = new Map<string, Registration>();

  constructor(private eventService: EventService) {}

  register(eventId: string, patronId: string, patronName: string): Registration {
    const event = this.eventService.getById(eventId);
    if (!event) throw new Error('Event not found');

    const existing = Array.from(this.registrations.values()).find(
      (r) => r.eventId === eventId && r.patronId === patronId && r.status !== 'cancelled'
    );
    if (existing) throw new Error('Already registered');

    if (!this.eventService.isFull(eventId)) {
      const registration: Registration = {
        id: crypto.randomUUID(),
        eventId,
        patronId,
        patronName,
        registeredAt: new Date().toISOString(),
        status: 'registered',
      };
      this.registrations.set(registration.id, registration);
      this.eventService.update(eventId, { registered: event.registered + 1 });
      return registration;
    }

    const waitlistEntries = this.getWaitlist(eventId);
    const position = waitlistEntries.length + 1;
    const registration: Registration = {
      id: crypto.randomUUID(),
      eventId,
      patronId,
      patronName,
      registeredAt: new Date().toISOString(),
      status: 'waitlisted',
      position,
    };
    this.registrations.set(registration.id, registration);
    return registration;
  }

  cancelRegistration(registrationId: string): Registration | undefined {
    const registration = this.registrations.get(registrationId);
    if (!registration) return undefined;

    const updated = { ...registration, status: 'cancelled' as const };
    this.registrations.set(registrationId, updated);

    const event = this.eventService.getById(registration.eventId);
    if (event) {
      this.eventService.update(registration.eventId, { registered: event.registered - 1 });
    }

    const waitlist = this.getWaitlist(registration.eventId);
    if (waitlist.length > 0) {
      const first = waitlist[0];
      const promoted = this.registrations.get(first.registrationId);
      if (promoted) {
        this.registrations.set(first.registrationId, {
          ...promoted,
          status: 'registered',
          position: undefined,
        });
        if (event) {
          this.eventService.update(registration.eventId, { registered: event.registered });
        }
      }
    }

    return updated;
  }

  getRegistrations(eventId: string): Registration[] {
    return Array.from(this.registrations.values()).filter((r) => r.eventId === eventId);
  }

  getWaitlist(eventId: string): WaitlistEntry[] {
    return Array.from(this.registrations.values())
      .filter((r) => r.eventId === eventId && r.status === 'waitlisted')
      .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
      .map((r) => ({ registrationId: r.id, position: r.position! }));
  }

  markAttendance(registrationId: string): Registration | undefined {
    const registration = this.registrations.get(registrationId);
    if (!registration) return undefined;
    const updated = { ...registration, status: 'attended' as const };
    this.registrations.set(registrationId, updated);
    return updated;
  }

  getAttendanceCount(eventId: string): number {
    return Array.from(this.registrations.values()).filter(
      (r) => r.eventId === eventId && r.status === 'attended'
    ).length;
  }
}
