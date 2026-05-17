import { create } from 'zustand';

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  owner: { login: string };
  private: boolean;
  archived: boolean;
  updated_at: string;
  pushed_at: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  size: number;
}

export interface VercelProject {
  id: string;
  name: string;
  framework: string | null;
  updatedAt: number;
  createdAt: number;
  latestDeployments?: VercelDeployment[];
}

export interface VercelDeployment {
  uid: string;
  name: string;
  url: string;
  state: 'READY' | 'ERROR' | 'BUILDING' | 'QUEUED' | 'CANCELED' | string;
  createdAt: number;
  target: string | null;
  meta?: Record<string, string>;
}

interface AppStore {
  // Auth state
  locked: boolean;
  githubToken: string | null;
  vercelToken: string | null;

  // Data
  repos: GitHubRepo[];
  projects: VercelProject[];
  deployments: VercelDeployment[];

  // Loading
  loadingRepos: boolean;
  loadingProjects: boolean;
  loadingDeployments: boolean;

  // Selection
  selectedRepos: Set<number>;
  selectedDeployments: Set<string>;

  // Actions
  unlock: (githubToken: string, vercelToken: string) => void;
  lock: () => void;
  setRepos: (repos: GitHubRepo[]) => void;
  setProjects: (projects: VercelProject[]) => void;
  setDeployments: (deployments: VercelDeployment[]) => void;
  setLoadingRepos: (v: boolean) => void;
  setLoadingProjects: (v: boolean) => void;
  setLoadingDeployments: (v: boolean) => void;
  toggleRepoSelection: (id: number) => void;
  toggleDeploymentSelection: (id: string) => void;
  selectAllRepos: () => void;
  clearRepoSelection: () => void;
  selectAllDeployments: () => void;
  clearDeploymentSelection: () => void;
  updateRepo: (repoId: number, data: Partial<GitHubRepo>) => void;
  removeRepo: (repoId: number) => void;
  removeDeployment: (deploymentId: string) => void;
  removeProject: (projectId: string) => void;
}

export const useStore = create<AppStore>((set, get) => ({
  locked: true,
  githubToken: null,
  vercelToken: null,
  repos: [],
  projects: [],
  deployments: [],
  loadingRepos: false,
  loadingProjects: false,
  loadingDeployments: false,
  selectedRepos: new Set(),
  selectedDeployments: new Set(),

  unlock: (githubToken, vercelToken) =>
    set({ locked: false, githubToken, vercelToken }),

  lock: () =>
    set({
      locked: true,
      githubToken: null,
      vercelToken: null,
      repos: [],
      projects: [],
      deployments: [],
      selectedRepos: new Set(),
      selectedDeployments: new Set(),
    }),

  setRepos: (repos) => set({ repos }),
  setProjects: (projects) => set({ projects }),
  setDeployments: (deployments) => set({ deployments }),
  setLoadingRepos: (v) => set({ loadingRepos: v }),
  setLoadingProjects: (v) => set({ loadingProjects: v }),
  setLoadingDeployments: (v) => set({ loadingDeployments: v }),

  toggleRepoSelection: (id) => {
    const sel = new Set(get().selectedRepos);
    if (sel.has(id)) sel.delete(id); else sel.add(id);
    set({ selectedRepos: sel });
  },

  toggleDeploymentSelection: (id) => {
    const sel = new Set(get().selectedDeployments);
    if (sel.has(id)) sel.delete(id); else sel.add(id);
    set({ selectedDeployments: sel });
  },

  selectAllRepos: () =>
    set({ selectedRepos: new Set(get().repos.map((r) => r.id)) }),

  clearRepoSelection: () => set({ selectedRepos: new Set() }),

  selectAllDeployments: () =>
    set({ selectedDeployments: new Set(get().deployments.map((d) => d.uid)) }),

  clearDeploymentSelection: () => set({ selectedDeployments: new Set() }),

  updateRepo: (repoId, data) =>
    set({
      repos: get().repos.map((r) => (r.id === repoId ? { ...r, ...data } : r)),
    }),

  removeRepo: (repoId) =>
    set({ repos: get().repos.filter((r) => r.id !== repoId) }),

  removeDeployment: (deploymentId) =>
    set({ deployments: get().deployments.filter((d) => d.uid !== deploymentId) }),

  removeProject: (projectId) =>
    set({ projects: get().projects.filter((p) => p.id !== projectId) }),
}));
