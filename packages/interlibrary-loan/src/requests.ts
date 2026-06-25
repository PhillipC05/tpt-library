import type { ILLRequest } from './types.js';

export class ILLRequestService {
  private requests: Map<string, ILLRequest> = new Map();

  createRequest(
    data: Omit<ILLRequest, 'id' | 'status' | 'requestDate' | 'shippedDate' | 'receivedDate' | 'returnDate' | 'trackingNumber' | 'shippingNotes'>,
  ): ILLRequest {
    const id = `ill-${String(this.requests.size + 1).padStart(5, '0')}`;
    const request: ILLRequest = {
      id,
      status: 'pending',
      requestDate: new Date(),
      ...data,
    };
    this.requests.set(id, request);
    return request;
  }

  approveRequest(id: string): ILLRequest {
    const request = this.getById(id);
    if (request.status !== 'pending') {
      throw new Error(`Cannot approve request in status: ${request.status}`);
    }
    request.status = 'approved';
    return request;
  }

  shipRequest(id: string, trackingNumber?: string): ILLRequest {
    const request = this.getById(id);
    if (request.status !== 'approved') {
      throw new Error(`Cannot ship request in status: ${request.status}`);
    }
    request.status = 'shipped';
    request.shippedDate = new Date();
    if (trackingNumber) {
      request.trackingNumber = trackingNumber;
    }
    return request;
  }

  receiveRequest(id: string): ILLRequest {
    const request = this.getById(id);
    if (request.status !== 'shipped' && request.status !== 'in-transit') {
      throw new Error(`Cannot receive request in status: ${request.status}`);
    }
    request.status = 'received';
    request.receivedDate = new Date();
    return request;
  }

  returnRequest(id: string): ILLRequest {
    const request = this.getById(id);
    if (request.status !== 'received') {
      throw new Error(`Cannot return request in status: ${request.status}`);
    }
    request.status = 'returned';
    request.returnDate = new Date();
    return request;
  }

  completeRequest(id: string): ILLRequest {
    const request = this.getById(id);
    if (request.status !== 'returned') {
      throw new Error(`Cannot complete request in status: ${request.status}`);
    }
    request.status = 'completed';
    return request;
  }

  cancelRequest(id: string): ILLRequest {
    const request = this.getById(id);
    if (request.status === 'completed' || request.status === 'cancelled') {
      throw new Error(`Cannot cancel request in status: ${request.status}`);
    }
    request.status = 'cancelled';
    return request;
  }

  getById(id: string): ILLRequest {
    const request = this.requests.get(id);
    if (!request) {
      throw new Error(`ILL request not found: ${id}`);
    }
    return request;
  }

  listByStatus(status: ILLRequest['status']): ILLRequest[] {
    return Array.from(this.requests.values()).filter((r) => r.status === status);
  }

  listByPatron(patronId: string): ILLRequest[] {
    return Array.from(this.requests.values()).filter((r) => r.patronId === patronId);
  }

  listByPartner(partnerId: string): ILLRequest[] {
    return Array.from(this.requests.values()).filter((r) => r.partnerLibraryId === partnerId);
  }
}
