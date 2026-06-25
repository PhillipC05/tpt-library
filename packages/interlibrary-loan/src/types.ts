export interface ILLRequest {
  id: string;
  patronId: string;
  patronName: string;
  title: string;
  author?: string;
  isbn?: string;
  partnerLibraryId: string;
  type: 'borrow' | 'lend';
  status:
    | 'pending'
    | 'approved'
    | 'shipped'
    | 'in-transit'
    | 'received'
    | 'returned'
    | 'completed'
    | 'cancelled';
  requestDate: Date;
  shippedDate?: Date;
  receivedDate?: Date;
  dueDate?: Date;
  returnDate?: Date;
  shippingNotes?: string;
  trackingNumber?: string;
}

export interface PartnerLibrary {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  notes?: string;
  active: boolean;
}
