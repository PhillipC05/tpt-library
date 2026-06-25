export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  endTime?: string;
  location: string;
  address?: string;
  category: 'Children' | 'Teens' | 'Adults' | 'All Ages';
  capacity: number;
  registered: number;
  recurring: boolean;
  recurrenceRule?: string;
  status: 'active' | 'cancelled' | 'completed';
}

export interface Registration {
  id: string;
  eventId: string;
  patronId: string;
  patronName: string;
  registeredAt: string;
  status: 'registered' | 'waitlisted' | 'attended' | 'cancelled';
  position?: number;
}

export interface WaitlistEntry {
  registrationId: string;
  position: number;
}
