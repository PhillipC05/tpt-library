import type { PurchaseOrder, PurchaseOrderLine } from './types.js';

let orderCounter = 100;
let lineCounter = 1000;

function generateOrderId(): string {
  orderCounter++;
  return `PO-${orderCounter}`;
}

function generateLineId(): string {
  lineCounter++;
  return `LINE-${lineCounter}`;
}

export class OrderService {
  private orders: Map<string, PurchaseOrder>;

  constructor() {
    this.orders = new Map();
  }

  createOrder(vendorId: string, vendorName: string, title?: string, lines: PurchaseOrderLine[] = []): PurchaseOrder {
    const order: PurchaseOrder = {
      id: generateOrderId(),
      vendorId,
      vendorName,
      title,
      status: 'draft',
      lines: lines.map((l) => ({ ...l, id: l.id || generateLineId(), received: l.received || 0, status: l.status || 'pending' })),
      totalAmount: 0,
      createdAt: new Date(),
    };
    order.totalAmount = this.calculateTotal(order);
    this.orders.set(order.id, order);
    return order;
  }

  addLine(orderId: string, line: Omit<PurchaseOrderLine, 'id' | 'received' | 'status'>): PurchaseOrder {
    const order = this.orders.get(orderId);
    if (!order) throw new Error(`Order not found: ${orderId}`);
    if (order.status !== 'draft') throw new Error(`Cannot modify order in status: ${order.status}`);

    const newLine: PurchaseOrderLine = {
      ...line,
      id: generateLineId(),
      received: 0,
      status: 'pending',
    };
    order.lines.push(newLine);
    order.totalAmount = this.calculateTotal(order);
    return order;
  }

  removeLine(orderId: string, lineId: string): PurchaseOrder {
    const order = this.orders.get(orderId);
    if (!order) throw new Error(`Order not found: ${orderId}`);
    if (order.status !== 'draft') throw new Error(`Cannot modify order in status: ${order.status}`);

    const idx = order.lines.findIndex((l) => l.id === lineId);
    if (idx === -1) throw new Error(`Line not found: ${lineId}`);
    order.lines.splice(idx, 1);
    order.totalAmount = this.calculateTotal(order);
    return order;
  }

  submitOrder(orderId: string): PurchaseOrder {
    const order = this.orders.get(orderId);
    if (!order) throw new Error(`Order not found: ${orderId}`);
    if (order.status !== 'draft') throw new Error(`Cannot submit order in status: ${order.status}`);
    if (order.lines.length === 0) throw new Error('Cannot submit order with no lines');

    order.status = 'ordered';
    order.orderedAt = new Date();
    return order;
  }

  cancelOrder(orderId: string): PurchaseOrder {
    const order = this.orders.get(orderId);
    if (!order) throw new Error(`Order not found: ${orderId}`);
    if (order.status === 'cancelled') throw new Error('Order already cancelled');

    order.status = 'cancelled';
    return order;
  }

  getOrder(id: string): PurchaseOrder {
    const order = this.orders.get(id);
    if (!order) throw new Error(`Order not found: ${id}`);
    return order;
  }

  listOrders(status?: PurchaseOrder['status']): PurchaseOrder[] {
    const all = Array.from(this.orders.values());
    if (status) return all.filter((o) => o.status === status);
    return all;
  }

  calculateTotal(order: PurchaseOrder): number {
    return order.lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  }
}
