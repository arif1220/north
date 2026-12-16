import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useCMS } from '../context/CMSContext';
import { BrandedProductImage } from './BrandedProductImage';
import { formatChristmasPrice, getDiscountedUnitPrice } from '../utils/pricing';
import { Order } from '../types';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  MessageSquare,
  CheckCircle2,
  ArrowRight,
  Truck,
  Banknote,
  AlertCircle
} from 'lucide-react';

const CANADIAN_PROVINCES = [
  'ON',
  'QC',
  'BC',
  'AB',
  'MB',
  'SK',
  'NS',
  'NB',
  'NL',
  'PE',
  'YT',
  'NT',
  'NU'
];

export const CartDrawer: React.FC = () => {
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    originalSubtotal,
    christmasSavings,
    discountPercent,
    promoTitle,
    promoActive,
    subtotal,
    totalCount
  } = useCart();
  const { settings, submitOrder, currentCustomer } = useCMS();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('ON');
  const [postalCode, setPostalCode] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (currentCustomer && isCartOpen) {
      setCustomerName((prev) => prev || currentCustomer.name || '');
      setCustomerPhone((prev) => prev || currentCustomer.phone || '');
      setCustomerEmail((prev) => prev || currentCustomer.email || '');
      setDeliveryAddress((prev) => prev || currentCustomer.address || '');
      setCity((prev) => prev || currentCustomer.city || '');
      setProvince((prev) => prev || currentCustomer.province || 'ON');
    }
  }, [currentCustomer, isCartOpen]);

  if (!isCartOpen) return null;

  const supportWhatsappUrl = `https://wa.me/${settings.whatsAppNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    'Hello North Haven Customer Support, I have a question about furniture/delivery before completing my website order.'
  )}`;

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError('');

    if (!customerName.trim() || !customerPhone.trim() || !deliveryAddress.trim() || !city.trim()) {
      setOrderError('Please fill in your full name, phone number, delivery address, and city.');
      return;
    }

    setSubmitting(true);
    const res = await submitOrder({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim(),
      deliveryAddress: deliveryAddress.trim(),
      city: city.trim(),
      province: province.trim() || 'ON',
      postalCode: postalCode.trim().toUpperCase(),
      notes: deliveryNotes.trim(),
      items: items.map((i) => {
        const discountedUnit = getDiscountedUnitPrice(i.product.price, settings.promo);
        return {
          productId: i.product.id,
          name: i.product.name,
          sku: i.product.sku,
          price:
            discountedUnit > 0
              ? promoActive && discountPercent > 0
                ? `$${discountedUnit.toLocaleString('en-CA')} CAD (${discountPercent}% Off)`
                : `$${discountedUnit.toLocaleString('en-CA')} CAD`
              : i.product.price || 'Custom Quote (CAD)',
          unitPrice: discountedUnit,
          quantity: i.quantity,
          image: i.product.image
        };
      })
    });
    setSubmitting(false);

    if (res.success && res.order) {
      setConfirmedOrder(res.order);
      clearCart();
      setDeliveryNotes('');
      setShowCheckoutForm(false);
    } else {
      setOrderError(res.error || 'Could not place your Cash on Delivery order. Please verify your details.');
    }
  };

  const handleClose = () => {
    setIsCartOpen(false);
    setConfirmedOrder(null);
    setOrderError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end font-sans">
      <div
        className="fixed inset-0 bg-[#2F2D2A]/55 backdrop-blur-[2px]"
        onClick={handleClose}
      />

      <aside className="relative z-10 w-full max-w-md bg-[#FAF8F4] text-[#2F2D2A] h-full shadow-2xl border-l border-[#E6DFD3] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-[#E6DFD3] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#B4925A]" />
            <h2 className="font-serif text-lg font-semibold text-[#2F2D2A]">
              Your Cart ({totalCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 text-[#6D655C] hover:text-[#2F2D2A] rounded-md cursor-pointer"
            aria-label="Close Cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {confirmedOrder ? (
            <div className="bg-white border border-[#E6DFD3] rounded-md p-6 space-y-4 mt-4 shadow-xs">
              <div className="text-center space-y-2">
                <CheckCircle2 className="w-11 h-11 text-emerald-700 mx-auto" />
                <span className="inline-block text-[10px] font-bold uppercase tracking-[0.16em] text-[#B4925A]">
                  Cash on Delivery Order Confirmed
                </span>
                <h3 className="font-serif text-2xl font-semibold text-[#2F2D2A]">
                  Thank You, {confirmedOrder.customerName.split(' ')[0]}!
                </h3>
                <p className="text-xs text-[#6D655C]">
                  Your website order has been booked. Pay with cash or debit/credit upon delivery arrival.
                </p>
              </div>

              <div className="bg-[#FAF8F4] border border-[#EAE3D7] rounded-md p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between border-b border-[#EAE3D7] pb-2">
                  <span className="text-[#6D655C]">Order Number</span>
                  <span className="font-mono font-bold text-[#2F2D2A]">{confirmedOrder.orderNumber}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#6D655C]">Payment Method</span>
                  <span className="font-semibold text-emerald-800">{confirmedOrder.paymentMethod}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#6D655C]">Delivery</span>
                  <span className="font-semibold text-[#2F2D2A]">FREE (GTA)</span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-[#EAE3D7]">
                  <span className="font-semibold text-[#2F2D2A]">Amount Due on Delivery</span>
                  <span className="font-serif text-base font-bold text-[#2F2D2A] tabular-nums">
                    ${confirmedOrder.total.toLocaleString()} CAD
                  </span>
                </div>
                <div className="pt-2 border-t border-[#EAE3D7] text-[11px] text-[#5C554C]">
                  <strong className="text-[#2F2D2A]">Delivering to:</strong>{' '}
                  {confirmedOrder.deliveryAddress}, {confirmedOrder.city}, {confirmedOrder.province}{' '}
                  {confirmedOrder.postalCode}
                </div>
              </div>

              <div className="space-y-2 pt-1">
                {currentCustomer && (
                  <Link
                    to="/account"
                    onClick={handleClose}
                    className="block text-center w-full border border-[#2F2D2A] text-[#2F2D2A] hover:bg-[#2F2D2A] hover:text-white font-semibold py-2.5 px-4 rounded-sm text-xs uppercase tracking-wider transition-colors"
                  >
                    View Order in My Account
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full bg-[#B4925A] hover:bg-[#9D7D49] text-white font-semibold py-2.5 px-4 rounded-sm text-xs uppercase tracking-wider cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <ShoppingBag className="w-10 h-10 text-[#C7BFAF] mx-auto" />
              <div className="space-y-1">
                <p className="font-serif text-lg font-medium text-[#2F2D2A]">Your cart is empty</p>
                <p className="text-xs text-[#6D655C]">
                  Explore our luxury sectionals, orthopedic mattresses, and solid wood pieces.
                </p>
              </div>
              <Link
                to="/shop"
                onClick={handleClose}
                className="inline-flex items-center gap-2 bg-[#B4925A] hover:bg-[#9D7D49] text-white text-xs font-semibold uppercase tracking-wider px-5 py-2.5 rounded-sm transition-colors"
              >
                <span>Shop Collection</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {items.map(({ product, quantity }) => {
                  const pInfo = formatChristmasPrice(product.price, settings.promo);
                  const unitNum = pInfo.discountedNum;
                  return (
                    <div
                      key={product.id}
                      className="bg-white border border-[#E8E2D7] rounded-md p-3 flex gap-3 shadow-2xs"
                    >
                      <Link
                        to={`/product/${product.slug}`}
                        onClick={handleClose}
                        className="w-20 h-20 rounded-sm overflow-hidden bg-[#F3EFE8] shrink-0"
                      >
                        <BrandedProductImage
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </Link>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={`/product/${product.slug}`}
                              onClick={handleClose}
                              className="font-serif text-sm font-semibold text-[#2F2D2A] hover:text-[#B4925A] line-clamp-1"
                            >
                              {product.name}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeFromCart(product.id)}
                              className="text-[#9A9185] hover:text-rose-600 p-0.5 cursor-pointer"
                              title="Remove item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-[11px] text-[#7D7469]">{product.category}</p>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <div className="inline-flex items-center border border-[#E2DAD0] rounded-sm bg-[#FAF8F4]">
                            <button
                              type="button"
                              onClick={() => updateQuantity(product.id, quantity - 1)}
                              className="p-1.5 text-[#5C554C] hover:text-[#2F2D2A] cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-semibold tabular-nums">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(product.id, quantity + 1)}
                              className="p-1.5 text-[#5C554C] hover:text-[#2F2D2A] cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="text-right">
                            <span className="text-sm font-semibold text-[#2F2D2A] tabular-nums block whitespace-nowrap">
                              {unitNum > 0
                                ? `$${(unitNum * quantity).toLocaleString('en-CA')} CAD`
                                : pInfo.discountedDisplay}
                            </span>
                            {pInfo.discountActive && pInfo.originalNum > 0 && (
                              <span className="text-[10px] text-[#8A8073] line-through tabular-nums">
                                ${(pInfo.originalNum * quantity).toLocaleString('en-CA')} CAD
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {showCheckoutForm && (
                <form
                  onSubmit={handleCheckoutSubmit}
                  className="bg-white border border-[#E6DFD3] rounded-md p-4 space-y-3 mt-4 shadow-2xs"
                >
                  <div className="flex items-center justify-between border-b border-[#EFEAE0] pb-2">
                    <h3 className="font-serif text-sm font-semibold text-[#2F2D2A]">
                      Book Order (Cash on Delivery)
                    </h3>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-sm">
                      <Banknote className="w-3 h-3" /> COD
                    </span>
                  </div>

                  {orderError && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-800 text-[11px] p-2.5 rounded-sm flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-600" />
                      <span>{orderError}</span>
                    </div>
                  )}

                  <div className="space-y-2">
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full Name *"
                      className="w-full bg-[#FAF8F4] border border-[#DDD5C9] rounded-sm px-3 py-2 text-xs focus:outline-hidden focus:border-[#B4925A]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="Phone Number *"
                        className="w-full bg-[#FAF8F4] border border-[#DDD5C9] rounded-sm px-3 py-2 text-xs focus:outline-hidden focus:border-[#B4925A]"
                      />
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="Email (Optional)"
                        className="w-full bg-[#FAF8F4] border border-[#DDD5C9] rounded-sm px-3 py-2 text-xs focus:outline-hidden focus:border-[#B4925A]"
                      />
                    </div>
                    <input
                      type="text"
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Street Address & Unit/Apt *"
                      className="w-full bg-[#FAF8F4] border border-[#DDD5C9] rounded-sm px-3 py-2 text-xs focus:outline-hidden focus:border-[#B4925A]"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City *"
                        className="w-full bg-[#FAF8F4] border border-[#DDD5C9] rounded-sm px-3 py-2 text-xs focus:outline-hidden focus:border-[#B4925A]"
                      />
                      <select
                        value={province}
                        onChange={(e) => setProvince(e.target.value)}
                        className="w-full bg-[#FAF8F4] border border-[#DDD5C9] rounded-sm px-2 py-2 text-xs focus:outline-hidden focus:border-[#B4925A]"
                      >
                        {CANADIAN_PROVINCES.map((prov) => (
                          <option key={prov} value={prov}>
                            {prov}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="Postal Code"
                        className="w-full bg-[#FAF8F4] border border-[#DDD5C9] rounded-sm px-3 py-2 text-xs uppercase focus:outline-hidden focus:border-[#B4925A]"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={deliveryNotes}
                      onChange={(e) => setDeliveryNotes(e.target.value)}
                      placeholder="Delivery notes, preferred day, buzzer code (optional)"
                      className="w-full bg-[#FAF8F4] border border-[#DDD5C9] rounded-sm px-3 py-2 text-xs focus:outline-hidden focus:border-[#B4925A]"
                    />
                  </div>

                  <div className="bg-[#FAF8F4] border border-[#EAE3D7] rounded-sm px-3 py-2 flex items-center gap-2 text-[11px] text-[#5C554C]">
                    <Truck className="w-4 h-4 text-[#B4925A] shrink-0" />
                    <span>
                      <strong className="text-[#2F2D2A]">Cash on Delivery:</strong> Free GTA delivery. Pay at your doorstep.
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#2F2D2A] hover:bg-[#1E1C1A] text-white py-2.5 rounded-sm text-xs font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-50"
                  >
                    {submitting ? 'Confirming Order...' : `Confirm Order · $${subtotal.toLocaleString('en-CA')} CAD (COD)`}
                  </button>
                </form>
              )}
            </>
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && !confirmedOrder && (
          <div className="p-6 bg-white border-t border-[#E6DFD3] space-y-3">
            {promoActive && christmasSavings > 0 && (
              <div className="space-y-1 text-xs border-b border-[#EFEAE0] pb-2">
                <div className="flex items-center justify-between text-[#7D7469]">
                  <span>Regular Price</span>
                  <span className="line-through tabular-nums">${originalSubtotal.toLocaleString()} CAD</span>
                </div>
                <div className="flex items-center justify-between text-[#9C7F52] font-semibold">
                  <span>{promoTitle} ({discountPercent}% Off All Products)</span>
                  <span className="tabular-nums">-${christmasSavings.toLocaleString()} CAD</span>
                </div>
              </div>
            )}
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6D655C]">Total Due (Cash on Delivery)</span>
              <span className="font-serif text-lg font-bold text-[#2F2D2A] tabular-nums">
                ${subtotal.toLocaleString()} CAD
              </span>
            </div>
            <p className="text-[11px] text-[#7D7469]">
              {promoActive && discountPercent > 0 ? `${discountPercent}% ${promoTitle} Applied • ` : ''}
              Free Delivery GTA • Book Exclusively on Website
            </p>

            <div className="space-y-2 pt-1">
              {!showCheckoutForm && (
                <button
                  type="button"
                  onClick={() => setShowCheckoutForm(true)}
                  className="w-full bg-[#B4925A] hover:bg-[#9D7D49] text-white py-3 rounded-sm text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Book Order · Cash on Delivery
                </button>
              )}

              {settings.header.enableWhatsApp !== false && (
                <a
                  href={supportWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#5C554C] hover:text-[#1D8C47] pt-1 transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#25D366]" />
                  <span>Need help before ordering? WhatsApp Customer Support</span>
                </a>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
