import type { ILLRequest } from './types.js';
import { ILLRequestService } from './requests.js';

export class BorrowingWorkflow {
  constructor(private readonly requestService: ILLRequestService) {}

  processBorrowingRequest(requestId: string): ILLRequest {
    const request = this.requestService.approveRequest(requestId);
    return request;
  }

  trackShipment(requestId: string, trackingNumber: string): ILLRequest {
    return this.requestService.shipRequest(requestId, trackingNumber);
  }

  processReceipt(requestId: string): ILLRequest {
    return this.requestService.receiveRequest(requestId);
  }
}
