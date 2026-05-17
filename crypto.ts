import CryptoJS from 'crypto-js';

/**
 * Hash the master password using SHA-256.
 * This hash is stored locally — the raw password is NEVER stored.
 */
export function hashPassword(password: string): string {
  return CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);
}

/**
 * Verify a plain password against the stored hash.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  return hashPassword(password) === storedHash;
}

/**
 * Encrypt a plaintext string using AES with the given password as key.
 */
export function encryptData(data: string, password: string): string {
  return CryptoJS.AES.encrypt(data, password).toString();
}

/**
 * Decrypt an AES-encrypted string using the given password.
 * Returns null if decryption fails.
 */
export function decryptData(encryptedData: string, password: string): string | null {
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedData, password);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);
    if (!decrypted) return null;
    return decrypted;
  } catch {
    return null;
  }
}
