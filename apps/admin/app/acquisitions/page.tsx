'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button, Input, Select, Badge, Modal, FormField, Table, TableHead, TableBody, TableRow, TableHeader, TableCell, EmptyState } from '@tpt/ui';
import type { Vendor, PurchaseOrder } from '@tpt/api-client';
import { getAuthedClient } from '../lib/api';

const PAGE_SIZE = 20;

const statusVariant: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  draft: 'default',
  submitted: 'info',
  received: 'success',
  cancelled: 'danger',
};

export default function AcquisitionsPage() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [vendorsTotal, setVendorsTotal] = useState(0);
  const [ordersTotal, setOrdersTotal] = useState(0);
  const [vendorsPage, setVendorsPage] = useState(1);
  const [ordersPage, setOrdersPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'orders' | 'vendors'>('orders');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ vendorId: '', title: '', quantity: 1, unitPrice: 0 });
  const [search, setSearch] = useState('');

  const fetchVendors = useCallback(() => {
    setLoading(true);
    setError('');
    getAuthedClient().acquisitions.vendors({ page: vendorsPage, pageSize: PAGE_SIZE })
      .then((res) => { setVendors(res.data); setVendorsTotal(res.total); })
      .catch(() => setError('Failed to load vendors.'))
      .finally(() => setLoading(false));
  }, [vendorsPage]);

  const fetchOrders = useCallback(() => {
    setLoading(true);
    setError('');
    getAuthedClient().acquisitions.purchaseOrders({ page: ordersPage, pageSize: PAGE_SIZE })
      .then((res) => { setOrders(res.data); setOrdersTotal(res.total); })
      .catch(() => setError('Failed to load purchase orders.'))
      .finally(() => setLoading(false));
  }, [ordersPage]);

  useEffect(() => { fetchVendors(); }, [fetchVendors]);
  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const vendorPages = Math.ceil(vendorsTotal / PAGE_SIZE);
  const orderPages = Math.ceil(ordersTotal / PAGE_SIZE);

  const filteredOrders = orders.filter(
    (o) => o.id.toLowerCase().includes(search.toLowerCase()) || getVendorName(o.vendorId).toLowerCase().includes(search.toLowerCase()),
  );

  const filteredVendors = vendors.filter(
    (v) => v.name.toLowerCase().includes(search.toLowerCase()),
  );

  function getVendorName(id: string) {
    return vendors.find((v) => v.id === id)?.name ?? 'Unknown';
  }

  function handleCreateOrder() {
    const items = form.title ? [{ title: form.title, quantity: form.quantity, unitPrice: form.unitPrice }] : [];
    getAuthedClient().acquisitions.createPurchaseOrder({ vendorId: form.vendorId, items })
      .then(() => { setModalOpen(false); setForm({ vendorId: '', title: '', quantity: 1, unitPrice: 0 }); fetchOrders(); })
      .catch(() => setError('Failed to create purchase order.'));
  }



  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Acquisitions</h1>
          <p className="mt-1 text-sm text-slate-500">Manage vendors and purchase orders for library materials.</p>
        </div>
        <Button onClick={() => { setForm({ vendorId: vendors[0]?.id ?? '', title: '', quantity: 1, unitPrice: 0 }); setModalOpen(true); }}>
          Create Purchase Order
        </Button>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => { setActiveTab('orders'); setSearch(''); }}
          className={`border-b-2 px-4 py-2 text-sm font-medium transition-colors ${activeTab === 'orders' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Purchase Orders
        </button>
        <button
          onClick={() => { setActiveTab('vendors'); setSearch(''); }}
          className={`border-b-2 px-4 py-2 text-sm font-medium transition-colors ${activeTab === 'vendors' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Vendors
        </button>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4">
          <Input
            placeholder={activeTab === 'orders' ? 'Search orders...' : 'Search vendors...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>

        {loading ? (
          <div role="status" className="space-y-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded bg-slate-200" />
            ))}
          </div>
        ) : activeTab === 'orders' ? (
          filteredOrders.length === 0 ? (
            <EmptyState title="No purchase orders found" description="Create your first purchase order to get started." action={<Button onClick={() => setModalOpen(true)}>Create Purchase Order</Button>} />
          ) : (
            <>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableHeader>Order ID</TableHeader>
                    <TableHeader>Vendor</TableHeader>
                    <TableHeader>Date</TableHeader>
                    <TableHeader>Status</TableHeader>
                    <TableHeader>Items</TableHeader>
                    <TableHeader className="text-right">Total</TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredOrders.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell className="font-medium">{o.id}</TableCell>
                      <TableCell>{getVendorName(o.vendorId)}</TableCell>
                      <TableCell>{o.date}</TableCell>
                      <TableCell>
                        <Badge variant={statusVariant[o.status] ?? 'default'}>{o.status.charAt(0).toUpperCase() + o.status.slice(1)}</Badge>
                      </TableCell>
                      <TableCell>{o.items.length}</TableCell>
                      <TableCell className="text-right">${o.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-500">
                <span>
                  Showing {(ordersPage - 1) * PAGE_SIZE + 1}–{Math.min(ordersPage * PAGE_SIZE, ordersTotal)} of {ordersTotal} orders
                </span>
                {orderPages > 1 && (
                  <nav aria-label="Pagination" className="flex gap-1">
                    <button
                      onClick={() => setOrdersPage((p) => Math.max(1, p - 1))}
                      disabled={ordersPage === 1}
                      className="rounded px-2 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    >
                      ‹ Prev
                    </button>
                    <span className="px-2 py-1">
                      {ordersPage} / {orderPages}
                    </span>
                    <button
                      onClick={() => setOrdersPage((p) => Math.min(orderPages, p + 1))}
                      disabled={ordersPage === orderPages}
                      className="rounded px-2 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    >
                      Next ›
                    </button>
                  </nav>
                )}
              </div>
            </>
          )
        ) : (
          filteredVendors.length === 0 ? (
            <EmptyState title="No vendors found" description="Vendors will appear here once added." />
          ) : (
            <>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableHeader>Vendor</TableHeader>
                    <TableHeader>Contact</TableHeader>
                    <TableHeader>Email</TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredVendors.map((v) => (
                    <TableRow key={v.id}>
                      <TableCell className="font-medium">{v.name}</TableCell>
                      <TableCell>{v.contact}</TableCell>
                      <TableCell>{v.email}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-500">
                <span>
                  Showing {(vendorsPage - 1) * PAGE_SIZE + 1}–{Math.min(vendorsPage * PAGE_SIZE, vendorsTotal)} of {vendorsTotal} vendors
                </span>
                {vendorPages > 1 && (
                  <nav aria-label="Pagination" className="flex gap-1">
                    <button
                      onClick={() => setVendorsPage((p) => Math.max(1, p - 1))}
                      disabled={vendorsPage === 1}
                      className="rounded px-2 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    >
                      ‹ Prev
                    </button>
                    <span className="px-2 py-1">
                      {vendorsPage} / {vendorPages}
                    </span>
                    <button
                      onClick={() => setVendorsPage((p) => Math.min(vendorPages, p + 1))}
                      disabled={vendorsPage === vendorPages}
                      className="rounded px-2 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    >
                      Next ›
                    </button>
                  </nav>
                )}
              </div>
            </>
          )
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Purchase Order">
        <div className="space-y-4">
          <FormField label="Vendor" required>
            <Select value={form.vendorId} onChange={(e) => setForm({ ...form, vendorId: e.target.value })}>
              {vendors.map((v) => (
                <option key={v.id} value={v.id}>{v.name}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Item Title">
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Book or material title" />
          </FormField>
          <FormField label="Quantity">
            <Input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} />
          </FormField>
          <FormField label="Unit Price">
            <Input type="number" step="0.01" value={form.unitPrice} onChange={(e) => setForm({ ...form, unitPrice: Number(e.target.value) })} />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateOrder}>Create Order</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
