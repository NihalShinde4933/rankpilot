'use client';
import React, { Suspense, useEffect, useState } from 'react';
import { KeyRound, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import api from '@/src/lib/api';

const VerifyEmailInner = () => {
    const router = useRouter();
    const searchParams = useSearchParams();

    const email = searchParams.get('email') || '';
    const method = (searchParams.get('method') as 'email' | 'otp') || 'email';
    const token = searchParams.get('token');

    const [cooldown, setCooldown] = useState(false);
    const [otp, setOtp] = useState('');
    const [verifying, setVerifying] = useState(false);
    const [resending, setResending] = useState(false);

    // If a token shows up in the URL, this page's job is done — hand off to /verify-result
    useEffect(() => {
        if (token) {
            router.replace(`/verify-result?token=${encodeURIComponent(token)}`);
        }
    }, [token, router]);

    const handleResend = async () => {
        if (cooldown || resending) return;
        setResending(true);
        try {
            // TODO: hook this up to a dedicated /resend endpoint once available
            toast.success(method === 'otp' ? 'OTP resent successfully!' : 'Verification link resent successfully!');
            setCooldown(true);
            setTimeout(() => setCooldown(false), 30000);
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Failed to resend. Try again.');
        } finally {
            setResending(false);
        }
    };

    const handleVerifyOtp = async () => {
        if (verifying || otp.length !== 6) return;
        setVerifying(true);
        try {
            await api.post('/auth/verify-email', {
                isToken: false,
                otp,
            });

            toast.success('OTP verified successfully!');
            router.push('/dashboard');
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Invalid or expired OTP.');
        } finally {
            setVerifying(false);
        }
    };

    // Briefly show a redirecting state instead of flashing the OTP/resend UI
    if (token) {
        return (
            <div className="flex flex-col flex-1 items-center justify-center min-h-screen font-sans text-slate-300 px-4 select-none">
                <Loader2 size={24} className="animate-spin text-lime-400" />
            </div>
        );
    }

    if (method === 'otp') {
        return (
            <div className="flex flex-col flex-1 items-center justify-center min-h-screen font-sans text-slate-300 px-4 select-none">
                <div className="w-full max-w-md border border-slate-900 p-8 shadow-2xl space-y-6">
                    <div className="flex items-center text-lime-400 shadow-[0_0_20px_rgba(163,230,53,0.05)] gap-2">
                        <KeyRound size={22} className="animate-pulse" />
                        <h1 className="text-xl font-black tracking-tight text-white">Almost There!</h1>
                    </div>

                    <div className="space-y-1.5">
                        <p className="text-xs text-slate-500 leading-relaxed">
                            A 6-digit verification pin has been securely dispatched to{' '}
                            <span className="text-slate-300 font-semibold bg-black/30 px-1.5 py-0.5 border border-slate-900 mt-1">
                                {email || 'your inbox'}
                            </span>
                        </p>
                        <p className="text-xs text-slate-400 mx-auto leading-relaxed pt-2">
                            Enter the pin below to activate your workspace privileges.
                        </p>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-bold tracking-wide text-slate-400">Verification Code</label>
                        <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                            placeholder="••••••"
                            className="w-full bg-black/40 border border-slate-800/80 p-3 text-center text-lg tracking-[0.5em] text-white placeholder-slate-600 transition-all duration-150 outline-none focus:border-lime-400 focus:ring-1 focus:ring-lime-400/20"
                        />
                    </div>

                    <button
                        onClick={handleVerifyOtp}
                        disabled={verifying || otp.length !== 6}
                        className={`w-full font-bold text-sm py-3 px-4 transition-all active:scale-[0.99] flex items-center justify-center gap-2 ${
                            verifying || otp.length !== 6
                                ? 'bg-slate-900 border border-slate-800 text-slate-600 cursor-not-allowed'
                                : 'bg-lime-400 hover:bg-lime-500 text-black shadow-[0_0_25px_rgba(163,230,53,0.1)]'
                        }`}
                    >
                        {verifying && <Loader2 size={16} className="animate-spin" />}
                        {verifying ? 'Verifying...' : 'Verify Code'}
                    </button>

                    <div className="text-center pt-2 border-t border-slate-900/60 flex items-center justify-center gap-1.5 text-xs">
                        <span className="text-slate-500">Entered the wrong address?</span>
                        <Link href="/register" className="font-bold text-white hover:text-lime-400 hover:underline transition-colors">
                            Go Back
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    // Default: email-link method, waiting for the user to click their inbox link
    return (
        <div className="flex flex-col flex-1 items-center justify-center min-h-screen font-sans text-slate-300 px-4 select-none">
            <div className="w-full max-w-md border border-slate-900 p-8 shadow-2xl space-y-6">
                <div className="flex items-center text-lime-400 shadow-[0_0_20px_rgba(163,230,53,0.05)] gap-2">
                    <KeyRound size={22} className="animate-pulse" />
                    <h1 className="text-xl font-black tracking-tight text-white">Almost There!</h1>
                </div>

                <div className="space-y-1.5">
                    <p className="text-xs text-slate-500 leading-relaxed">
                        A validation link has been securely dispatched to{' '}
                        <span className="text-slate-300 font-semibold bg-black/30 px-1.5 py-0.5 border border-slate-900 mt-1">
                            {email || 'your inbox'}
                        </span>
                    </p>
                    <p className="text-xs text-slate-400 mx-auto leading-relaxed pt-2">
                        Please review your incoming inbox and trigger the tracking link to activate your workspace privileges.
                    </p>
                </div>

                <div className="pt-2">
                    <button
                        onClick={handleResend}
                        disabled={cooldown || resending}
                        className={`w-full font-bold text-sm py-3 px-4 transition-all active:scale-[0.99] flex items-center justify-center gap-2 ${
                            cooldown || resending
                                ? 'bg-slate-900 border border-slate-800 text-slate-600 cursor-not-allowed'
                                : 'bg-lime-400 hover:bg-lime-500 text-black shadow-[0_0_25px_rgba(163,230,53,0.1)]'
                        }`}
                    >
                        {resending && <Loader2 size={16} className="animate-spin" />}
                        {cooldown ? 'Link Dispatched. Wait 30s...' : resending ? 'Sending...' : 'Resend Verification Email'}
                    </button>
                </div>

                <div className="text-center pt-2 border-t border-slate-900/60 flex items-center justify-center gap-1.5 text-xs">
                    <span className="text-slate-500">Entered the wrong address?</span>
                    <Link href="/register" className="font-bold text-white hover:text-lime-400 hover:underline transition-colors">
                        Go Back
                    </Link>
                </div>
            </div>
        </div>
    );
};

const VerifyEmail = () => (
    <Suspense
        fallback={
            <div className="flex flex-col flex-1 items-center justify-center min-h-screen font-sans text-slate-300 px-4 select-none">
                <Loader2 size={24} className="animate-spin text-lime-400" />
            </div>
        }
    >
        <VerifyEmailInner />
    </Suspense>
);

export default VerifyEmail;