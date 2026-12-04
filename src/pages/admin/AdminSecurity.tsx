import React, { useState } from 'react';
import { useCMS } from '../../context/CMSContext';
import { KeyRound, CheckCircle2, AlertCircle, Shield } from 'lucide-react';

export const AdminSecurity: React.FC = () => {
  const { changeAdminPassword } = useCMS();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    if (newPassword.length < 8) {
      setStatusMsg({ type: 'err', text: 'New password must be at least 8 characters long.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setStatusMsg({ type: 'err', text: 'New password confirmation does not match.' });
      return;
    }

    setSaving(true);
    try {
      const res = await changeAdminPassword(currentPassword, newPassword);
      if (res.success) {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setStatusMsg({ type: 'ok', text: 'Admin password updated securely on the server.' });
      } else {
        setStatusMsg({ type: 'err', text: res.error || 'Failed to update password.' });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl space-y-6 font-sans">
      <div className="flex items-center gap-3 border-b border-[#EAE3D7] pb-4">
        <div className="p-2.5 bg-[#2F2D2A] text-[#B4925A] rounded-xl">
          <Shield className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold uppercase text-[#2F2D2A]">
            ADMIN PASSWORD &amp; SECURITY
          </h2>
          <p className="text-xs text-[#7A7165]">
            Rotate your administrator login password. Credentials are stored using server-side salted cryptographic hashing and are never committed to GitHub.
          </p>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`text-xs p-3.5 rounded-lg border flex items-center gap-2 ${
            statusMsg.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {statusMsg.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="space-y-1">
          <label className="font-bold text-[#5C554C] uppercase">Current Admin Password</label>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-3 text-[#2F2D2A] text-sm focus:outline-hidden focus:border-[#B4925A]"
          />
        </div>

        <div className="space-y-1">
          <label className="font-bold text-[#5C554C] uppercase">New Password (Minimum 8 Characters)</label>
          <input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-3 text-[#2F2D2A] text-sm focus:outline-hidden focus:border-[#B4925A]"
          />
        </div>

        <div className="space-y-1">
          <label className="font-bold text-[#5C554C] uppercase">Confirm New Password</label>
          <input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-3 text-[#2F2D2A] text-sm focus:outline-hidden focus:border-[#B4925A]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#2F2D2A] hover:bg-[#B4925A] hover:text-white text-white font-bold px-6 py-3 text-xs tracking-widest uppercase rounded-lg transition-all cursor-pointer disabled:opacity-50"
        >
          <KeyRound className="w-4 h-4 text-[#B4925A]" />
          <span>{saving ? 'UPDATING PASSWORD...' : 'UPDATE ADMIN PASSWORD'}</span>
        </button>
      </form>
    </div>
  );
};
