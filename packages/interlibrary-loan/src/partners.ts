import type { PartnerLibrary } from './types.js';

const DEMO_PARTNERS: PartnerLibrary[] = [
  {
    id: 'partner-001',
    name: 'Metro Public Library',
    contactName: 'Jane Smith',
    email: 'jane.smith@metropl.gov',
    phone: '(555) 100-2001',
    address: '100 Main St, Metro City, ST 12345',
    active: true,
  },
  {
    id: 'partner-002',
    name: 'University Research Library',
    contactName: 'Dr. Robert Chen',
    email: 'rchen@unilib.edu',
    phone: '(555) 200-3002',
    address: '500 University Ave, College Town, ST 23456',
    notes: 'Specializes in academic and research materials.',
    active: true,
  },
  {
    id: 'partner-003',
    name: 'Rural Community Library',
    contactName: 'Maria Lopez',
    email: 'mlopez@rurallib.org',
    phone: '(555) 300-4003',
    address: '25 Oak Rd, Smallville, ST 34567',
    active: true,
  },
  {
    id: 'partner-004',
    name: 'Sunset County Library System',
    contactName: 'Tom Bradley',
    email: 'tbradley@sunsetcounty.gov',
    phone: '(555) 400-5004',
    address: '75 County Rd B, Sunset, ST 45678',
    notes: 'Network of 12 branch libraries.',
    active: false,
  },
];

export class PartnerLibraryService {
  private partners: Map<string, PartnerLibrary> = new Map();

  constructor() {
    for (const partner of DEMO_PARTNERS) {
      this.partners.set(partner.id, { ...partner });
    }
  }

  create(data: Omit<PartnerLibrary, 'id'>): PartnerLibrary {
    const id = `partner-${String(this.partners.size + 1).padStart(3, '0')}`;
    const partner: PartnerLibrary = { id, ...data };
    this.partners.set(id, partner);
    return partner;
  }

  update(id: string, data: Partial<Omit<PartnerLibrary, 'id'>>): PartnerLibrary {
    const existing = this.partners.get(id);
    if (!existing) {
      throw new Error(`Partner library not found: ${id}`);
    }
    const updated = { ...existing, ...data };
    this.partners.set(id, updated);
    return updated;
  }

  delete(id: string): void {
    if (!this.partners.delete(id)) {
      throw new Error(`Partner library not found: ${id}`);
    }
  }

  getById(id: string): PartnerLibrary {
    const partner = this.partners.get(id);
    if (!partner) {
      throw new Error(`Partner library not found: ${id}`);
    }
    return partner;
  }

  list(): PartnerLibrary[] {
    return Array.from(this.partners.values());
  }

  listActive(): PartnerLibrary[] {
    return this.list().filter((p) => p.active);
  }
}
