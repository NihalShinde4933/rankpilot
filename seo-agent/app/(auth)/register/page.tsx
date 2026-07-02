'use client';
import api from '@/src/lib/api';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import GithubIcon from '../../../public/git.svg';
import GoogleIcon from '../../../public/google.svg';
import KeyIcon from '../../../public/otp.svg';

const Register = () => {
  const [registerMethod, setRegisterMethod] = useState<'email' | 'otp'>('email');
  const [accountType, setAccountType] = useState<'individual' | 'organization' | 'agency'>('individual');
  const [loading, setLoading] = useState(false);

  // Form fields
  const [fullName, setFullName] = useState('');
  const [orgName, setOrgName] = useState('');
  const [orgSize, setOrgSize] = useState('1-10');
  const [agencyName, setAgencyName] = useState('');
  const [estimatedClients, setEstimatedClients] = useState('1-5');
  const [whitelabelDomain, setWhitelabelDomain] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const getTransformClass = () => {
    if (accountType === 'individual') return 'translate-x-0';
    if (accountType === 'organization') return 'translate-x-full';
    return 'translate-x-[200%]';
  };

  const router = useRouter();

  const handleSubmit = async () => {
    if (loading) return;
    setLoading(true);

    const isOtpUser = registerMethod === 'otp';

    const payload = {
      orgType: accountType,
      fullName,
      orgName,
      orgSize,
      agencyName,
      estimatedClients,
      whitelabelDomain,
      isOtpUser,
      email,
      passwordHash: password,
    };
    console.log(api);

    try {
      const res = await api.post('/auth/register', payload);
      console.log(res);
      toast.success(
        isOtpUser
          ? 'OTP sent successfully! Check your inbox.'
          : 'Verification link sent successfully! Check your inbox.'
      );

      router.push(`/verify-email?email=${encodeURIComponent(email)}&method=${registerMethod}`);
    } catch (err: any) {
      const message =
        err?.response?.data?.message || 'Something went wrong. Please try again.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 items-center justify-center min-h-screen font-sans text-slate-300 px-4 select-none py-12">

      {/* Container Card */}
      <div className="w-full max-w-md border border-slate-900 p-8 shadow-2xl space-y-6">

        {/* Header Block */}
        <div className="space-y-1">
          <h1 className="text-xl font-black tracking-tight text-white">
            Create an account
          </h1>
          <p className="text-xs text-slate-500">
            Join{' '}
            <span className="text-slate-300 font-semibold bg-black/30 px-1.5 py-0.5 border border-slate-900 mt-1">
              RankPilot<span className="text-lime-400 font-sans">.ai</span>
            </span>{' '}
            and elevate your SEO strategy with AI-driven insights and automation.
          </p>
        </div>

        {/* OAuth Grid Row */}
        <div className="grid grid-cols-3 gap-2 w-full">
          <Link
            href={`${process.env.NODE_ENV === 'development' ? process.env.NEXT_PUBLIC_API_URL_DEVELOPMENT : process.env.NEXT_PUBLIC_API_URL_PRODUCTION}/auth/github`}
            className="flex items-center justify-center gap-2 bg-[#0E1424] border border-slate-800 text-xs font-bold text-slate-200 py-2.5 px-3 hover:bg-slate-800 hover:text-white hover:border-slate-700 active:scale-[0.98] transition-all duration-150">
            <span className="text-sm"><Image src={GithubIcon} alt="GitHub" width={16} height={16} /></span>
            <span className="hidden sm:inline">GitHub</span>
          </Link>

          <Link
            href={`${process.env.NODE_ENV === 'development' ? process.env.NEXT_PUBLIC_API_URL_DEVELOPMENT : process.env.NEXT_PUBLIC_API_URL_PRODUCTION}/auth/google`}
            className="flex items-center justify-center gap-2 bg-[#0E1424] border border-slate-800 text-xs font-bold text-slate-200 py-2.5 px-3 hover:bg-slate-800 hover:text-white hover:border-slate-700 active:scale-[0.98] transition-all duration-150">
            <span className="text-sm text-red-400"><Image src={GoogleIcon} alt="Google" width={16} height={16} /></span>
            <span className="hidden sm:inline">Google</span>
          </Link>

          <button
            type="button"
            onClick={() => setRegisterMethod(registerMethod === 'email' ? 'otp' : 'email')}
            className={`flex items-center justify-center gap-2 border text-xs font-bold py-2.5 px-3 active:scale-[0.98] transition-all duration-150 ${registerMethod === 'otp'
                ? 'bg-lime-500/10 text-lime-400 border-lime-500/30'
                : 'bg-[#0E1424] border-slate-800 text-slate-200 hover:bg-slate-800 hover:text-white'
              }`}
          >
            <span className="text-sm"><Image src={KeyIcon} alt="OTP" width={16} height={16} /></span>
            <span>{registerMethod === 'email' ? 'Use OTP' : 'Use Pass'}</span>
          </button>
        </div>

        {/* Separator Line */}
        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-slate-900/80"></div>
          <span className="flex-shrink mx-4 text-[10px] text-slate-600 font-bold uppercase tracking-widest">or register with</span>
          <div className="flex-grow border-t border-slate-900/80"></div>
        </div>

        {/* PREMIUM SLIDING TRACK: Account Type Selector */}
        <div className="space-y-2">
          <label className="text-xs font-bold tracking-wide text-slate-400">Account Type</label>
          <div className="relative grid grid-cols-3 bg-black/40 p-1 border border-slate-900 overflow-hidden">

            <div
              className={`absolute top-1 bottom-1 left-1 w-[33.33%] bg-[#0E1424] border border-slate-800/60 transition-transform duration-300 ease-out shadow-sm ${getTransformClass()}`}
            />

            {(['individual', 'organization', 'agency'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setAccountType(type)}
                className={`relative z-10 py-1.5 text-center text-xs font-bold capitalize transition-colors duration-200 ${accountType === type ? 'text-lime-400' : 'text-slate-500 hover:text-slate-300'
                  }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Core Input Credentials Fields */}
        <form onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }} className="space-y-4">

          <div className="overflow-hidden">
            {accountType === 'individual' && (
              <div className="space-y-1.5 animate-in fade-in slide-in-from-left-4 duration-200">
                <label className="text-xs font-bold tracking-wide text-slate-400">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-black/40 border border-slate-800/80 p-3 text-sm text-white placeholder-slate-600 transition-all duration-150 outline-none focus:border-lime-400 focus:ring-1 focus:ring-lime-400/20"
                  placeholder="Nihal Shinde"
                />
              </div>
            )}

            {accountType === 'organization' && (
              <div className="grid grid-cols-2 gap-3 animate-in fade-in slide-in-from-right-4 duration-200">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold tracking-wide text-slate-400">Company Name</label>
                  <input
                    type="text"
                    required
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    className="w-full bg-black/40 border border-slate-800/80 p-3 text-sm text-white placeholder-slate-600 transition-all duration-150 outline-none focus:border-lime-400 focus:ring-1 focus:ring-lime-400/20"
                    placeholder="Seopilot Inc."
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold tracking-wide text-slate-400">Company Size</label>
                  <select
                    value={orgSize}
                    onChange={(e) => setOrgSize(e.target.value)}
                    className="w-full bg-black/40 border border-slate-800/80 p-3 bg-[#05070C] text-sm text-slate-400 transition-all duration-150 outline-none focus:border-lime-400 focus:ring-1 focus:ring-lime-400/20 appearance-none"
                  >
                    <option value="1-10">1-10 employees</option>
                    <option value="11-50">11-50 employees</option>
                    <option value="51-200">51-200 employees</option>
                    <option value="201+">201+ employees</option>
                  </select>
                </div>
              </div>
            )}

            {accountType === 'agency' && (
              <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold tracking-wide text-slate-400">Agency Name</label>
                    <input
                      type="text"
                      required
                      value={agencyName}
                      onChange={(e) => setAgencyName(e.target.value)}
                      className="w-full bg-black/40 border border-slate-800/80 p-3 text-sm text-white placeholder-slate-600 transition-all duration-150 outline-none focus:border-lime-400 focus:ring-1 focus:ring-lime-400/20"
                      placeholder="Rank Scaling Agency"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold tracking-wide text-slate-400">Estimated Clients</label>
                    <select
                      value={estimatedClients}
                      onChange={(e) => setEstimatedClients(e.target.value)}
                      className="w-full bg-black/40 border border-slate-800/80 p-3 text-sm text-slate-400 transition-all duration-150 outline-none focus:border-lime-400 focus:ring-1 focus:ring-lime-400/20 appearance-none"
                    >
                      <option value="1-5">1-5 Active Clients</option>
                      <option value="6-20">6-20 Active Clients</option>
                      <option value="21-50">21-50 Active Clients</option>
                      <option value="51+">51+ Active Clients</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold tracking-wide text-slate-400">Whitelabel Domain (Optional)</label>
                  <input
                    type="text"
                    value={whitelabelDomain}
                    onChange={(e) => setWhitelabelDomain(e.target.value)}
                    className="w-full bg-black/40 border border-slate-800/80 p-3 text-sm text-white placeholder-slate-600 transition-all duration-150 outline-none focus:border-lime-400 focus:ring-1 focus:ring-lime-400/20"
                    placeholder="seo.youragency.com"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Core Master Credentials Row */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold tracking-wide text-slate-400 ">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-black/40 border border-slate-800/80 p-3 text-sm text-white placeholder-slate-600 transition-all duration-150 outline-none focus:border-lime-400 focus:ring-1 focus:ring-lime-400/20"
              placeholder="name@company.com"
            />
          </div>

          {registerMethod === 'email' ? (
            <div className="space-y-1.5 animate-in fade-in duration-200">
              <label className="text-xs font-bold tracking-wide text-slate-400">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-black/40 border border-slate-800/80 p-3 text-sm text-white placeholder-slate-600 transition-all duration-150 outline-none focus:border-lime-400 focus:ring-1 focus:ring-lime-400/20"
                placeholder="••••••••"
              />
            </div>
          ) : (
            <div className="p-3 bg-lime-500/5 border border-lime-500/10 text-center animate-in zoom-in-95 duration-150">
              <p className="text-[11px] text-lime-400/80 font-medium leading-relaxed">
                A secure 6-digit verification pin will be instantly dispatched to your email credentials inbox.
              </p>
            </div>
          )}

          {/* Primary Submit CTA Button */}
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
              : registerMethod === 'email'
                ? 'Create Your Account'
                : 'Request Access Token'}
          </button>
        </form>

        {/* Footer Redirection Options */}
        <div className="text-center pt-2 border-t border-slate-900/60 flex items-center justify-center gap-1.5 text-xs">
          <span className="text-slate-500">Already have an account?</span>
          <Link href="/login" className="font-bold text-white hover:text-lime-400 transition-colors hover:underline">
            Sign in
          </Link>
        </div>
      </div>

      <p className="mt-6 text-[10px] text-slate-600 max-w-xs text-center leading-relaxed font-medium">
        The GitHub linkage access authorization token layer is required to carry out file code modifications, not purely for registration routines.
      </p>
    </div>
  );
};

export default Register;