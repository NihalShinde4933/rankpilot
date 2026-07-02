'use client';
import api from '@/src/lib/api';
import { useAuth } from '@/src/context/Auth.context';
import React, { useState } from 'react';
import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import GithubIcon from '../../../public/git.svg';
import GoogleIcon from '../../../public/google.svg';
import KeyIcon from '../../../public/otp.svg';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

const Login = () => {
  const router = useRouter();
  const { refetch } = useAuth();

  const [loginMethod, setLoginMethod] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpRequested, setOtpRequested] = useState(false);
  const [loading, setLoading] = useState(false);

  const handlePasswordLogin = async () => {
    setLoading(true);
    try {
      await api.post('/auth/login', { email, password, isOtpUser: false });
      toast.success('Logged in successfully!');
      await refetch();
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async () => {
    setLoading(true);
    try {
      await api.post('/auth/login', { email, isOtpUser: true });
      toast.success('OTP sent to your email!');
      setOtpRequested(true);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setLoading(true);
    try {
      await api.post('/auth/login/verify-otp', { email, otp });
      toast.success('Logged in successfully!');
      await refetch();
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (loginMethod === 'email') {
      handlePasswordLogin();
    } else if (!otpRequested) {
      handleRequestOtp();
    } else {
      handleVerifyOtp();
    }
  };

  return (
    <div className="flex flex-col flex-1 items-center justify-center min-h-screen font-sans text-slate-300 px-4 select-none">

      <div className="w-full max-w-md border border-slate-900 p-8 shadow-2xl space-y-6">

        <div className="space-y-1">
          <h1 className="text-xl font-black tracking-tight text-white ">
            Sign In to rankpilot<span className="text-lime-400 font-sans">.ai</span>
          </h1>
          <p className="text-xs text-slate-500">
            Welcome back. Choose your preferred ingestion authentication.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 w-full">
          <Link
            href={`${process.env.NODE_ENV==='development'?process.env.NEXT_PUBLIC_API_URL_DEVELOPMENT:process.env.NEXT_PUBLIC_API_URL_PRODUCTION}/auth/github`}
            className="flex items-center justify-center gap-2 bg-[#0E1424] border border-slate-800 text-xs font-bold text-slate-200 py-2.5 px-3 hover:bg-slate-800 hover:text-white hover:border-slate-700 active:scale-[0.98] transition-all duration-150">
            <span className="text-sm"><Image src={GithubIcon} alt="GitHub" width={16} height={16} /></span>
            <span className="hidden sm:inline">GitHub</span>
          </Link>

          <Link
            href={`${process.env.NODE_ENV==='development'?process.env.NEXT_PUBLIC_API_URL_DEVELOPMENT:process.env.NEXT_PUBLIC_API_URL_PRODUCTION}/auth/google`}
            className="flex items-center justify-center gap-2 bg-[#0E1424] border border-slate-800 text-xs font-bold text-slate-200 py-2.5 px-3 hover:bg-slate-800 hover:text-white hover:border-slate-700 active:scale-[0.98] transition-all duration-150">
            <span className="text-sm text-red-400"><Image src={GoogleIcon} alt="Google" width={16} height={16} /></span>
            <span className="hidden sm:inline">Google</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              setLoginMethod(loginMethod === 'email' ? 'otp' : 'email');
              setOtpRequested(false);
              setOtp('');
            }}
            className={`flex items-center justify-center gap-2 border text-xs font-bold py-2.5 px-3 active:scale-[0.98] transition-all duration-150 ${loginMethod === 'otp'
                ? 'bg-lime-500/10 text-lime-400 border-lime-500/30'
                : 'bg-[#0E1424] border-slate-800 text-slate-200 hover:bg-slate-800 hover:text-white'
              }`}
          >
            <span className="text-sm"><Image src={KeyIcon} alt="OTP" width={16} height={16} /></span>
            <span>{loginMethod === 'email' ? 'Use OTP' : 'Use Pass'}</span>
          </button>
        </div>

        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-slate-900/80"></div>
          <span className="flex-shrink mx-4 text-[10px] text-slate-600 font-bold uppercase tracking-widest">or continue with</span>
          <div className="flex-grow border-t border-slate-900/80"></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold tracking-wide text-slate-400">Email</label>
            <input
              type="email"
              required
              disabled={otpRequested}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-black/40 border border-slate-800/80 p-3 text-sm text-white placeholder-slate-600 transition-all duration-150 outline-none focus:border-lime-400 focus:ring-1 focus:ring-lime-400/20 disabled:opacity-40"
              placeholder="name@company.com"
            />
          </div>

          {loginMethod === 'email' ? (
            <div className="space-y-1.5 animate-in fade-in duration-200">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold tracking-wide text-slate-400">Password</label>
                <Link href="/password-reset" className="text-xs font-semibold text-slate-500 hover:text-lime-400 transition-colors hover:underline">Forgot?</Link>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-black/40 border border-slate-800/80 p-3 text-sm text-white placeholder-slate-600 transition-all duration-150 outline-none focus:border-lime-400 focus:ring-1 focus:ring-lime-400/20"
                placeholder="••••••••"
              />
            </div>
          ) : otpRequested ? (
            <div className="space-y-1.5 animate-in fade-in zoom-in-95 duration-200">
              <label className="text-xs font-bold tracking-wide text-slate-400">Verification Code</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="w-full bg-black/40 border border-slate-800/80 p-3 text-center text-lg tracking-[0.5em] text-white placeholder-slate-700 font-mono transition-all duration-150 outline-none focus:border-lime-400 focus:ring-1 focus:ring-lime-400/20"
              />
            </div>
          ) : (
            <div className="p-3 bg-lime-500/5 border border-lime-500/10 text-center animate-in zoom-in-95 duration-150">
              <p className="text-[11px] text-lime-400/80 font-medium leading-relaxed">
                A secure 6-digit verification pin will be instantly dispatched to your email credentials inbox.
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full font-bold text-sm py-3 px-4 transition-all shadow-[0_0_25px_rgba(163,230,53,0.1)] active:scale-[0.99] mt-2 flex items-center justify-center gap-2 ${loading
                ? 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-lime-400 hover:bg-lime-500 text-black'
              }`}
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {loading
              ? 'Processing...'
              : loginMethod === 'email'
                ? 'Sign In to Workspace'
                : otpRequested
                  ? 'Verify & Sign In'
                  : 'Send One-Time Passcode'}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-slate-900/60 flex items-center justify-center gap-1.5 text-xs">
          <span className="text-slate-500">New to RankPilot?</span>
          <Link href="/register" className="font-bold text-white hover:text-lime-400 transition-colors hover:underline">Create an account</Link>
        </div>
      </div>

      <p className="mt-6 text-[10px] text-slate-600 max-w-xs text-center leading-relaxed font-medium">
        The GitHub linkage access authorization token layer is required to carry out file code modifications, not purely for registration routines.
      </p>
    </div>
  );
};

export default Login;