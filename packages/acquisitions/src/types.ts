export interface Vendor {
  id: string;
  name: string;
  contactName?: string;
  email?: string;
  phone?: string;
  address?: string;
  notes?: string;
}

export interface PurchaseOrderLine {
  id: string;
  catalogRecordId?: string;
  title: string;
  quantity: number;
  unitPrice: number;
  received: number;
  fund?: string;
  status: 'pending' | 'partial' | 'received';
}

export type PurchaseOrderStatus = 'draft' | 'ordered' | 'partial' | 'received' | 'cancelled';

export interface PurchaseOrder {
  id: string;
  vendorId: string;
  vendorName: string;
  title?: string;
  status: PurchaseOrderStatus;
  lines: PurchaseOrderLine[];
  totalAmount: number;
  createdAt: Date;
  orderedAt?: Date;
  receivedAt?: Date;
}

export interface BudgetFund {
  id: string;
  name: string;
  allocated: number;
  spent: number;
  available: number;
}

export interface ReceivingStatus {
  total: number;
  received: number;
  pending: number;
}

export interface FundSummary {
  totalAllocated: number;
  totalSpent: number;
  totalAvailable: number;
}
