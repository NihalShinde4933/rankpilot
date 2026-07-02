import axios from 'axios';

const api = axios.create({
    baseURL:
        process.env.NODE_ENV === 'development'
            ? process.env.NEXT_PUBLIC_API_URL_DEVELOPMENT
            : process.env.NEXT_PUBLIC_API_URL_PRODUCTION,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

export default api;

/* -------------------------------------------------------------------------- */
/*                               Project domain                               */
/* -------------------------------------------------------------------------- */

export type ProjectStatus = 'active' | 'inactive';

export interface ProjectMetrics {
    liveRank: number;
    searchImpression: number;
    ctr: number;
    traffic: number;
}

export interface Project {
    _id: string;
    name: string;
    liveUrl: string;
    repositoryUrl?: string;
    image?: string;
    keywords: string[];
    status: ProjectStatus;
    verificationToken?: string;
    metrics: ProjectMetrics;
    createdAt: string;
    updatedAt: string;
}

export interface CreateProjectInput {
    name: string;
    liveUrl: string;
    repositoryUrl?: string;
    keywords?: string[];
    image?: File | null;
}

/**
 * Compact-formats a raw metric number for display (12800 -> "12.8K").
 */
export const formatMetric = (value?: number): string => {
    const n = value ?? 0;
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
    return `${n}`;
};

/**
 * Formats a CTR number (a percentage value, e.g. 4.2) as "4.2%".
 */
export const formatCtr = (value?: number): string => `${(value ?? 0).toFixed(1)}%`;

/** GET /projects — every project owned by the current user. */
export const getProjects = async (): Promise<Project[]> => {
    const res = await api.get('/projects');
    return res.data.projects ?? [];
};

/** POST /projects — create a project (multipart, optional image). */
export const createProject = async (input: CreateProjectInput): Promise<Project> => {
    const formData = new FormData();
    formData.append('name', input.name);
    formData.append('liveUrl', input.liveUrl);
    if (input.repositoryUrl) formData.append('repositoryUrl', input.repositoryUrl);
    formData.append('keywords', JSON.stringify(input.keywords ?? []));
    if (input.image) formData.append('image', input.image);

    // Let the browser set the multipart boundary by clearing the JSON default.
    const res = await api.post('/projects', formData, {
        headers: { 'Content-Type': undefined },
    });
    return res.data.project;
};

/** PATCH /projects/:id — toggle a project's active/inactive status. */
export const updateProjectStatus = async (
    id: string,
    status: ProjectStatus,
): Promise<Project> => {
    const res = await api.patch(`/projects/${id}`, { status });
    return res.data.project;
};

/** DELETE /projects/:id — remove a project. */
export const deleteProject = async (id: string): Promise<void> => {
    await api.delete(`/projects/${id}`);
};
