import axios from 'axios';
import type { GitHubRepo } from './store';

const BASE = 'https://api.github.com';

function getClient(token: string) {
  return axios.create({
    baseURL: BASE,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });
}

export async function fetchAllRepos(token: string): Promise<GitHubRepo[]> {
  const client = getClient(token);
  const allRepos: GitHubRepo[] = [];
  let page = 1;

  while (true) {
    const res = await client.get<GitHubRepo[]>(
      `/user/repos?per_page=100&page=${page}&sort=updated&affiliation=owner`
    );
    allRepos.push(...res.data);
    if (res.data.length < 100) break;
    page++;
  }

  return allRepos;
}

export async function archiveRepo(
  token: string,
  owner: string,
  repo: string
): Promise<GitHubRepo> {
  const client = getClient(token);
  const res = await client.patch<GitHubRepo>(`/repos/${owner}/${repo}`, {
    archived: true,
  });
  return res.data;
}

export async function deleteRepo(
  token: string,
  owner: string,
  repo: string
): Promise<void> {
  const client = getClient(token);
  await client.delete(`/repos/${owner}/${repo}`);
}

export function isInactive(repo: GitHubRepo): boolean {
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
  return new Date(repo.updated_at) < ninetyDaysAgo;
}

export function isEmpty(repo: GitHubRepo): boolean {
  return repo.size === 0;
}
