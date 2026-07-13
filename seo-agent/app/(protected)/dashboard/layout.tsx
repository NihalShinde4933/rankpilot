'use client';
import type { Metadata } from "next";
import React, { useEffect } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "../../globals.css";
import SideNavbar from "../../components/dashboard/sidenav";
import { usePathname } from "next/navigation";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});


export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const pathname = usePathname();
    const [isProjectOpen, setIsProjectOpen] = React.useState(false);
    useEffect(() => {
        if (pathname && pathname.includes("/dashboard/")) {
            setIsProjectOpen(true);
        } else {
            setIsProjectOpen(false);
        }
    }, [pathname]);

    return (
            <div className="h-screen w-screen flex flex-row overflow-hidden">
                {!isProjectOpen && <SideNavbar />}
                {children}
            </div>
    );
}
