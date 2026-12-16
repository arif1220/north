import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCMS } from '../context/CMSContext';
import {
  User,
  LogOut,
  Package,
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  ShoppingBag,
  Clock
} from 'lucide-react';

const CANADIAN_PROVINCES = ['ON', 'QC', 'BC', 'AB', 'MB', 'SK', 'NS', 'NB', 'NL', 'PE', 'YT', 'NT', 'NU'];

export const AccountPage: React.FC = () => {
  const {
    currentCustomer,
    customerOrders,
    registerCustomerAccount,
    loginCustomer,
    updateCustomerAccount,
    logoutCustomer
  } = useCMS();

  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Registration state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regCity, setRegCity] = useState('');
  const [regProvince, setRegProvince] = useState('ON');

  // Profile editing state
  const [profName, setProfName] = useState('');
  const [profPhone, setProfPhone] = useState('');
  const [profAddress, setProfAddress] = useState('');
  const [profCity, setProfCity] = useState('');
  const [profProvince, setProfProvince] = useState('ON');
  const [newPassword, setNewPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (currentCustomer) {
      setProfName(currentCustomer.name || '');
      setProfPhone(currentCustomer.phone || '');
      setProfAddress(currentCustomer.address || '');
      setProfCity(currentCustomer.city || '');
      setProfProvince(currentCustomer.province || 'ON');
    }
  }, [currentCustomer]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);
    const res = await loginCustomer(identifier.trim(), password);
    setSubmitting(false);
    if (!res.success) {
      setErrorMsg(res.error || 'Invalid email, phone, or password.');
    } else {
      setPassword('');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (regPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    const res = await registerCustomerAccount({
      name: regName.trim(),
      email: regEmail.trim(),
      phone: regPhone.trim(),
      password: regPassword,
      address: regAddress.trim(),
      city: regCity.trim(),
      province: regProvince
    });
    setSubmitting(false);
    if (!res.success) {
      setErrorMsg(res.error || 'Could not create account.');
    } else {
      setRegPassword('');
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (newPassword && newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    const res = await updateCustomerAccount({
      name: profName.trim(),
      phone: profPhone.trim(),
      address: profAddress.trim(),
      city: profCity.trim(),
      province: profProvince,
      newPassword: newPassword || undefined
    });
    setSubmitting(false);
    if (res.success) {
      setNewPassword('');
      setSuccessMsg('Your account profile & delivery address have been updated.');
      setTimeout(() => setSuccessMsg(''), 3500);
    } else {
      setErrorMsg(res.error || 'Failed to update profile.');
    }
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'out_for_delivery':
        return 'bg-sky-50 text-sky-800 border-sky-200';
      case 'confirmed':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'cancelled':
        return 'bg-rose-50 text-rose-800 border-rose-200';
      default:
        return 'bg-[#F3EFE8] text-[#5C554C] border-[#E2D9CB]';
    }
  };

  if (!currentCustomer) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14 font-sans">
        <div className="bg-white border border-[#EAE3D7] rounded-xl shadow-xs overflow-hidden">
          <div className="bg-[#2F2D2A] text-[#FAF8F4] px-6 py-5 text-center space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C5A46D] block">
              North Haven Member Portal
            </span>
            <h1 className="font-serif text-2xl font-normal">Customer Account &amp; Orders</h1>
            <p className="text-xs text-[#C7BEB2]">
              Track your Cash on Delivery orders and save your GTA delivery address.
            </p>
          </div>

          <div className="grid grid-cols-2 border-b border-[#EAE3D7] bg-[#FAF8F4] text-xs font-semibold uppercase tracking-wider">
            <button
              type="button"
              onClick={() => {
                setAuthTab('login');
                setErrorMsg('');
              }}
              className={`py-3.5 cursor-pointer transition-colors ${
                authTab === 'login'
                  ? 'bg-white text-[#2F2D2A] border-b-2 border-[#B4925A]'
                  : 'text-[#7A7165] hover:text-[#2F2D2A]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('register');
                setErrorMsg('');
              }}
              className={`py-3.5 cursor-pointer transition-colors ${
                authTab === 'register'
                  ? 'bg-white text-[#2F2D2A] border-b-2 border-[#B4925A]'
                  : 'text-[#7A7165] hover:text-[#2F2D2A]'
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="p-6 space-y-4">
            {errorMsg && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3 rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {authTab === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Email, Phone, or Username *</label>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="you@example.com or phone number"
                    className="w-full bg-[#FAF8F4] border border-[#DDD5C9] rounded-lg px-3 py-2.5 text-sm text-[#2F2D2A] focus:outline-hidden focus:border-[#B4925A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Password *</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full bg-[#FAF8F4] border border-[#DDD5C9] rounded-lg px-3 py-2.5 text-sm text-[#2F2D2A] focus:outline-hidden focus:border-[#B4925A]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#B4925A] hover:bg-[#9D7D49] text-white font-semibold py-3 rounded-lg uppercase tracking-wider text-xs cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Signing In...' : 'Sign In to My Account'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Your Full Name"
                    className="w-full bg-[#FAF8F4] border border-[#DDD5C9] rounded-lg px-3 py-2 text-sm text-[#2F2D2A] focus:outline-hidden focus:border-[#B4925A]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-[#5C554C] uppercase">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-[#FAF8F4] border border-[#DDD5C9] rounded-lg px-3 py-2 text-sm text-[#2F2D2A] focus:outline-hidden focus:border-[#B4925A]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-[#5C554C] uppercase">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="416-555-0199"
                      className="w-full bg-[#FAF8F4] border border-[#DDD5C9] rounded-lg px-3 py-2 text-sm text-[#2F2D2A] focus:outline-hidden focus:border-[#B4925A]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Delivery Street Address</label>
                  <input
                    type="text"
                    value={regAddress}
                    onChange={(e) => setRegAddress(e.target.value)}
                    placeholder="Street & Unit Number"
                    className="w-full bg-[#FAF8F4] border border-[#DDD5C9] rounded-lg px-3 py-2 text-sm text-[#2F2D2A] focus:outline-hidden focus:border-[#B4925A]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-[#5C554C] uppercase">City</label>
                    <input
                      type="text"
                      value={regCity}
                      onChange={(e) => setRegCity(e.target.value)}
                      placeholder="North York"
                      className="w-full bg-[#FAF8F4] border border-[#DDD5C9] rounded-lg px-3 py-2 text-sm text-[#2F2D2A] focus:outline-hidden focus:border-[#B4925A]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-[#5C554C] uppercase">Province</label>
                    <select
                      value={regProvince}
                      onChange={(e) => setRegProvince(e.target.value)}
                      className="w-full bg-[#FAF8F4] border border-[#DDD5C9] rounded-lg px-3 py-2 text-sm text-[#2F2D2A] focus:outline-hidden focus:border-[#B4925A]"
                    >
                      {CANADIAN_PROVINCES.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Create Password (min. 6 chars) *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#FAF8F4] border border-[#DDD5C9] rounded-lg px-3 py-2 text-sm text-[#2F2D2A] focus:outline-hidden focus:border-[#B4925A]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#2F2D2A] hover:bg-[#B4925A] text-white font-semibold py-3 rounded-lg uppercase tracking-wider text-xs cursor-pointer disabled:opacity-50 mt-2"
                >
                  {submitting ? 'Creating Account...' : 'Create Customer Account'}
                </button>
              </form>
            )}

            <div className="pt-4 border-t border-[#EAE3D7] flex items-center justify-between text-[11px] text-[#7A7165]">
              <span>Store Staff / Management?</span>
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-1 font-semibold text-[#8F6F3D] hover:text-[#2F2D2A]"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Open Admin CMS Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans space-y-8">
      <div className="bg-white border border-[#EAE3D7] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[#2F2D2A] text-[#C5A46D] flex items-center justify-center shrink-0">
            <User className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B4925A] block">
              North Haven Customer Account
            </span>
            <h1 className="font-serif text-2xl font-normal text-[#2F2D2A]">
              Welcome, {currentCustomer.name}
            </h1>
            <p className="text-xs text-[#6D655C]">
              {currentCustomer.email} · {currentCustomer.phone || 'No phone saved'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/shop"
            className="bg-[#B4925A] hover:bg-[#9D7D49] text-white px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Browse Catalog
          </Link>
          <button
            type="button"
            onClick={logoutCustomer}
            className="border border-[#E5DDD0] hover:border-rose-300 hover:bg-rose-50 text-[#5C554C] hover:text-rose-700 px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Saved Delivery Profile */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleProfileSave}
            className="bg-white border border-[#EAE3D7] rounded-xl p-6 space-y-4 shadow-2xs"
          >
            <h2 className="font-serif text-lg font-semibold text-[#2F2D2A] border-b border-[#F3EFE8] pb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#B4925A]" /> Saved Profile &amp; Delivery Address
            </h2>

            {errorMsg && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3 rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3 rounded-lg flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-[#5C554C] uppercase">Full Name</label>
                <input
                  type="text"
                  required
                  value={profName}
                  onChange={(e) => setProfName(e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg px-3 py-2 text-[#2F2D2A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase flex items-center gap-1">
                    <Mail className="w-3 h-3 text-[#B4925A]" /> Email
                  </label>
                  <input
                    type="text"
                    disabled
                    value={currentCustomer.email}
                    className="w-full bg-[#F3EFE8] border border-[#EAE3D7] rounded-lg px-3 py-2 text-[#6D655C]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase flex items-center gap-1">
                    <Phone className="w-3 h-3 text-[#B4925A]" /> Phone
                  </label>
                  <input
                    type="tel"
                    required
                    value={profPhone}
                    onChange={(e) => setProfPhone(e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg px-3 py-2 text-[#2F2D2A]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#5C554C] uppercase">Delivery Address</label>
                <input
                  type="text"
                  value={profAddress}
                  onChange={(e) => setProfAddress(e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg px-3 py-2 text-[#2F2D2A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">City</label>
                  <input
                    type="text"
                    value={profCity}
                    onChange={(e) => setProfCity(e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg px-3 py-2 text-[#2F2D2A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Province</label>
                  <select
                    value={profProvince}
                    onChange={(e) => setProfProvince(e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg px-3 py-2 text-[#2F2D2A]"
                  >
                    {CANADIAN_PROVINCES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1 pt-2 border-t border-[#F3EFE8]">
                <label className="font-bold text-[#5C554C] uppercase flex items-center gap-1">
                  <KeyRound className="w-3 h-3 text-[#B4925A]" /> Set New Password (Optional)
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Leave blank to keep current password"
                  className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg px-3 py-2 text-[#2F2D2A]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#2F2D2A] hover:bg-[#B4925A] text-white font-semibold py-2.5 rounded-lg uppercase tracking-wider cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Saving...' : 'Save Account Details'}
              </button>
            </div>
          </form>
        </div>

        {/* Right: Cash on Delivery Orders */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-[#EAE3D7] rounded-xl p-6 shadow-2xs space-y-4">
            <h2 className="font-serif text-lg font-semibold text-[#2F2D2A] border-b border-[#F3EFE8] pb-3 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Package className="w-4 h-4 text-[#B4925A]" /> My Orders (Cash on Delivery)
              </span>
              <span className="text-xs font-mono text-[#7A7165] tabular-nums">
                {customerOrders.length} Total
              </span>
            </h2>

            {customerOrders.length === 0 ? (
              <div className="text-center py-10 space-y-3">
                <Package className="w-9 h-9 text-[#C7BFAF] mx-auto" />
                <p className="text-sm font-medium text-[#5C554C]">No website orders placed yet.</p>
                <p className="text-xs text-[#7A7165]">
                  Add sofas, bedroom sets, or mattresses to your cart and book with Cash on Delivery.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {customerOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE3D7] pb-2">
                      <div>
                        <span className="font-mono text-xs font-bold text-[#2F2D2A]">
                          {ord.orderNumber}
                        </span>
                        <span className="text-[11px] text-[#7A7165] ml-2 inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(ord.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-sm border ${statusBadge(
                          ord.status
                        )}`}
                      >
                        {ord.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      {ord.items.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between text-[#2F2D2A]">
                          <span>
                            {item.name} <span className="text-[#7A7165]">× {item.quantity}</span>
                          </span>
                          <span className="font-semibold tabular-nums whitespace-nowrap">
                            {item.unitPrice > 0
                              ? `$${(item.unitPrice * item.quantity).toLocaleString('en-CA')} CAD`
                              : item.price}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-[#EAE3D7] flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-[#6D655C]">
                        Ship to: {ord.deliveryAddress}, {ord.city}, {ord.province}
                      </span>
                      <span className="font-serif font-bold text-sm text-[#2F2D2A] tabular-nums">
                        COD Total: ${ord.total.toLocaleString()} CAD
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
