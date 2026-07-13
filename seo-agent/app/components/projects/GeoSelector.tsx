'use client';
import React, { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';
import { getGeoOptions, type GeoOption } from '@/src/lib/seo';

interface GeoSelectorProps {
    country: string;
    language: string;
    onChange: (country: string, language: string) => void;
}

export const GeoSelector = ({ country, language, onChange }: GeoSelectorProps) => {
    const [countries, setCountries] = useState<GeoOption[]>([]);
    const [languages, setLanguages] = useState<GeoOption[]>([]);

    useEffect(() => {
        getGeoOptions().then(({ countries, languages }) => {
            setCountries(countries);
            setLanguages(languages);
        }).catch(() => {});
    }, []);

    return (
        <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-800 px-3 py-1.5">
            <Globe size={14} className="text-slate-500 shrink-0" />
            <select
                value={country}
                onChange={(e) => onChange(e.target.value, language)}
                className="bg-transparent text-xs font-semibold text-slate-200 outline-none cursor-pointer"
            >
                {countries.map((c) => <option key={c.code} value={c.code} className="bg-zinc-900">{c.name}</option>)}
            </select>
            <span className="text-zinc-700">/</span>
            <select
                value={language}
                onChange={(e) => onChange(country, e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-200 outline-none cursor-pointer"
            >
                {languages.map((l) => <option key={l.code} value={l.code} className="bg-zinc-900">{l.name}</option>)}
            </select>
        </div>
    );
};