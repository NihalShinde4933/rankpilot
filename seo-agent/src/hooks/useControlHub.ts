'use client';
import { useCallback, useEffect, useState } from 'react';
import { getControlHub, type ControlHubData } from '@/src/lib/seo';

export const useControlHub = (projectId: string) => {
    const [country, setCountry] = useState('US');
    const [language, setLanguage] = useState('en');
    const [data, setData] = useState<ControlHubData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await getControlHub(projectId, country, language);
            setData(res);
        } catch {
            setError('Failed to load Control Hub data.');
        } finally {
            setLoading(false);
        }
    }, [projectId, country, language]);

    useEffect(() => { load(); }, [load]);

    const changeGeo = (c: string, l: string) => { setCountry(c); setLanguage(l); };

    return { data, loading, error, country, language, changeGeo, refresh: load };
};