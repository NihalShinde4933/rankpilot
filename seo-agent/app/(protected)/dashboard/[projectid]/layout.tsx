'use client';
import React from 'react';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import {
    ArrowLeft, RefreshCw, Loader2, Globe, Gauge, KeyRound, Link2, Sparkles, MapPin, Settings as SettingsIcon, LayoutDashboard,
} from 'lucide-react';
import { ProjectReportProvider, useProjectReport } from '@/src/context/ProjectReport.context';
import {ProjectDashboardSidebar} from '@/app/components/projects/SideBar';

export default function ProjectReportLayout({ children }: { children: React.ReactNode }) {
    const params = useParams();
    const id = params.projectid as string;

    return (
        <ProjectReportProvider projectId={id}>
            <div className="w-full h-full min-h-0 flex flex-row bg-[#05070C] text-slate-300 font-sans overflow-y-auto overflow-x-hidden">
                <ProjectDashboardSidebar />
                <div className="flex-1 min-h-0 overflow-y-auto scrollbar-theme p-6 md:p-8">
                    {children}
                </div>
            </div>
        </ProjectReportProvider>
    );
}
