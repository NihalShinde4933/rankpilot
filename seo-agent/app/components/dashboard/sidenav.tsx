'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavOption {
    name: string;
    href: string;
    emoji: string;
}

const navOptions: NavOption[] = [
    {
        name: 'dashboard',
        href: "/dashboard",
        emoji: "🏠"
    },
    {
        name: 'notification',
        href: "/dashboard/notification",
        emoji: "🔔"
    },
    {
        name: 'chat',
        href: "/dashboard/chat",
        emoji: "📧"
    },
];

const SideNavbar = () => {
    const [currentUrl, setCurrentUrl] = useState('dashboard');
    const path = usePathname();

    useEffect(() => {
        // Clean up the URL string to find the correct active page name
        const segments = path.split('/').filter(Boolean);
        // Default to 'dashboard' if path is exactly '/dashboard' or empty
        const lastSegment = segments[segments.length - 1] || 'dashboard';
        
        setCurrentUrl(lastSegment === 'dashboard' ? 'dashboard' : lastSegment);
    }, [path]);

    return (
        <div className="flex flex-col w-20 h-screen justify-between items-stretch text-zinc-400 bg-zinc-950 border-r border-zinc-900 px-3 py-6 select-none shrink-0">

            {/* Top Section Layout */}
            <div className="space-y-6">
                
                {/* Primary Navigation Links */}
                <div className="space-y-2 flex flex-col items-center">
                    {
                        navOptions.map((option: NavOption) => {
                            const isActive = currentUrl === option.name;
                            return (
                                <Link
                                    key={option.href}
                                    href={option.href}
                                    className={`relative flex items-center justify-center w-10 h-10 text-xl transition-all duration-200 group ${
                                        isActive 
                                            ? "bg-zinc-900 text-white border border-zinc-800 shadow-[0_0_10px_rgba(154,205,50,0.1)]" 
                                            : "hover:bg-zinc-900/50 hover:text-zinc-200"
                                    }`}
                                >
                                    {/* Neon indicator dot next to the active menu emoji */}
                                    {isActive && (
                                        <span className="absolute left-0 w-1 h-4 rounded-r-md bg-[#9acd32] shadow-[0_0_8px_#9acd32]" />
                                    )}
                                    <span className={`transition-transform duration-200 group-hover:scale-110 ${isActive ? '' : 'opacity-60 group-hover:opacity-100'}`}>
                                        {option.emoji}
                                    </span> 
                                </Link>
                            );
                        })
                    }
                </div>
            </div>

            {/* Bottom Profile Link */}
            <div className="flex flex-col items-center border-t border-zinc-900 pt-4">
                <Link
                    href="/dashboard/profile"
                    className={`flex items-center justify-center w-12 h-12 text-xl transition-all duration-200 group ${
                        path === '/dashboard/profile' 
                            ? "bg-zinc-900 text-white border border-zinc-800" 
                            : "hover:bg-zinc-900/50"
                    }`}
                >
                    <span className="opacity-70 group-hover:opacity-100 transition-opacity">🙎🏻‍♂️</span>
                </Link>
            </div>

        </div>
    );
};

export default SideNavbar;
