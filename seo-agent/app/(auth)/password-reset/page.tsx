'use client';
import Link from 'next/link';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/src/lib/api';

const ResetPassword = () => {
  const router = useRouter();

  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleRequestReset = async () => {
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      toast.success('If that email exists, a reset code has been sent.');
      setOtpSent(true);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setLoading(true);
    try { 
      await api.post('/auth/reset-password', { email, otp, newPassword });
      toast.success('Password updated successfully! Please sign in.');
      router.push('/login');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Invalid or expired reset code.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (!otpSent) {
      handleRequestReset();
    } else {
      handleResetPassword();
    }
  };

  return (
    <div className="flex flex-col flex-1 items-center justify-center min-h-screen bg-[#05070C] font-sans text-slate-300 px-4 select-none">

      <div className="w-full max-w-md border border-slate-900 p-8 shadow-2xl space-y-6">

        <div className="space-y-1.5">
          <h1 className="text-xl font-black tracking-tight text-white">
            Reset Password
          </h1>
          <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
            {otpSent
              ? "Provide the verification passcode alongside your target password parameters."
              : "Enter your registered credentials address below to request a password validation token."
            }
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div className="space-y-1.5">
            <label htmlFor="email" className="text-xs font-bold tracking-wide text-slate-400">
              Email
            </label>
            <input
              type="email"
              id="email"
              required
              disabled={otpSent}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="w-full bg-black/40 border border-slate-800/80 p-3 text-sm text-white placeholder-slate-600 transition-all duration-150 outline-none focus:border-lime-400 focus:ring-1 focus:ring-lime-400/20 disabled:opacity-40 disabled:cursor-not-allowed"
            />
          </div>

          {otpSent ? (
            <div className="space-y-4 animate-in fade-in zoom-in-95 duration-200">

              <div className="space-y-1.5">
                <label htmlFor="otp" className="text-xs font-bold tracking-wide text-slate-400">
                  One-Time Passcode
                </label>
                <input
                  type="text"
                  id="otp"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="w-full bg-black/40 border border-slate-800/80 p-3 text-sm  text-white tracking-widest font-mono placeholder-slate-700 transition-all duration-150 outline-none focus:border-lime-400 focus:ring-1 focus:ring-lime-400/20"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="new-password" className="text-xs font-bold tracking-wide text-slate-400">
                  New Password
                </label>
                <input
                  type="password"
                  id="new-password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-black/40 border border-slate-800/80 p-3 text-sm text-white placeholder-slate-600 transition-all duration-150 outline-none focus:border-lime-400 focus:ring-1 focus:ring-lime-400/20"
                />
              </div>

            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className={`w-full font-bold text-sm py-3 px-4 transition-all shadow-[0_0_25px_rgba(163,230,53,0.1)] active:scale-[0.99] mt-2 flex items-center justify-center gap-2 ${
              loading
                ? 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-lime-400 hover:bg-lime-500 text-black'
            }`}
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {loading
              ? 'Processing...'
              : otpSent
                ? 'Update Account Password'
                : 'Send One-Time Passcode'}
          </button>

        </form>

        <div className="text-center pt-2 border-t border-slate-900/60 flex items-center justify-center gap-1.5 text-xs">
          <span className="text-slate-500">Remembered credentials?</span>
          <Link href="/login" className="font-bold text-white hover:text-lime-400 transition-colors">
            Back to Sign In
          </Link>
        </div>

      </div>
    </div>
  );
};

export default ResetPassword;