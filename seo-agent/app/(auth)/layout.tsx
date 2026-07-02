'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronLeft, Shield } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const currentYear = new Date().getFullYear();

  // Dynamically toggle the header helper link text based on the active path
  const isLogin = pathname === '/login';

  return (
    <div className="flex flex-col min-h-screen bg-[#05070C] text-slate-300 font-sans select-none">
      
      {/* 1. DEDICATED AUTH NAVBAR */}
      <nav className="w-full border-b border-slate-900 backdrop-blur-md h-16 flex items-center flex-start px-6 md:px-12 fixed top-0 left-0 right-0 z-50">
        {/* Center Aspect: Mini Branded Mark */}
        <div className="flex items-center text-xl font-black tracking-tight text-white">
            rankpilot<span className="text-lime-400 font-sans">.ai</span>
        </div>
      </nav>

      {/* 2. MAIN INPUT CANVAS FORM VIEWPORT */}
      <main className="flex-1 flex flex-col items-center justify-center pt-20 pb-12">
        {children}
      </main>

      {/* 3. MINIMAL AUTH FOOTER */}
      <footer className="w-full border-t border-slate-900/60 py-4 px-6 md:px-12 flex flex-col sm:flex-row justify-center items-center text-[13px] text-slate-600 font-medium">
        <div>
          &copy; {currentYear} RankPilot.ai Inc. All server rights reserved.
        </div>
      </footer>

    </div>
  );
}