import type { ILLRequest } from './types.js';
import { ILLRequestService } from './requests.js';

interface ShippingEntry {
  date: Date;
  note: string;
}

interface ShippingLabel {
  from: string;
  to: string;
  trackingNumber: string;
  date: Date;
}

export class ShippingService {
  private shippingHistory: Map<string, ShippingEntry[]> = new Map();

  constructor(private readonly requestService: ILLRequestService) {}

  generateShippingLabel(request: ILLRequest): ShippingLabel {
    const trackingNumber = request.trackingNumber ?? `TRK-${request.id.toUpperCase()}`;
    return {
      from: 'Home Library',
      to: `Partner ${request.partnerLibraryId}`,
      trackingNumber,
      date: new Date(),
    };
  }

  addNote(requestId: string, note: string): void {
    this.requestService.getById(requestId);
    const history = this.shippingHistory.get(requestId) ?? [];
    history.push({ date: new Date(), note });
    this.shippingHistory.set(requestId, history);
  }

  getShippingHistory(requestId: string): ShippingEntry[] {
    return [...(this.shippingHistory.get(requestId) ?? [])];
  }
}
