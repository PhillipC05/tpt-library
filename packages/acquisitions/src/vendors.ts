import type { Vendor } from './types.js';

let vendorCounter = 100;

function generateVendorId(): string {
  vendorCounter++;
  return `VEN-${vendorCounter}`;
}

const DEMO_VENDORS: Vendor[] = [
  {
    id: 'VEN-001',
    name: 'Baker & Taylor',
    contactName: 'Sarah Mitchell',
    email: 'orders@baker-taylor.com',
    phone: '555-0101',
    address: '1000 Peachtree Industrial Blvd, Atlanta, GA 30309',
    notes: 'Primary book distributor. Net 30 terms.',
  },
  {
    id: 'VEN-002',
    name: 'Follett School Solutions',
    contactName: 'David Park',
    email: 'david.park@follett.com',
    phone: '555-0102',
    address: '13400 Heritage Pkwy, Westchester, IL 60157',
    notes: 'Children and YA specialist.',
  },
  {
    id: 'VEN-003',
    name: 'Ingram Content Group',
    contactName: 'Lisa Nguyen',
    email: 'lnguyen@ingramcontent.com',
    phone: '555-0103',
    address: '1 Ingram Blvd, La Vergne, TN 37086',
    notes: 'Wholesale books and media.',
  },
];

export class VendorService {
  private vendors: Map<string, Vendor>;

  constructor() {
    this.vendors = new Map();
    for (const vendor of DEMO_VENDORS) {
      this.vendors.set(vendor.id, { ...vendor });
    }
    vendorCounter = 3;
  }

  create(data: Omit<Vendor, 'id'>): Vendor {
    const vendor: Vendor = {
      id: generateVendorId(),
      ...data,
    };
    this.vendors.set(vendor.id, vendor);
    return vendor;
  }

  update(id: string, data: Partial<Omit<Vendor, 'id'>>): Vendor {
    const vendor = this.vendors.get(id);
    if (!vendor) throw new Error(`Vendor not found: ${id}`);
    const updated = { ...vendor, ...data };
    this.vendors.set(id, updated);
    return updated;
  }

  delete(id: string): void {
    if (!this.vendors.has(id)) throw new Error(`Vendor not found: ${id}`);
    this.vendors.delete(id);
  }

  getById(id: string): Vendor | undefined {
    return this.vendors.get(id);
  }

  list(): Vendor[] {
    return Array.from(this.vendors.values());
  }
}
