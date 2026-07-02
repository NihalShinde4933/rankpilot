'use client';
import React, { Suspense, useEffect, useState } from 'react';
import { Loader2, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import api from '@/src/lib/api';

type Status = 'verifying' | 'success' | 'failed' | 'no-session';

const VerifyResultInner = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [status, setStatus] = useState<Status>('verifying');
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        if (!token) {
            setStatus('no-session');
            return;
        }

        const verifyToken = async () => {
            try {
                await api.post('/auth/verify-email', {
                    isToken: true,
                    token,
                });

                setStatus('success');
                toast.success('Email verified successfully!');
                setTimeout(() => router.push('/dashboard'), 1500);
            } catch (err: any) {
                setStatus('failed');
                setErrorMessage(err?.response?.data?.message || 'Verification link is invalid or has expired.');
            }
        };

        verifyToken();
    }, [token, router]);

    if (status === 'verifying') {
        return (
            <div className="flex flex-col flex-1 items-center justify-center min-h-screen font-sans text-slate-300 px-4 select-none">
                <div className="w-full max-w-md border border-slate-900 p-8 shadow-2xl space-y-4 text-center">
                    <Loader2 size={28} className="animate-spin text-lime-400 mx-auto" />
                    <h1 className="text-lg font-black tracking-tight text-white">Verifying your email...</h1>
                    <p className="text-xs text-slate-500">Hang tight, this only takes a moment.</p>
                </div>
            </div>
        );
    }

    if (status === 'success') {
        return (
            <div className="flex flex-col flex-1 items-center justify-center min-h-screen font-sans text-slate-300 px-4 select-none">
                <div className="w-full max-w-md border border-slate-900 p-8 shadow-2xl space-y-4 text-center">
                    <CheckCircle2 size={32} className="text-lime-400 mx-auto" />
                    <h1 className="text-xl font-black tracking-tight text-white">Email Verified!</h1>
                    <p className="text-xs text-slate-500 leading-relaxed">
                        Your account is active. Redirecting you to your dashboard...
                    </p>
                </div>
            </div>
        );
    }

    if (status === 'failed') {
        return (
            <div className="flex flex-col flex-1 items-center justify-center min-h-screen font-sans text-slate-300 px-4 select-none">
                <div className="w-full max-w-md border border-slate-900 p-8 shadow-2xl space-y-4 text-center">
                    <XCircle size={32} className="text-red-400 mx-auto" />
                    <h1 className="text-xl font-black tracking-tight text-white">Verification Failed</h1>
                    <p className="text-xs text-slate-500 leading-relaxed">{errorMessage}</p>
                    <Link
                        href="/register"
                        className="inline-block w-full font-bold text-sm py-3 px-4 transition-all active:scale-[0.99] bg-lime-400 hover:bg-lime-500 text-black shadow-[0_0_25px_rgba(163,230,53,0.1)]"
                    >
                        Back to Registration
                    </Link>
                </div>
            </div>
        );
    }

    // status === 'no-session'  → hit /verify-result directly with no token
    return (
        <div className="flex flex-col flex-1 items-center justify-center min-h-screen w-full font-sans text-slate-300 px-4 select-none">
            <div className="w-full max-w-md border border-slate-900 p-8 shadow-2xl space-y-4 text-center">
                <AlertTriangle size={32} className="text-yellow-400 mx-auto" />
                <h1 className="text-xl font-black tracking-tight text-white">Session Expired</h1>
                <p className="text-xs text-slate-500 leading-relaxed">
                    This verification session has ended or no longer exists. Please register again to receive a fresh link.
                </p>
                <Link
                    href="/register"
                    className="inline-block w-full font-bold text-sm py-3 px-4 transition-all active:scale-[0.99] bg-lime-400 hover:bg-lime-500 text-black shadow-[0_0_25px_rgba(163,230,53,0.1)]"
                >
                    Go to Registration
                </Link>
            </div>
        </div>
    );
};

const VerifyResult = () => (
    <Suspense
        fallback={
            <div className="flex flex-col flex-1 items-center justify-center min-h-screen font-sans text-slate-300 px-4 select-none">
                <Loader2 size={28} className="animate-spin text-lime-400" />
            </div>
        }
    >
        <VerifyResultInner />
    </Suspense>
);

export default VerifyResult;