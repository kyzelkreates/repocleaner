import { hashPassword, verifyPassword, encryptData, decryptData } from './crypto';

const KEYS = {
  MASTER_HASH: 'repo_cleaner_master_hash',
  GITHUB_TOKEN: 'repo_cleaner_github_token',
  VERCEL_TOKEN: 'repo_cleaner_vercel_token',
};

export interface VaultCredentials {
  githubToken: string;
  vercelToken: string;
}

/**
 * Returns true if a vault has already been created (master hash exists).
 */
export function vaultExists(): boolean {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem(KEYS.MASTER_HASH);
}

/**
 * Create a new vault with the master password and tokens.
 */
export function createVault(
  password: string,
  githubToken: string,
  vercelToken: string
): void {
  const hash = hashPassword(password);
  const encryptedGithub = encryptData(githubToken, password);
  const encryptedVercel = encryptData(vercelToken, password);

  localStorage.setItem(KEYS.MASTER_HASH, hash);
  localStorage.setItem(KEYS.GITHUB_TOKEN, encryptedGithub);
  localStorage.setItem(KEYS.VERCEL_TOKEN, encryptedVercel);
}

/**
 * Attempt to unlock the vault with the provided password.
 * Returns decrypted credentials on success, or null on failure.
 */
export function unlockVault(password: string): VaultCredentials | null {
  const storedHash = localStorage.getItem(KEYS.MASTER_HASH);
  if (!storedHash) return null;

  if (!verifyPassword(password, storedHash)) return null;

  const encryptedGithub = localStorage.getItem(KEYS.GITHUB_TOKEN);
  const encryptedVercel = localStorage.getItem(KEYS.VERCEL_TOKEN);

  if (!encryptedGithub || !encryptedVercel) return null;

  const githubToken = decryptData(encryptedGithub, password);
  const vercelToken = decryptData(encryptedVercel, password);

  if (!githubToken || !vercelToken) return null;

  return { githubToken, vercelToken };
}

/**
 * Change the master password: re-encrypt tokens with the new password.
 */
export function changeVaultPassword(
  currentPassword: string,
  newPassword: string
): boolean {
  const credentials = unlockVault(currentPassword);
  if (!credentials) return false;

  createVault(newPassword, credentials.githubToken, credentials.vercelToken);
  return true;
}

/**
 * Clear all vault data from localStorage. This is irreversible.
 */
export function clearVault(): void {
  localStorage.removeItem(KEYS.MASTER_HASH);
  localStorage.removeItem(KEYS.GITHUB_TOKEN);
  localStorage.removeItem(KEYS.VERCEL_TOKEN);
}

/**
 * Export an encrypted backup as a JSON string.
 */
export function exportEncryptedBackup(): string {
  const masterHash = localStorage.getItem(KEYS.MASTER_HASH) ?? '';
  const githubToken = localStorage.getItem(KEYS.GITHUB_TOKEN) ?? '';
  const vercelToken = localStorage.getItem(KEYS.VERCEL_TOKEN) ?? '';

  return JSON.stringify({
    githubToken,
    vercelToken,
    masterHash,
    createdAt: new Date().toISOString(),
    version: '1.0',
  }, null, 2);
}

/**
 * Update tokens in the vault (re-encrypts with the current password).
 */
export function updateVaultTokens(
  password: string,
  githubToken: string,
  vercelToken: string
): boolean {
  const storedHash = localStorage.getItem(KEYS.MASTER_HASH);
  if (!storedHash) return false;
  if (!verifyPassword(password, storedHash)) return false;

  const encryptedGithub = encryptData(githubToken, password);
  const encryptedVercel = encryptData(vercelToken, password);

  localStorage.setItem(KEYS.GITHUB_TOKEN, encryptedGithub);
  localStorage.setItem(KEYS.VERCEL_TOKEN, encryptedVercel);
  return true;
}
