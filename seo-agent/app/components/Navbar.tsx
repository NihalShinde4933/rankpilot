'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, X, Terminal, ArrowUpRight } from 'lucide-react';

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-slate-900 bg-[#05070C]/80 backdrop-blur-md select-none">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          
          {/* Logo Identity */}
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-lime-500 to-emerald-400 flex items-center justify-center text-black font-black text-xs shadow-[0_0_15px_rgba(163,230,53,0.15)]">
              P
            </div>
            <Link href="/" className="text-sm font-black tracking-wider text-white font-mono">
              RANKPILOT<span className="text-lime-400 font-sans">.ai</span>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-wide text-slate-400">
            <Link href="#features" className="hover:text-white transition-colors duration-150 relative py-1 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-lime-400 after:transition-all hover:after:w-full">
              Features
            </Link>
            <Link href="#solutions" className="hover:text-white transition-colors duration-150 relative py-1 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-lime-400 after:transition-all hover:after:w-full">
              Solutions
            </Link>
            <Link href="#pricing" className="hover:text-white transition-colors duration-150 relative py-1 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-lime-400 after:transition-all hover:after:w-full">
              Pricing
            </Link>
            <Link href="#docs" className="hover:text-white flex items-center gap-1 transition-colors duration-150 relative py-1 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-lime-400 after:transition-all hover:after:w-full">
              Docs <ArrowUpRight size={12} className="text-slate-600" />
            </Link>
          </div>

          {/* Desktop Call To Actions */}
          <div className="hidden md:flex items-center gap-3">
            <Link href="/login" className="text-xs font-bold text-slate-400 hover:text-white px-4 py-2 transition-colors">
              Sign In
            </Link>
            <Link href="/register" className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-black bg-lime-400 rounded-xl hover:bg-lime-500 transition-all shadow-[0_0_20px_rgba(163,230,53,0.1)] active:scale-[0.98]">
              Get Started <Terminal size={12} />
            </Link>
          </div>

          {/* Mobile Hamburguer Toggle Button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-400 hover:text-white p-1 hover:bg-slate-900/50 rounded-lg transition-colors"
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Accordion Menu Panel */}
      {isOpen && (
        <div className="md:hidden border-b border-slate-900 bg-[#05070C] px-4 pt-2 pb-6 space-y-3 animate-in slide-in-from-top-4 duration-200">
          <Link href="#features" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-400 hover:bg-slate-900/60 hover:text-white">
            Features
          </Link>
          <Link href="#solutions" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-400 hover:bg-slate-900/60 hover:text-white">
            Solutions
          </Link>
          <Link href="#pricing" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-400 hover:bg-slate-900/60 hover:text-white">
            Pricing
          </Link>
          <Link href="#docs" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-400 hover:bg-slate-900/60 hover:text-white">
            Docs
          </Link>
          <div className="pt-4 border-t border-slate-900/80 flex flex-col gap-2">
            <Link href="/login" onClick={() => setIsOpen(false)} className="w-full text-center py-2.5 rounded-xl text-sm font-bold text-slate-400 hover:bg-slate-900/40 hover:text-white">
              Sign In
            </Link>
            <Link href="/register" onClick={() => setIsOpen(false)} className="w-full text-center py-2.5 rounded-xl text-sm font-bold bg-lime-400 text-black shadow-lg">
              Get Started
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};