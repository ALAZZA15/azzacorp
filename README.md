# Azza Corporation

**One sky, many stars.**

The official landing page for **Azza Corporation** — a holding company for independent digital products. This site introduces our divisions, tells our story, and provides a gateway to each product: EzIndustrion, EzOrb, Smart Key, Azza AI, and Other Software.

---

## About

Azza Corporation builds and nurtures independent digital products. Each division lives under its own sky — independent, but connected by shared craft and care. From boarding house management to Linux distributions, smart access systems, and AI agents, every product is designed to make life calmer, not busier.

This landing page is the front door: a single place where visitors can discover all divisions, learn about the company, and reach out.

---

## Divisions

| Division | Description | Status |
|---|---|---|
| **EzIndustrion** | Boarding house (kos) management — rooms, tenants, dashboard, tenant portal. | Beta |
| **EzOrb** | A Linux distribution built from the ground up — custom kernel, package manager, and clear UX. | In Development |
| **Smart Key** | An Android application that turns your phone into a smart access key. | In Development |
| **Azza AI** | Purpose-built AI agents that work quietly in the background. | Planned |
| **Other Software** | Independent software products, starting with EzPrayer for Windows. | In Development |

EzPrayer's download link expects a GitHub Release asset named `EzPrayer-Setup-1.0.0.exe` in [ALAZZA15/ezprayer](https://github.com/ALAZZA15/ezprayer/releases). Publish that asset for the download link to work.

---

## Features

- **Cosmic design** — deep blue space background, star field, cyan accents, and Mars red highlights
- **EzIndustrion application** — owner dashboard, room and tenant management, and tenant portal at `/ezindustrion`
- **Responsive** — works on mobile, tablet, and desktop
- **Division showcase** — each product has its own card with status badge and accent color
- **Smooth navigation** — sticky navbar, anchor links, and React Router routes
- **Support page prototype** — `/support` with donation amount selection and a preview; payment is not available yet
- **About section** — tells the Azza Corp story with key facts
- **Contact & footer** — links to GitHub, email, and all divisions

---

## Tech Stack

- **React 19** + **TypeScript**
- **Vite** (build tool)
- **React Router** (routing)
- **Tailwind CSS** (styling)
- **Lucide React** (icons)
- **TanStack Query**, **Radix UI**, and **Sonner** (EzIndustrion app)
- **clsx** + **tailwind-merge** (class utilities)

---

## Project Structure

```
azzacorp/
├── public/
├── src/
│   ├── components/
│   │   ├── Brand.tsx            # AzzaCorp logo
│   │   ├── DivisionCard.tsx     # Card per division
│   │   ├── Footer.tsx           # Site footer
│   │   ├── Navbar.tsx           # Sticky navigation
│   │   └── StarField.tsx        # Cosmic background
│   ├── ezindustrion/            # Integrated kos management app
│   ├── lib/
│   │   └── utils.ts             # cn() helper
│   ├── pages/
│   │   ├── Home.tsx             # Landing (hero, divisions, about, CTA)
│   │   ├── OtherSoftware.tsx    # Other Software products and EzPrayer download
│   │   ├── Support.tsx          # Support page prototype
│   │   └── Placeholder.tsx      # /smartkey and fallback page
│   ├── App.tsx                  # Routes
│   ├── index.css                # Tailwind + cosmic theme
│   ├── main.tsx                 # Entry point
│   └── vite-env.d.ts            # Vite client types
├── index.html
├── tailwind.config.js
├── vite.config.ts
└── README.md
```

---

## Getting Started

### Prerequisites (all OS)

- **Node.js 20.19+** — https://nodejs.org
- **npm** (comes with Node.js)
- **Git** — https://git-scm.com
- **VS Code** (recommended) — https://code.visualstudio.com

### 1. Clone the repository

```bash
git clone https://github.com/ALAZZA15/azzacorp.git
cd azzacorp
```

---

## Installation

### Windows

Open **PowerShell** or **Windows Terminal**.

```powershell
npm install
npm run dev
```

Open http://localhost:5174

The integrated EzIndustrion frontend expects its API on `http://localhost:8001` during development. Start the EzIndustrion backend separately as described in the [EzIndustrion setup guide](https://github.com/ALAZZA15/ezindustrion).

---

### Linux

Open your terminal.

```bash
npm install
npm run dev
```

Open http://localhost:5174

> If `npm install` fails due to permissions, do **not** use `sudo`. Instead, ensure Node.js was installed via [nvm](https://github.com/nvm-sh/nvm) or your distro's package manager.

---

### macOS

Open **Terminal**.

If Node.js is not installed:

```bash
brew install node
```

Then:

```bash
npm install
npm run dev
```

Open http://localhost:5174

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start dev server at http://localhost:5174 |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |

---

## Deploying to Vercel

1. Push the project to GitHub.
2. In Vercel, choose **Add New → Project** and import the `azzacorp` repository.
3. Use `npm run build` as the build command and `dist` as the output directory.
4. Configure a same-origin rewrite from `/api/ezindustrion/:path*` to the deployed EzIndustrion backend's `/api/:path*` endpoint. The backend must allow credentialed requests from `https://azzacorp.vercel.app`.
5. Deploy. The included `vercel.json` routes React Router paths, such as `/other-software` and `/ezindustrion/owner`, back to the app.

The frontend uses `/api/ezindustrion` by default. Set `VITE_EZINDUSTRION_API_BASE` only if the API is exposed at a different same-origin path. The API and its MongoDB database still need to be deployed separately; without that backend, the EzIndustrion interface loads but login and live data are unavailable.

### Azza AI chat logs

Azza AI can save successful chat turns to MongoDB Atlas when a visitor explicitly checks the storage-consent box. Without consent, the messages are not saved to this database. The chat text is still sent to Google Gemini to generate a reply. Saved logs are for internal review and do not automatically train the AI model.

Create a MongoDB Atlas database user with read/write access to the AzzaCorp database, then add these environment variables in **Vercel → Project Settings → Environment Variables**:

| Variable | Value |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string (keep secret; never add a `VITE_` prefix) |
| `MONGODB_DB` | Optional database name; defaults to `azzacorp` |

Also configure `GEMINI_API_KEY` for the chat API. Redeploy after adding or changing environment variables. The API creates a `chat_logs` collection and expires records after 30 days using a MongoDB TTL index. Each saved record contains an anonymous conversation ID, the latest user message, the AI reply, model name, and timestamp; it does not store IP addresses. If MongoDB is unavailable, an opted-in request returns an error instead of pretending the chat was saved.

---

## Moving to Another Machine

Because `node_modules/` and `.env` are intentionally excluded from Git, a fresh clone needs a bit of setup.

### 1. Clone on the new machine

```bash
git clone https://github.com/ALAZZA15/azzacorp.git
cd azzacorp
```

### 2. Install dependencies

```bash
npm install
```

### 3. Run the dev server

```bash
npm run dev
```

Open http://localhost:5174

The static AzzaCorp landing page does not require an `.env` file. Vercel-hosted Azza AI needs `GEMINI_API_KEY`; MongoDB chat logging additionally needs `MONGODB_URI` and optionally `MONGODB_DB`. EzIndustrion's live features require its separately deployed API and database; see [Deploying to Vercel](#deploying-to-vercel).

---

### Transfer without Git (USB / external drive)

**On the source machine:**

```bash
tar --exclude='node_modules' \
    --exclude='dist' \
    -czf azzacorp.tar.gz azzacorp/
```

**On the target machine:**

```bash
tar -xzf azzacorp.tar.gz
cd azzacorp
npm install
npm run dev
```

---

## Customization

### Change colors

Edit `tailwind.config.js` → `theme.extend.colors`:

```js
colors: {
  space: { DEFAULT: "#030A16", soft: "#081A33", deep: "#010610" },
  cosmic: { DEFAULT: "#7DD3FC", soft: "#BAE6FD", deep: "#0284C7" },
  mars: { DEFAULT: "#E5484D", soft: "#FCA5A5", deep: "#991B1B" },
  bone: "#F1F5F9",
  dust: "#94A3B8",
}
```

### Change divisions

Edit `src/pages/Home.tsx` — the `DivisionCard` components inside the `<div className="grid ...">`.

### Change text

All copy lives directly in the page components (`Home.tsx`, `Placeholder.tsx`). No i18n layer yet.

---

## Common Issues

| Symptom | Fix |
|---|---|
| `npm install` fails | Delete `node_modules/` and `package-lock.json`, retry |
| Port 5174 already in use | Change `server.port` in `vite.config.ts` |
| Tailwind classes not applied | Ensure `content` in `tailwind.config.js` includes `./src/**/*.{ts,tsx}` |
| Blank page after build | Check `base` in `vite.config.ts` if deploying to subpath |
| Fonts not loading | Needs internet for Google Fonts |

---

## Roadmap

- [x] Cosmic landing page with divisions
- [x] Responsive navbar & footer
- [x] Placeholder pages for each division
- [ ] Individual division pages (EzOrb, Smart Key, AI)
- [ ] AI chat integration (OpenRouter)
- [ ] Blog / news section
- [ ] Contact form (backend)

---

## License

Private — © 2026 Azza Corporation. All rights reserved.