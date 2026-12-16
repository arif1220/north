import React, { useState, useMemo } from 'react';
import { useCMS } from '../../context/CMSContext';
import { Order, OrderStatus, OrderItem } from '../../types';
import { getDiscountedUnitPrice, resolvePromoSettings } from '../../utils/pricing';
import {
  PackageCheck,
  Search,
  Plus,
  Edit2,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Clock,
  Banknote,
  AlertCircle,
  CheckCircle2,
  MessageSquare
} from 'lucide-react';

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' }
];

const CANADIAN_PROVINCES = ['ON', 'QC', 'BC', 'AB', 'MB', 'SK', 'NS', 'NB', 'NL', 'PE', 'YT', 'NT', 'NU'];

export const AdminOrders: React.FC = () => {
  const { orders, products, settings, createOrderAdmin, updateOrderAdmin, deleteOrderAdmin } = useCMS();
  const resolvedPromo = resolvePromoSettings(settings.promo);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Add / Edit modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('ON');
  const [postalCode, setPostalCode] = useState('');
  const [status, setStatus] = useState<OrderStatus>('pending');
  const [notes, setNotes] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [itemQty, setItemQty] = useState(1);
  const [draftItems, setDraftItems] = useState<OrderItem[]>([]);
  const [saving, setSaving] = useState(false);

  const filteredOrders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, searchTerm]);

  const totalRevenue = useMemo(
    () => orders.filter((o) => o.status !== 'cancelled').reduce((sum, o) => sum + (Number(o.total) || 0), 0),
    [orders]
  );

  const openAddModal = () => {
    setEditingOrder(null);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setDeliveryAddress('');
    setCity('North York');
    setProvince('ON');
    setPostalCode('');
    setStatus('confirmed');
    setNotes('');
    setSelectedProductId(products[0]?.id || '');
    setItemQty(1);
    setDraftItems([]);
    setIsModalOpen(true);
  };

  const openEditModal = (order: Order) => {
    setEditingOrder(order);
    setCustomerName(order.customerName);
    setCustomerPhone(order.customerPhone);
    setCustomerEmail(order.customerEmail || '');
    setDeliveryAddress(order.deliveryAddress);
    setCity(order.city || '');
    setProvince(order.province || 'ON');
    setPostalCode(order.postalCode || '');
    setStatus(order.status);
    setNotes(order.notes || '');
    setSelectedProductId(products[0]?.id || '');
    setItemQty(1);
    setDraftItems(order.items || []);
    setIsModalOpen(true);
  };

  const handleAddDraftItem = () => {
    const prod = products.find((p) => p.id === selectedProductId);
    if (!prod) return;
    const qty = Math.max(1, Number(itemQty) || 1);
    const unitPrice = getDiscountedUnitPrice(prod.price, resolvedPromo);
    setDraftItems((prev) => [
      ...prev,
      {
        productId: prod.id,
        name: prod.name,
        sku: prod.sku,
        price:
          unitPrice > 0
            ? resolvedPromo.enabled
              ? `$${unitPrice.toLocaleString('en-CA')} CAD (${resolvedPromo.discountPercent}% Off)`
              : `$${unitPrice.toLocaleString('en-CA')} CAD`
            : prod.price || 'Quote (CAD)',
        unitPrice,
        quantity: qty,
        image: prod.image
      }
    ]);
  };

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (draftItems.length === 0) {
      setFeedback({ type: 'error', text: 'Add at least one furniture or mattress item to the order.' });
      return;
    }
    setSaving(true);
    try {
      if (editingOrder) {
        await updateOrderAdmin(editingOrder.id, {
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim(),
          deliveryAddress: deliveryAddress.trim(),
          city: city.trim(),
          province,
          postalCode: postalCode.trim().toUpperCase(),
          status,
          notes: notes.trim(),
          items: draftItems
        });
        setFeedback({ type: 'success', text: `Updated order ${editingOrder.orderNumber}.` });
      } else {
        const created = await createOrderAdmin({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim(),
          deliveryAddress: deliveryAddress.trim(),
          city: city.trim(),
          province,
          postalCode: postalCode.trim().toUpperCase(),
          status,
          notes: notes.trim(),
          items: draftItems
        });
        setFeedback({ type: 'success', text: `Created order ${created.orderNumber} (Cash on Delivery).` });
      }
      setIsModalOpen(false);
      setTimeout(() => setFeedback(null), 3500);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Could not save order.' });
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (id: string, nextStatus: OrderStatus) => {
    try {
      await updateOrderAdmin(id, { status: nextStatus });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Failed to update status.' });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteOrderAdmin(id);
      setConfirmDeleteId(null);
      setFeedback({ type: 'success', text: 'Order deleted.' });
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Failed to delete order.' });
    }
  };

  const statusPillClass = (s: OrderStatus) => {
    switch (s) {
      case 'delivered':
        return 'bg-emerald-50 border-emerald-200 text-emerald-800';
      case 'out_for_delivery':
        return 'bg-sky-50 border-sky-200 text-sky-800';
      case 'confirmed':
        return 'bg-amber-50 border-amber-200 text-amber-800';
      case 'cancelled':
        return 'bg-rose-50 border-rose-200 text-rose-800';
      default:
        return 'bg-[#F3EFE8] border-[#E5DDD0] text-[#2F2D2A]';
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="bg-white p-4 border border-[#EAE3D7] rounded-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-bold uppercase text-[#2F2D2A]">
            WEBSITE ORDERS — CASH ON DELIVERY ({orders.length})
          </h2>
          <p className="text-xs text-[#7A7165]">
            Manage direct Cash on Delivery orders booked through the North Haven website. Active COD Total:{' '}
            <strong className="text-[#2F2D2A] tabular-nums">${totalRevenue.toLocaleString()} CAD</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="bg-[#2F2D2A] hover:bg-[#B4925A] text-white font-bold px-4 py-2.5 text-xs tracking-wider uppercase flex items-center gap-2 rounded-lg shadow-2xs cursor-pointer self-start lg:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>ADD MANUAL COD ORDER</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#9B9183] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search order #, customer name, phone, city..."
            className="w-full bg-white border border-[#EAE3D7] rounded-lg pl-9 pr-3 py-2 text-xs text-[#2F2D2A] focus:outline-hidden focus:border-[#B4925A]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-bold uppercase cursor-pointer ${
              statusFilter === 'all' ? 'bg-[#2F2D2A] text-white' : 'bg-[#F3EFE8] text-[#5C554C] hover:bg-[#EAE3D7]'
            }`}
          >
            All ({orders.length})
          </button>
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setStatusFilter(opt.value)}
              className={`px-3 py-1.5 rounded-lg font-bold uppercase cursor-pointer ${
                statusFilter === opt.value ? 'bg-[#2F2D2A] text-white' : 'bg-[#F3EFE8] text-[#5C554C] hover:bg-[#EAE3D7]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
            feedback.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {filteredOrders.length === 0 ? (
        <div className="bg-white p-12 text-center border border-[#EAE3D7] rounded-xl space-y-3">
          <PackageCheck className="w-10 h-10 text-[#C7BEB2] mx-auto" />
          <h3 className="font-serif text-lg font-bold text-[#5C554C]">No Orders Found</h3>
          <p className="text-xs text-[#7A7165]">
            Orders placed by customers on the storefront checkout drawer appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((ord) => {
            const waUrl = `https://wa.me/${ord.customerPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
              `Hello ${ord.customerName}, regarding your North Haven Cash on Delivery order ${ord.orderNumber} ($${ord.total.toLocaleString()} CAD).`
            )}`;
            return (
              <div
                key={ord.id}
                className="bg-white p-5 border border-[#EAE3D7] rounded-xl shadow-2xs space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F3EFE8] pb-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold bg-[#2F2D2A] text-[#FAF8F4] px-2 py-0.5 rounded-sm">
                        {ord.orderNumber}
                      </span>
                      <h3 className="font-serif font-bold text-base text-[#2F2D2A]">
                        {ord.customerName}
                      </h3>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-sm">
                        <Banknote className="w-3 h-3" /> {ord.paymentMethod}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6D655C] flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#B4925A]" />
                      {ord.deliveryAddress}, {ord.city}, {ord.province} {ord.postalCode}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-serif text-lg font-bold text-[#2F2D2A] tabular-nums">
                      ${ord.total.toLocaleString()} CAD
                    </span>
                    <select
                      value={ord.status}
                      onChange={(e) => handleQuickStatus(ord.id, e.target.value as OrderStatus)}
                      className={`text-[11px] font-bold uppercase px-2.5 py-1 rounded-lg border cursor-pointer ${statusPillClass(
                        ord.status
                      )}`}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <span className="text-[10px] text-[#9B9183] font-mono flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(ord.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Line Items */}
                <div className="bg-[#FAF8F4] border border-[#F3EFE8] rounded-lg p-3 space-y-1.5 text-xs">
                  {(ord.items || []).map((it, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-2">
                      <span className="text-[#2F2D2A] font-medium">
                        {it.name}{' '}
                        <span className="text-[11px] font-mono text-[#7A7165]">({it.sku})</span> ×{' '}
                        <strong className="tabular-nums">{it.quantity}</strong>
                      </span>
                      <span className="font-semibold text-[#2F2D2A] tabular-nums whitespace-nowrap">
                        {it.unitPrice > 0
                          ? `$${(it.unitPrice * it.quantity).toLocaleString('en-CA')} CAD`
                          : it.price}
                      </span>
                    </div>
                  ))}
                  {ord.notes && (
                    <div className="pt-1.5 mt-1.5 border-t border-[#EAE3D7] text-[11px] text-[#5C554C]">
                      <strong>Notes:</strong> {ord.notes}
                    </div>
                  )}
                </div>

                {/* Bottom Actions */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-1 text-xs">
                  <div className="flex flex-wrap items-center gap-4 text-[#5C554C]">
                    <a
                      href={`tel:${ord.customerPhone}`}
                      className="flex items-center gap-1 font-semibold hover:text-[#2F2D2A]"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#B4925A]" /> {ord.customerPhone}
                    </a>
                    {ord.customerEmail && (
                      <a
                        href={`mailto:${ord.customerEmail}`}
                        className="flex items-center gap-1 font-semibold hover:text-[#2F2D2A]"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#B4925A]" /> {ord.customerEmail}
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 bg-[#25D366] text-white px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase hover:bg-[#1ebd59]"
                      title="Send delivery support update via WhatsApp"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Support Chat
                    </a>
                    <button
                      type="button"
                      onClick={() => openEditModal(ord)}
                      className="p-1.5 bg-[#F3EFE8] hover:bg-[#EAE3D7] text-[#2F2D2A] rounded-lg cursor-pointer"
                      title="Edit Order"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    {confirmDeleteId === ord.id ? (
                      <span className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDelete(ord.id)}
                          className="px-2.5 py-1.5 bg-rose-600 text-white text-[11px] font-bold rounded-lg hover:bg-rose-700 cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 bg-[#EAE3D7] text-[#5C554C] text-[11px] font-bold rounded-lg cursor-pointer"
                        >
                          Cancel
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(ord.id)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg border border-rose-200 cursor-pointer"
                        title="Delete Order"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Order Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#2F2D2A]/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white max-w-2xl w-full rounded-xl p-6 space-y-4 shadow-2xl border border-[#EAE3D7] max-h-[90vh] overflow-y-auto">
            <h3 className="font-serif text-lg font-bold uppercase text-[#2F2D2A]">
              {editingOrder ? `EDIT ORDER · ${editingOrder.orderNumber}` : 'ADD CASH ON DELIVERY ORDER'}
            </h3>

            <form onSubmit={handleSaveOrder} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Customer Name *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Phone *</label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Email</label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Delivery Address *</label>
                  <input
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">City *</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="font-bold text-[#5C554C] uppercase">Prov</label>
                    <select
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                    >
                      {CANADIAN_PROVINCES.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-[#5C554C] uppercase">Postal</label>
                    <input
                      type="text"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A] uppercase"
                    />
                  </div>
                </div>
              </div>

              <div className="p-3 bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-[#5C554C] uppercase block">Order Items *</label>
                  <span className="text-[11px] font-bold text-[#2F2D2A] tabular-nums">
                    Total: $
                    {draftItems
                      .reduce((sum, it) => sum + (Number(it.unitPrice) || 0) * Math.max(1, Number(it.quantity) || 1), 0)
                      .toLocaleString()}{' '}
                    CAD
                  </span>
                </div>
                <div className="flex gap-2">
                  <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="flex-1 bg-white border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                  >
                    {products.slice(0, 250).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.price || 'Quote'})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    value={itemQty}
                    onChange={(e) => setItemQty(Number(e.target.value))}
                    className="w-16 bg-white border border-[#EAE3D7] rounded-lg p-2 text-center tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={handleAddDraftItem}
                    className="bg-[#B4925A] text-white font-bold px-3 rounded-lg cursor-pointer"
                  >
                    + Add
                  </button>
                </div>

                {draftItems.length > 0 && (
                  <div className="space-y-1 pt-2">
                    {draftItems.map((it, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded border border-[#EAE3D7]">
                        <span className="truncate pr-2">{it.name}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <input
                            type="number"
                            min={1}
                            max={99}
                            value={it.quantity}
                            onChange={(e) => {
                              const nextQ = Math.max(1, Math.min(99, Number(e.target.value) || 1));
                              setDraftItems((prev) =>
                                prev.map((row, rIdx) => (rIdx === idx ? { ...row, quantity: nextQ } : row))
                              );
                            }}
                            className="w-12 bg-[#FAF8F4] border border-[#EAE3D7] rounded px-1.5 py-0.5 text-center tabular-nums"
                          />
                          <span className="font-bold tabular-nums w-24 text-right whitespace-nowrap">
                            ${((Number(it.unitPrice) || 0) * it.quantity).toLocaleString('en-CA')} CAD
                          </span>
                          <button
                            type="button"
                            onClick={() => setDraftItems((prev) => prev.filter((_, i) => i !== idx))}
                            className="text-rose-600 font-bold cursor-pointer px-1"
                            title="Remove Item"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Order Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as OrderStatus)}
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Notes</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Delivery window or instructions"
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#EAE3D7] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-[#F3EFE8] text-[#5C554C] px-4 py-2 rounded-lg font-bold uppercase cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#2F2D2A] hover:bg-[#B4925A] text-white px-6 py-2 rounded-lg font-bold uppercase cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
