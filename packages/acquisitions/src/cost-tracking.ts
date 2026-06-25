import type { PurchaseOrder } from './types.js';

export class CostTracker {
  private getOrdersFn: () => PurchaseOrder[];

  constructor(getOrdersFn: () => PurchaseOrder[]) {
    this.getOrdersFn = getOrdersFn;
  }

  getSpentByVendor(vendorId: string): number {
    return this.getOrdersFn()
      .filter((o) => o.vendorId === vendorId && o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.lines.reduce((ls, l) => ls + l.unitPrice * l.received, 0), 0);
  }

  getSpentByFund(fundId: string): number {
    return this.getOrdersFn()
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => {
        const fundLines = o.lines.filter((l) => l.fund === fundId);
        return sum + fundLines.reduce((ls, l) => ls + l.unitPrice * l.received, 0);
      }, 0);
  }

  getSpentByPeriod(from: Date, to: Date): number {
    return this.getOrdersFn()
      .filter((o) => {
        if (o.status === 'cancelled' || !o.orderedAt) return false;
        return o.orderedAt >= from && o.orderedAt <= to;
      })
      .reduce((sum, o) => sum + o.lines.reduce((ls, l) => ls + l.unitPrice * l.received, 0), 0);
  }

  getOrderHistory(vendorId: string): PurchaseOrder[] {
    return this.getOrdersFn()
      .filter((o) => o.vendorId === vendorId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
}
