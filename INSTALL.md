# 🔐 Repo Cleaner — Install Guide

## Quick Deploy (Recommended — 3 steps)

The fastest way to use this app is to deploy it to Vercel's free tier.
Your encrypted vault stays in **your browser's localStorage** — nothing touches Vercel's servers.

### Step 1 — Get the code onto GitHub

1. Create a new **private** repository on GitHub (e.g. `repo-cleaner`)
2. Extract this ZIP and push the contents:

```bash
unzip repo-cleaner-pwa.zip
cd repo-cleaner
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/repo-cleaner.git
git push -u origin main
```

### Step 2 — Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New Project**
2. Import your `repo-cleaner` GitHub repo
3. Framework: **Next.js** (auto-detected)
4. No environment variables needed — click **Deploy**

Done. You'll get a URL like `https://repo-cleaner-abc.vercel.app`

### Step 3 — Install as PWA

**Android (Chrome):**
1. Open your Vercel URL in Chrome
2. Tap the **⋮ menu** → **Add to Home screen**
3. Or look for the install banner at the bottom of the screen
4. Tap **Install**

**Desktop (Chrome/Edge):**
1. Open your Vercel URL
2. Click the **install icon** in the address bar (right side)
3. Click **Install**

**iOS (Safari):**
1. Open your Vercel URL in Safari
2. Tap the **Share** button → **Add to Home Screen**
3. Tap **Add**

---

## Android — localStorage Permissions

Repo Cleaner stores your encrypted tokens in **localStorage** (browser storage).
On Android, this works automatically in all modern browsers — **no permissions dialog** appears because localStorage is a standard web storage API that doesn't require OS-level permissions.

However, here's what you need to know to make sure storage works correctly:

### ✅ Make sure these are NOT blocked:

**In Chrome on Android:**
1. Open Chrome → address bar → tap the **🔒 lock icon** next to your URL
2. Tap **Site settings**
3. Ensure **Cookies and site data** is set to **Allow** (not blocked)

> If this is blocked, localStorage will not work and the vault will fail to save.

**System-wide (Android Settings):**
- Go to **Settings → Apps → Chrome → Storage**
- Ensure Chrome has storage permission enabled
- This is almost always on by default

**If you're using the PWA installed to home screen:**
- Installed PWAs on Android get their own isolated storage context
- localStorage persists between sessions as long as you don't clear the app's data
- To protect your vault: do NOT use "Clear data" on the PWA from Android settings

### ⚠️ What can wipe your vault (avoid these):

| Action | Risk |
|--------|------|
| Chrome → Settings → Privacy → Clear browsing data | ❌ Deletes vault |
| Android Settings → Apps → Chrome → Clear data | ❌ Deletes vault |
| Private/Incognito mode | ❌ Storage not persisted |
| Chrome flag: "Block third-party cookies" | ✅ Safe (doesn't affect localStorage) |

### 💾 Backup your vault

Before clearing any browser data, use the app's built-in **Export Backup** feature:

- Unlock the app → **Vault Settings** → **Export Backup**
- This downloads an AES-encrypted JSON file
- Your tokens are still encrypted in the backup — the file is safe to store

---

## Alternative: Run Locally (No Vercel)

If you want 100% offline / no cloud at all:

```bash
# Prerequisites: Node.js 18+
unzip repo-cleaner-pwa.zip
cd repo-cleaner
npm install --legacy-peer-deps
npm run build
npm start
# Open http://localhost:3000
```

For local dev (hot reload):
```bash
npm run dev
```

---

## Token Setup

### GitHub Personal Access Token

1. Go to: [github.com/settings/tokens](https://github.com/settings/tokens)
2. Click **Generate new token (classic)**
3. Select scopes:
   - ✅ `repo` — full repository access
   - ✅ `delete_repo` — required to delete repos
4. Copy the token (starts with `ghp_`)

### Vercel API Token

1. Go to: [vercel.com/account/tokens](https://vercel.com/account/tokens)
2. Click **Create Token**
3. Name it (e.g. "Repo Cleaner"), set scope to **Full Account**
4. Copy the token

---

## Security Reminder

- Your tokens are encrypted with **AES-256** before storage
- The master password is **never stored** — only a SHA-256 hash
- Everything stays on your device — **no server ever sees your tokens**
- The Vercel deployment only serves the app's HTML/JS — it has no backend
