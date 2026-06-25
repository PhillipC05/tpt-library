import type { PurchaseOrder, PurchaseOrderStatus, ReceivingStatus } from './types.js';

export class ReceivingService {
  private getOrderFn: (id: string) => PurchaseOrder;
  private updateStatusFn: (orderId: string, status: PurchaseOrderStatus) => PurchaseOrder;

  constructor(
    getOrderFn: (id: string) => PurchaseOrder,
    updateStatusFn: (orderId: string, status: PurchaseOrderStatus) => PurchaseOrder,
  ) {
    this.getOrderFn = getOrderFn;
    this.updateStatusFn = updateStatusFn;
  }

  receiveLine(orderId: string, lineId: string, quantity: number): PurchaseOrder {
    const order = this.getOrderFn(orderId);
    const line = order.lines.find((l) => l.id === lineId);
    if (!line) throw new Error(`Line not found: ${lineId}`);
    if (quantity <= 0) throw new Error('Quantity must be positive');

    line.received = Math.min(line.received + quantity, line.quantity);

    if (line.received >= line.quantity) {
      line.status = 'received';
    } else if (line.received > 0) {
      line.status = 'partial';
    }

    this.autoUpdateOrderStatus(orderId);
    return order;
  }

  receiveAll(orderId: string): PurchaseOrder {
    const order = this.getOrderFn(orderId);
    for (const line of order.lines) {
      line.received = line.quantity;
      line.status = 'received';
    }

    this.autoUpdateOrderStatus(orderId);
    return order;
  }

  getReceivingStatus(orderId: string): ReceivingStatus {
    const order = this.getOrderFn(orderId);
    const total = order.lines.reduce((sum, l) => sum + l.quantity, 0);
    const received = order.lines.reduce((sum, l) => sum + l.received, 0);
    return { total, received, pending: total - received };
  }

  autoUpdateOrderStatus(orderId: string): PurchaseOrder {
    const order = this.getOrderFn(orderId);
    if (order.status === 'cancelled' || order.status === 'draft') return order;

    const allReceived = order.lines.every((l) => l.received >= l.quantity);
    const someReceived = order.lines.some((l) => l.received > 0);

    let newStatus: PurchaseOrderStatus;
    if (allReceived) {
      newStatus = 'received';
      order.receivedAt = new Date();
    } else if (someReceived) {
      newStatus = 'partial';
    } else {
      newStatus = 'ordered';
    }

    return this.updateStatusFn(orderId, newStatus);
  }
}
