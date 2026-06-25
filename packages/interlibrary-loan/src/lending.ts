import type { ILLRequest } from './types.js';
import { ILLRequestService } from './requests.js';

export class LendingWorkflow {
  constructor(private readonly requestService: ILLRequestService) {}

  processLendingRequest(requestId: string): ILLRequest {
    this.requestService.approveRequest(requestId);
    return this.requestService.shipRequest(requestId);
  }

  checkDueDates(): ILLRequest[] {
    const now = new Date();
    const received = this.requestService.listByStatus('received');
    return received.filter((r) => r.dueDate && r.dueDate < now);
  }

  sendOverdueNotices(): string[] {
    const overdue = this.checkDueDates();
    return [...new Set(overdue.map((r) => r.patronId))];
  }
}
