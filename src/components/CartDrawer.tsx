import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart, parsePriceNumber } from '../context/CartContext';
import { useCMS } from '../context/CMSContext';
import { X, Plus, Minus, Trash2, ShoppingBag, MessageSquare, CheckCircle2, ArrowRight } from 'lucide-react';

export const CartDrawer: React.FC = () => {
  const { items, isCartOpen, setIsCartOpen, updateQuantity, removeFromCart, clearCart, subtotal, totalCount } = useCart();
  const { settings, submitInquiry } = useCMS();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [orderSubmitted, setOrderSubmitted] = useState(false);

  if (!isCartOpen) return null;

  const summaryLines = items
    .map(i => `• ${i.product.name} (${i.product.sku}) x${i.quantity} — ${i.product.price || 'Custom Quote'}`)
    .join('\n');

  const whatsappUrl = `https://wa.me/${settings.whatsAppNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    `Hello North Haven, I would like to reserve or order the following items:\n\n${summaryLines}\n\nEstimated Subtotal: $${subtotal.toLocaleString()} CAD`
  )}`;

  const handleReserveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) return;
    setSubmitting(true);
    const ok = await submitInquiry({
      name: customerName.trim(),
      phone: customerPhone.trim(),
      email: customerEmail.trim(),
      productInterest: items.map(i => `${i.product.name} (x${i.quantity})`).join(', '),
      message: `Cart Reservation Request (${totalCount} items, Subtotal: $${subtotal.toLocaleString()}):\n${summaryLines}`
    });
    setSubmitting(false);
    if (ok) {
      setOrderSubmitted(true);
      clearCart();
      setCustomerName('');
      setCustomerPhone('');
      setCustomerEmail('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end font-sans">
      <div
        className="fixed inset-0 bg-[#2F2D2A]/55 backdrop-blur-[2px]"
        onClick={() => {
          setIsCartOpen(false);
          setOrderSubmitted(false);
          setShowCheckoutForm(false);
        }}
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
            onClick={() => {
              setIsCartOpen(false);
              setOrderSubmitted(false);
            }}
            className="p-1.5 text-[#6D655C] hover:text-[#2F2D2A] rounded-md cursor-pointer"
            aria-label="Close Cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {orderSubmitted ? (
            <div className="bg-white border border-[#E6DFD3] rounded-md p-6 text-center space-y-4 mt-8">
              <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
              <h3 className="font-serif text-xl font-semibold text-[#2F2D2A]">
                Order Request Received
              </h3>
              <p className="text-xs text-[#6D655C] leading-relaxed">
                Thank you. Our North York showroom team will reach out shortly to confirm white-glove delivery Canada wide and final arrangements.
              </p>
              <button
                type="button"
                onClick={() => {
                  setOrderSubmitted(false);
                  setShowCheckoutForm(false);
                  setIsCartOpen(false);
                }}
                className="w-full bg-[#B4925A] hover:bg-[#9D7D49] text-white font-semibold py-2.5 px-4 rounded-sm text-xs uppercase tracking-wider cursor-pointer"
              >
                Continue Browsing
              </button>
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
                onClick={() => setIsCartOpen(false)}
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
                  const unitNum = parsePriceNumber(product.price);
                  return (
                    <div
                      key={product.id}
                      className="bg-white border border-[#E8E2D7] rounded-md p-3 flex gap-3 shadow-2xs"
                    >
                      <Link
                        to={`/product/${product.slug}`}
                        onClick={() => setIsCartOpen(false)}
                        className="w-20 h-20 rounded-sm overflow-hidden bg-[#F3EFE8] shrink-0"
                      >
                        <img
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
                              onClick={() => setIsCartOpen(false)}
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

                          <span className="text-sm font-semibold text-[#2F2D2A] tabular-nums">
                            {unitNum > 0
                              ? `$${(unitNum * quantity).toLocaleString()}`
                              : product.price || 'Quote'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {showCheckoutForm && (
                <form
                  onSubmit={handleReserveSubmit}
                  className="bg-white border border-[#E6DFD3] rounded-md p-4 space-y-3 mt-4"
                >
                  <h3 className="font-serif text-sm font-semibold text-[#2F2D2A]">
                    Complete Order Inquiry
                  </h3>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full Name *"
                    className="w-full bg-[#FAF8F4] border border-[#DDD5C9] rounded-sm px-3 py-2 text-xs focus:outline-hidden focus:border-[#B4925A]"
                  />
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
                    placeholder="Email Address (Optional)"
                    className="w-full bg-[#FAF8F4] border border-[#DDD5C9] rounded-sm px-3 py-2 text-xs focus:outline-hidden focus:border-[#B4925A]"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#2F2D2A] hover:bg-[#1E1C1A] text-white py-2.5 rounded-sm text-xs font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-50"
                  >
                    {submitting ? 'Submitting...' : 'Submit Reservation'}
                  </button>
                </form>
              )}
            </>
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && !orderSubmitted && (
          <div className="p-6 bg-white border-t border-[#E6DFD3] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6D655C]">Estimated Subtotal</span>
              <span className="font-serif text-lg font-bold text-[#2F2D2A] tabular-nums">
                ${subtotal.toLocaleString()}
              </span>
            </div>
            <p className="text-[11px] text-[#7D7469]">
              Free Delivery Canada Wide • 120-Night Sleep Trial • 15-Year Warranty
            </p>

            <div className="space-y-2 pt-1">
              {!showCheckoutForm && (
                <button
                  type="button"
                  onClick={() => setShowCheckoutForm(true)}
                  className="w-full bg-[#B4925A] hover:bg-[#9D7D49] text-white py-3 rounded-sm text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Request Order &amp; White-Glove Delivery
                </button>
              )}

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 border border-[#D8CFC2] hover:border-[#25D366] hover:text-[#1D8C47] text-[#2F2D2A] py-2.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-[#25D366]" />
                <span>Order via WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
