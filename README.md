# 🔐 Repo Cleaner

**Private GitHub + Vercel cleanup console — local-first, zero cloud, AES encrypted.**

## Features

- 🔒 **Master password vault** — AES-256 encrypted tokens stored in `localStorage`
- 🐙 **GitHub management** — browse, search, archive & delete your repositories
- 🔺 **Vercel management** — manage projects and deployments
- 🗑️ **Bulk cleanup tools** — archive inactive repos, delete failed/preview deployments
- 📦 **Encrypted backup export** — download your vault as a JSON file
- 📱 **PWA** — installable on Android, iOS, desktop
- 🌑 **Dark / glassmorphism UI** — mobile-first, responsive

## Security Model

- All API tokens are encrypted with **CryptoJS AES** before being saved
- The master password is **never stored** — only a SHA-256 hash
- Tokens only exist in memory after a successful password unlock
- No server, no database, no cloud — **100% local**

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Run locally

```bash
npm run dev
```

### 3. Build for production

```bash
npm run build
npm start
```

### 4. Deploy to Vercel

```bash
npx vercel
```
Or push to GitHub and import the repo in [vercel.com](https://vercel.com).

## Token Setup

### GitHub Token
Go to: **Settings → Developer settings → Personal access tokens → Fine-grained tokens**

Required scopes:
- `repo` (full control of private repositories)
- `delete_repo`

### Vercel Token
Go to: **vercel.com/account/tokens**

Create a token with full access.

## Local Storage Keys

| Key | Value |
|-----|-------|
| `repo_cleaner_master_hash` | SHA-256 hash of master password |
| `repo_cleaner_github_token` | AES-encrypted GitHub PAT |
| `repo_cleaner_vercel_token` | AES-encrypted Vercel token |

## Project Structure

```
/app
  page.tsx           — Root: shows LockScreen or Dashboard
  layout.tsx         — HTML shell + Toaster
  globals.css        — Tailwind + glass utility

/components
  LockScreen.tsx     — Setup + unlock screen
  Dashboard.tsx      — Main app shell + all sections
  RepoCard.tsx       — GitHub repo card
  ProjectCard.tsx    — Vercel project card
  DeploymentCard.tsx — Vercel deployment card
  StatsCard.tsx      — Stats summary card
  DangerModal.tsx    — DELETE confirmation modal

/lib
  crypto.ts          — AES encrypt/decrypt, SHA-256 hash
  vault.ts           — Vault create/unlock/clear/export
  store.ts           — Zustand global state
  github.ts          — GitHub API functions
  vercel.ts          — Vercel API functions
  helpers.ts         — timeAgo, formatBytes, etc.
```

## PWA Install

On **Android**: Chrome → menu → "Add to Home Screen"
On **Desktop**: Chrome address bar → install icon
On **iOS**: Safari → Share → "Add to Home Screen"
