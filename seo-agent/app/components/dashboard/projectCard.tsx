'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { MoreVertical, ArrowUpRight, Search, Percent, Users, Award, Trash2 } from 'lucide-react';

interface ProjectCardProps {
    projectId?: string;
    img: string;
    projectName: string;
    liveUrl: string;
    projectStatus: 'active' | 'inactive';
    rank: number | string;
    searchImpression: string;
    ctr: string;
    traffic: string;
    onStatusChange?: (newStatus: 'active' | 'inactive') => void;
    onDelete?: () => void;
}

const ProjectCard = ({
    projectId,
    img,
    projectName,
    liveUrl,
    projectStatus,
    rank,
    searchImpression,
    ctr,
    traffic,
    onStatusChange,
    onDelete
}: ProjectCardProps) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <div className="relative w-full h-[450px] border border-zinc-800 bg-zinc-950 shadow-2xl hover:border-[#9acd32] hover:shadow-[0_0_15px_rgba(154,205,50,0.15)] transition-all duration-300 flex flex-col overflow-hidden group">
            
            {/* Top Image Section */}
            <div className="relative h-36 w-full overflow-hidden bg-zinc-900">
                <img 
                    src={img} 
                    alt={projectName} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80 group-hover:opacity-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent" />
                
                {/* Neon Status Badge */}
                <div className="absolute top-3 left-3">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-bold tracking-wide backdrop-blur-md shadow-sm border uppercase ${
                        projectStatus === 'active' 
                            ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]' 
                            : 'bg-rose-950/60 border-rose-500/50 text-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.2)]'
                    }`}>
                        <span className={`w-1.5 h-1.5 rounded-lg ${projectStatus === 'active' ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
                        {projectStatus}
                    </span>
                </div>

                {/* 3-Dot Hamburger Actions Menu */}
                <div className="absolute top-3 right-3">
                    <button 
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="p-1.5 bg-zinc-900/80 backdrop-blur-md text-zinc-400 hover:text-white border border-zinc-800 hover:bg-zinc-800 transition-colors"
                        aria-label="Project actions"
                    >
                        <MoreVertical className="w-3.5 h-3.5" />
                    </button>

                    {isMenuOpen && (
                        <>
                            <div className="fixed inset-0 z-10" onClick={() => setIsMenuOpen(false)} />
                            <div className="absolute right-0 mt-1.5 w-36 bg-zinc-900 border border-zinc-800 shadow-xl py-1 z-20">
                                <button
                                    onClick={() => {
                                        onStatusChange?.('active');
                                        setIsMenuOpen(false);
                                    }}
                                    className={`w-full text-left px-3 py-1.5 text-xs font-semibold hover:bg-zinc-800 transition-colors ${projectStatus === 'active' ? 'text-emerald-400' : 'text-zinc-400'}`}
                                >
                                    Set Active
                                </button>
                                <button
                                    onClick={() => {
                                        onStatusChange?.('inactive');
                                        setIsMenuOpen(false);
                                    }}
                                    className={`w-full text-left px-3 py-1.5 text-xs font-semibold hover:bg-zinc-800 transition-colors ${projectStatus === 'inactive' ? 'text-rose-400' : 'text-zinc-400'}`}
                                >
                                    Set Inactive
                                </button>
                                <div className="my-1 border-t border-zinc-800" />
                                <button
                                    onClick={() => {
                                        setIsMenuOpen(false);
                                        if (window.confirm(`Delete "${projectName}"? This cannot be undone.`)) {
                                            onDelete?.();
                                        }
                                    }}
                                    className="w-full text-left px-3 py-1.5 text-xs font-semibold text-rose-400 hover:bg-rose-950/40 transition-colors flex items-center gap-1.5"
                                >
                                    <Trash2 className="w-3 h-3" /> Delete
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Content & SEO Metrics Section */}
            <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                    <h3 className="text-base font-bold text-zinc-100 tracking-tight line-clamp-1 group-hover:text-white transition-colors">{projectName}</h3>
                    <a 
                        href={liveUrl} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="inline-flex items-center gap-0.5 mt-0.5 text-xs font-medium text-zinc-500 hover:text-[#9acd32] transition-colors break-all"
                    >
                        {liveUrl.replace('https://', '')}
                        <ArrowUpRight className="w-3 h-3" />
                    </a>
                </div>

                {/* Compact Grid SEO Metrics Layout */}
                <div className="grid grid-cols-2 gap-2 my-4">
                    <div className="p-2 bg-zinc-900/50 border border-zinc-900 flex flex-col gap-0.5">
                        <div className="flex items-center gap-1 text-zinc-500">
                            <Award className="w-3 h-3 text-amber-500" />
                            <span className="text-[9px] font-bold uppercase tracking-wider">Rank</span>
                        </div>
                        <span className="text-sm font-black text-zinc-200">#{rank}</span>
                    </div>

                    <div className="p-2 bg-zinc-900/50 border border-zinc-900 flex flex-col gap-0.5">
                        <div className="flex items-center gap-1 text-zinc-500">
                            <Search className="w-3 h-3 text-blue-400" />
                            <span className="text-[9px] font-bold uppercase tracking-wider">Imps</span>
                        </div>
                        <span className="text-sm font-black text-zinc-200">{searchImpression}</span>
                    </div>

                    <div className="p-2 bg-zinc-900/50 border border-zinc-900 flex flex-col gap-0.5">
                        <div className="flex items-center gap-1 text-zinc-500">
                            <Percent className="w-3 h-3 text-violet-400" />
                            <span className="text-[9px] font-bold uppercase tracking-wider">CTR</span>
                        </div>
                        <span className="text-sm font-black text-zinc-200">{ctr}</span>
                    </div>

                    <div className="p-2 bg-zinc-900/50 border border-zinc-900 flex flex-col gap-0.5">
                        <div className="flex items-center gap-1 text-zinc-500">
                            <Users className="w-3 h-3 text-emerald-400" />
                            <span className="text-[9px] font-bold uppercase tracking-wider">Traffic</span>
                        </div>
                        <span className="text-sm font-black text-zinc-200">{traffic}</span>
                    </div>
                </div>

                {/* Neon Yellow-Green CTA Button */}
                {projectId ? (
                    <Link
                        href={`/dashboard/${projectId}`}
                        className="w-full py-2 bg-[#FFA500] hover:bg-[#a3db36] text-black font-black text-xs tracking-wider uppercase transition-all duration-200 shadow-[0_0_15px_rgba(154,205,50,0.2)] hover:shadow-[0_0_25px_rgba(154,205,50,0.45)] text-center block"
                    >
                        View Full Report
                    </Link>
                ) : (
                    <button className="w-full py-2 bg-[#FFA500] hover:bg-[#a3db36] text-black font-black text-xs tracking-wider uppercase transition-all duration-200 shadow-[0_0_15px_rgba(154,205,50,0.2)] hover:shadow-[0_0_25px_rgba(154,205,50,0.45)]">
                        View Full Report
                    </button>
                )}
            </div>
        </div>
    );
};

export default ProjectCard;
