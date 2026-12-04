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
      <div className="flex items-center gap-3 border-b border-stone-200 pb-4">
        <div className="p-2.5 bg-[#1a1d20] text-[#c5a880] rounded-sm">
          <Shield className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold uppercase text-stone-900">
            ADMIN PASSWORD &amp; SECURITY
          </h2>
          <p className="text-xs text-stone-500">
            Rotate your administrator login password. Credentials are stored using server-side salted cryptographic hashing and are never committed to GitHub.
          </p>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`text-xs p-3.5 rounded-xs border flex items-center gap-2 ${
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
          <label className="font-bold text-stone-700 uppercase">Current Admin Password</label>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full bg-stone-50 border border-stone-200 rounded-xs p-3 text-stone-900 text-sm focus:outline-hidden focus:border-[#c5a880]"
          />
        </div>

        <div className="space-y-1">
          <label className="font-bold text-stone-700 uppercase">New Password (Minimum 8 Characters)</label>
          <input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full bg-stone-50 border border-stone-200 rounded-xs p-3 text-stone-900 text-sm focus:outline-hidden focus:border-[#c5a880]"
          />
        </div>

        <div className="space-y-1">
          <label className="font-bold text-stone-700 uppercase">Confirm New Password</label>
          <input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full bg-stone-50 border border-stone-200 rounded-xs p-3 text-stone-900 text-sm focus:outline-hidden focus:border-[#c5a880]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#1a1d20] hover:bg-[#c5a880] hover:text-stone-950 text-white font-bold px-6 py-3 text-xs tracking-widest uppercase rounded-xs transition-all cursor-pointer disabled:opacity-50"
        >
          <KeyRound className="w-4 h-4 text-[#c5a880]" />
          <span>{saving ? 'UPDATING PASSWORD...' : 'UPDATE ADMIN PASSWORD'}</span>
        </button>
      </form>
    </div>
  );
};
