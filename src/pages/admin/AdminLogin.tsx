import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCMS } from '../../context/CMSContext';
import { BrandLogo } from '../../components/BrandLogo';
import { ShieldCheck, Lock, User, AlertCircle, KeyRound, CheckCircle2 } from 'lucide-react';

export const AdminLogin: React.FC = () => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [needsSetup, setNeedsSetup] = useState<boolean>(false);
  const [checkingSetup, setCheckingSetup] = useState<boolean>(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { loginAdmin, checkAdminSetupStatus, setupAdminPassword } = useCMS();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    checkAdminSetupStatus().then((requiresSetup) => {
      if (active) {
        setNeedsSetup(requiresSetup);
        setCheckingSetup(false);
      }
    });
    return () => {
      active = false;
    };
  }, [checkAdminSetupStatus]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (needsSetup) {
      if (password.length < 8) {
        setError('Please choose a strong admin password of at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match. Please confirm your new admin password.');
        return;
      }
      setSubmitting(true);
      try {
        const res = await setupAdminPassword(password, username.trim() || 'admin');
        if (res.success) {
          navigate('/admin');
        } else {
          setError(res.error || 'Could not configure admin password.');
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setSubmitting(true);
    try {
      const success = await loginAdmin(password, username.trim() || 'admin');
      if (success) {
        navigate('/admin');
      } else {
        setError('Invalid administrator credentials. Please verify your username and password.');
      }
    } catch {
      setError('Unable to verify credentials. Please check your server connection.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[78vh] flex items-center justify-center px-4 py-12 font-sans bg-[#FAF8F4]/85">
      <div className="bg-white p-8 sm:p-10 border border-[#EAE3D7] rounded-xl shadow-[0_16px_40px_rgba(47,45,42,0.08)] max-w-md w-full space-y-6">
        <div className="text-center space-y-2.5">
          <div className="flex justify-center">
            {needsSetup ? (
              <div className="w-12 h-12 bg-[#2F2D2A] text-[#C5A46D] rounded-full flex items-center justify-center shadow-sm">
                <KeyRound className="w-6 h-6" />
              </div>
            ) : (
              <BrandLogo compact align="center" />
            )}
          </div>
          <h1 className="font-serif text-xl font-bold uppercase text-[#2F2D2A] tracking-wider flex items-center justify-center gap-2">
            {!needsSetup && <ShieldCheck className="w-4 h-4 text-[#B4925A]" />}
            <span>{needsSetup ? 'SET ADMIN PASSWORD' : 'NORTH HAVEN CMS'}</span>
          </h1>
          <p className="text-xs text-[#7A7165]">
            {needsSetup
              ? 'First-Time Setup: Create your secure administrator password before opening the CMS.'
              : 'Administrator Access & Website Content Management'}
          </p>
        </div>

        {needsSetup && (
          <div className="bg-[#F3EFE8] border border-[#E5DDD0] text-[#5C554C] text-xs p-3.5 rounded-lg flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#B4925A] shrink-0 mt-0.5" />
            <span>
              No administrator credentials have been claimed yet. Set your password once here — it is salted and hashed on the server.
            </span>
          </div>
        )}

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3 rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="space-y-1.5">
            <label className="font-bold text-[#5C554C] uppercase tracking-wide block">
              Admin Username or Email
            </label>
            <div className="relative">
              <input
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full bg-[#FAF8F4] border border-[#E5DDD0] rounded-lg p-3 pr-10 text-[#2F2D2A] text-sm focus:outline-hidden focus:border-[#B4925A] focus:ring-2 focus:ring-[#B4925A]/20"
              />
              <User className="w-4 h-4 text-[#9B9183] absolute right-3 top-3.5" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-bold text-[#5C554C] uppercase tracking-wide block">
              {needsSetup ? 'Create Admin Password (Min 8 chars)' : 'Admin Password'}
            </label>
            <div className="relative">
              <input
                type="password"
                required
                minLength={needsSetup ? 8 : undefined}
                autoComplete={needsSetup ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={needsSetup ? 'Enter strong password...' : 'Enter password...'}
                className="w-full bg-[#FAF8F4] border border-[#E5DDD0] rounded-lg p-3 pr-10 text-[#2F2D2A] text-sm focus:outline-hidden focus:border-[#B4925A] focus:ring-2 focus:ring-[#B4925A]/20"
              />
              <Lock className="w-4 h-4 text-[#9B9183] absolute right-3 top-3.5" />
            </div>
          </div>

          {needsSetup && (
            <div className="space-y-1.5">
              <label className="font-bold text-[#5C554C] uppercase tracking-wide block">
                Confirm Admin Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password..."
                  className="w-full bg-[#FAF8F4] border border-[#E5DDD0] rounded-lg p-3 pr-10 text-[#2F2D2A] text-sm focus:outline-hidden focus:border-[#B4925A] focus:ring-2 focus:ring-[#B4925A]/20"
                />
                <Lock className="w-4 h-4 text-[#9B9183] absolute right-3 top-3.5" />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || checkingSetup}
            className="w-full bg-[#B4925A] hover:bg-[#9E7F4B] text-white font-bold py-3.5 text-xs tracking-widest uppercase transition-all rounded-lg shadow-xs disabled:opacity-50 cursor-pointer"
          >
            {checkingSetup
              ? 'CHECKING SERVER...'
              : submitting
                ? (needsSetup ? 'SAVING PASSWORD...' : 'AUTHENTICATING...')
                : (needsSetup ? 'SET PASSWORD & ENTER CMS' : 'LOG IN TO ADMIN PANEL')}
          </button>
        </form>
      </div>
    </div>
  );
};
