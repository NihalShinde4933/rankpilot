import api from './api';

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
    status: 'active' | 'inactive';
    verificationToken?: string;
    metrics: ProjectMetrics;
    createdAt: string;
    updatedAt: string;
}

export interface CreateProjectInput {
    name: string;
    liveUrl: string;
    repositoryUrl?: string;
    keywords: string[];
    image?: File | null;
}

/** GET /projects — every project owned by the current user. */
export const getProjects = async (): Promise<Project[]> => {
    const res = await api.get('/projects');
    return res.data.projects;
};

/** POST /projects — multipart so the optional brand image can be uploaded. */
export const createProject = async (input: CreateProjectInput): Promise<Project> => {
    const form = new FormData();
    form.append('name', input.name);
    form.append('liveUrl', input.liveUrl);
    if (input.repositoryUrl) form.append('repositoryUrl', input.repositoryUrl);
    form.append('keywords', JSON.stringify(input.keywords));
    if (input.image) form.append('image', input.image);

    const res = await api.post('/projects', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.project;
};

/** PATCH /projects/:id — used by the active/inactive toggle. */
export const updateProjectStatus = async (
    id: string,
    status: 'active' | 'inactive'
): Promise<Project> => {
    const res = await api.patch(`/projects/${id}`, { status });
    return res.data.project;
};

/** DELETE /projects/:id */
export const deleteProject = async (id: string): Promise<void> => {
    await api.delete(`/projects/${id}`);
};

/**
 * Formats a raw numeric metric into the compact string the cards display
 * (e.g. 12800 -> "12.8K"). Metrics are 0 until the ingestion pipeline runs.
 */
export const formatMetric = (value: number | undefined): string => {
    const n = value ?? 0;
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
    return String(n);
};
