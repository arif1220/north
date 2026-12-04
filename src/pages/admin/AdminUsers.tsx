import React, { useState, useMemo } from 'react';
import { useCMS } from '../../context/CMSContext';
import { UserAccount } from '../../types';
import {
  Users,
  Search,
  Plus,
  Edit2,
  Trash2,
  Phone,
  Mail,
  MapPin,
  KeyRound,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Package
} from 'lucide-react';

const CANADIAN_PROVINCES = ['ON', 'QC', 'BC', 'AB', 'MB', 'SK', 'NS', 'NB', 'NL', 'PE', 'YT', 'NT', 'NU'];

export const AdminUsers: React.FC = () => {
  const { users, createUserAdmin, updateUserAdmin, deleteUserAdmin } = useCMS();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'customer' | 'admin'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Add / Edit modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('ON');
  const [role, setRole] = useState<'customer' | 'admin'>('customer');
  const [status, setStatus] = useState<'active' | 'suspended'>('active');
  const [notes, setNotes] = useState('');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q)
      );
    });
  }, [users, roleFilter, searchTerm]);

  const openAddModal = () => {
    setEditingUser(null);
    setName('');
    setUsername('');
    setEmail('');
    setPhone('');
    setAddress('');
    setCity('');
    setProvince('ON');
    setRole('customer');
    setStatus('active');
    setNotes('');
    setPassword('');
    setIsModalOpen(true);
  };

  const openEditModal = (u: UserAccount) => {
    setEditingUser(u);
    setName(u.name || '');
    setUsername(u.username || '');
    setEmail(u.email || '');
    setPhone(u.phone || '');
    setAddress(u.address || '');
    setCity(u.city || '');
    setProvince(u.province || 'ON');
    setRole(u.role);
    setStatus(u.status);
    setNotes(u.notes || '');
    setPassword('');
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSaving(true);
    try {
      if (editingUser) {
        if (password && password.length < 6) {
          setFeedback({ type: 'error', text: 'New password must be at least 6 characters.' });
          setSaving(false);
          return;
        }
        const res = await updateUserAdmin(editingUser.id, {
          name: name.trim(),
          username: username.trim(),
          email: email.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          province,
          role,
          status,
          notes: notes.trim(),
          password: password.trim() ? password : undefined
        });
        if (!res.success) {
          setFeedback({ type: 'error', text: res.error || 'Could not update user.' });
          setSaving(false);
          return;
        }
        setFeedback({ type: 'success', text: `Updated user account "${name.trim()}".` });
      } else {
        if (password.length < 6) {
          setFeedback({ type: 'error', text: 'Password must be at least 6 characters.' });
          setSaving(false);
          return;
        }
        const res = await createUserAdmin({
          name: name.trim(),
          username: username.trim() || undefined,
          email: email.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          province,
          role,
          status,
          notes: notes.trim(),
          password
        });
        if (!res.success) {
          setFeedback({ type: 'error', text: res.error || 'Could not create user.' });
          setSaving(false);
          return;
        }
        setFeedback({ type: 'success', text: `Created user account "${name.trim()}".` });
      }
      setIsModalOpen(false);
      setTimeout(() => setFeedback(null), 3500);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    const res = await deleteUserAdmin(id);
    setConfirmDeleteId(null);
    if (!res.success) {
      setFeedback({ type: 'error', text: res.error || 'Could not delete user.' });
    } else {
      setFeedback({ type: 'success', text: 'User deleted.' });
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="bg-white p-4 border border-[#EAE3D7] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-bold uppercase text-[#2F2D2A]">
            USERS &amp; CUSTOMER ACCOUNTS ({users.length})
          </h2>
          <p className="text-xs text-[#7A7165]">
            Full control over customer &amp; staff records: names, phone numbers, emails, addresses, roles, and password resets.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="bg-[#2F2D2A] hover:bg-[#B4925A] text-white font-bold px-4 py-2.5 text-xs tracking-wider uppercase flex items-center gap-2 rounded-lg shadow-2xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>ADD USER</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#9B9183] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search name, email, phone, username, city..."
            className="w-full bg-white border border-[#EAE3D7] rounded-lg pl-9 pr-3 py-2 text-xs text-[#2F2D2A] focus:outline-hidden focus:border-[#B4925A]"
          />
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          {(['all', 'customer', 'admin'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-lg font-bold uppercase cursor-pointer ${
                roleFilter === r ? 'bg-[#2F2D2A] text-white' : 'bg-[#F3EFE8] text-[#5C554C] hover:bg-[#EAE3D7]'
              }`}
            >
              {r === 'all' ? `All (${users.length})` : r === 'customer' ? 'Customers' : 'Admins'}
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

      {filteredUsers.length === 0 ? (
        <div className="bg-white p-12 text-center border border-[#EAE3D7] rounded-xl space-y-3">
          <Users className="w-10 h-10 text-[#C7BEB2] mx-auto" />
          <h3 className="font-serif text-lg font-bold text-[#5C554C]">No Matching Users</h3>
          <p className="text-xs text-[#7A7165]">
            Customer signups from the storefront or accounts you add manually will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredUsers.map((u) => (
            <div
              key={u.id}
              className="bg-white border border-[#EAE3D7] rounded-xl p-5 space-y-3 shadow-2xs flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2 border-b border-[#F3EFE8] pb-2.5">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-serif font-bold text-base text-[#2F2D2A]">{u.name}</h3>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm border ${
                          u.role === 'admin'
                            ? 'bg-[#2F2D2A] text-[#C5A46D] border-[#2F2D2A]'
                            : 'bg-[#F3EFE8] text-[#5C554C] border-[#E5DDD0]'
                        }`}
                      >
                        {u.role === 'admin' ? 'Admin' : 'Customer'}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm border ${
                          u.status === 'suspended'
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        }`}
                      >
                        {u.status}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-[#7A7165]">
                      @{u.username} · ID #{u.id}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#5C554C] bg-[#FAF8F4] px-2 py-1 rounded border border-[#EAE3D7]">
                    <Package className="w-3.5 h-3.5 text-[#B4925A]" />
                    <span className="tabular-nums">{u.orderCount ?? 0} Orders</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#5C554C]">
                  <div className="flex items-center gap-1.5 truncate">
                    <Phone className="w-3.5 h-3.5 text-[#B4925A] shrink-0" />
                    <span className="font-medium text-[#2F2D2A]">{u.phone || '—'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <Mail className="w-3.5 h-3.5 text-[#B4925A] shrink-0" />
                    <span className="truncate">{u.email || '—'}</span>
                  </div>
                  <div className="sm:col-span-2 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#B4925A] shrink-0" />
                    <span className="truncate">
                      {[u.address, u.city, u.province].filter(Boolean).join(', ') || 'No address saved'}
                    </span>
                  </div>
                  <div className="sm:col-span-2 flex items-center gap-1.5 text-[11px]">
                    <KeyRound className="w-3.5 h-3.5 text-[#B4925A] shrink-0" />
                    <span>
                      Password: <strong>{u.hasPassword ? 'Encrypted (scrypt hash)' : 'Unset'}</strong> · Click Edit to reset
                    </span>
                  </div>
                </div>

                {u.notes && (
                  <p className="text-[11px] bg-[#FAF8F4] border border-[#F3EFE8] rounded p-2 text-[#5C554C]">
                    {u.notes}
                  </p>
                )}
              </div>

              <div className="pt-2.5 border-t border-[#F3EFE8] flex items-center justify-between text-xs">
                <span className="text-[10px] font-mono text-[#9B9183]">
                  Joined {new Date(u.createdAt).toLocaleDateString()}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(u)}
                    className="inline-flex items-center gap-1 bg-[#F3EFE8] hover:bg-[#EAE3D7] text-[#2F2D2A] px-2.5 py-1.5 rounded-lg text-[11px] font-bold uppercase cursor-pointer"
                  >
                    <Edit2 className="w-3 h-3" /> Edit / Password
                  </button>

                  {confirmDeleteId === u.id ? (
                    <span className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDelete(u.id)}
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
                      onClick={() => setConfirmDeleteId(u.id)}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg border border-rose-200 cursor-pointer"
                      title="Delete User"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#2F2D2A]/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white max-w-xl w-full rounded-xl p-6 space-y-4 shadow-2xl border border-[#EAE3D7] max-h-[90vh] overflow-y-auto">
            <h3 className="font-serif text-lg font-bold uppercase text-[#2F2D2A] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#B4925A]" />
              <span>{editingUser ? `EDIT USER · ${editingUser.name}` : 'ADD NEW USER ACCOUNT'}</span>
            </h3>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Auto-generated from email if blank"
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A] font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Email *</label>
                  <input
                    type="email"
                    required={role === 'customer'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Phone Number *</label>
                  <input
                    type="tel"
                    required={role === 'customer'}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Street Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Province</label>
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Account Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as 'customer' | 'admin')}
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                  >
                    <option value="customer">Customer</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'active' | 'suspended')}
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                  >
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#5C554C] uppercase">
                  {editingUser ? 'Set / Reset Password (leave blank to keep current)' : 'Password (min 6 chars) *'}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={editingUser ? 'Enter new password to reset' : 'Create password'}
                  className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#5C554C] uppercase">Admin Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                />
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
                  {saving ? 'Saving...' : editingUser ? 'Save User Changes' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
