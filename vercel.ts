import axios from 'axios';
import type { VercelProject, VercelDeployment } from './store';

const BASE = 'https://api.vercel.com';

function getClient(token: string) {
  return axios.create({
    baseURL: BASE,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

interface VercelProjectsResponse {
  projects: VercelProject[];
  pagination?: { next?: number };
}

interface VercelDeploymentsResponse {
  deployments: VercelDeployment[];
  pagination?: { next?: number };
}

export async function fetchAllProjects(token: string): Promise<VercelProject[]> {
  const client = getClient(token);
  const allProjects: VercelProject[] = [];
  let until: number | undefined;

  while (true) {
    const params: Record<string, string | number> = { limit: 100 };
    if (until) params.until = until;

    const res = await client.get<VercelProjectsResponse>('/v9/projects', { params });
    allProjects.push(...res.data.projects);

    const next = res.data.pagination?.next;
    if (!next || res.data.projects.length === 0) break;
    until = next;
  }

  return allProjects;
}

export async function fetchAllDeployments(token: string): Promise<VercelDeployment[]> {
  const client = getClient(token);
  const allDeployments: VercelDeployment[] = [];
  let until: number | undefined;

  while (true) {
    const params: Record<string, string | number> = { limit: 100 };
    if (until) params.until = until;

    const res = await client.get<VercelDeploymentsResponse>('/v6/deployments', { params });
    allDeployments.push(...res.data.deployments);

    const next = res.data.pagination?.next;
    if (!next || res.data.deployments.length === 0) break;
    until = next;
  }

  return allDeployments;
}

export async function deleteProject(token: string, projectId: string): Promise<void> {
  const client = getClient(token);
  await client.delete(`/v9/projects/${projectId}`);
}

export async function deleteDeployment(
  token: string,
  deploymentId: string
): Promise<void> {
  const client = getClient(token);
  await client.delete(`/v13/deployments/${deploymentId}`);
}

export function isFailedDeployment(d: VercelDeployment): boolean {
  return d.state === 'ERROR' || d.state === 'CANCELED';
}

export function isPreviewDeployment(d: VercelDeployment): boolean {
  return d.target !== 'production';
}
