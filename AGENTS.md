# AGENTS.md — `elislab.dev` Landing & Project Registry

This repository is the root landing page and searchable project registry for **`elislab.dev`**, hosted on GitHub Pages with zero build step.

## File Map

- `index.html` — Search-first project registry portal.
- `downloads.html` — Cross-platform desktop releases page (macOS, Windows, Linux).
- `about.html` — About page for Eli's Lab (CS + ECE undergrad).
- `projects.js` — **Single source of truth** for `githubUrl`, `projects[]`, and `downloads[]`.
- `app.js` — Search & keyboard navigation, downloads rendering + GitHub Releases API hydration, and the persistent 2D background signal canvas.
- `styles.css` — Shared matte dark theme (`#09090b`, `Instrument Serif`, `IBM Plex Sans`, `IBM Plex Mono`).
- `CNAME` — Custom domain binding (`elislab.dev`) for GitHub Pages. **Do not remove or overwrite.**
- `favicon.svg` — Site icon.

---

## Adding a Project to the Registry

Edit `window.ELISLAB_CONFIG.projects` in `projects.js`. Each entry renders as a searchable tile on `index.html` and updates the live counts on `about.html`.

```js
{
  name: "Project Name",
  subdomain: "slug.elislab.dev",
  url: "https://slug.elislab.dev",
  repo: "owner/repo",                  // GitHub icon links to https://github.com/owner/repo
  aboutUrl: "https://slug.elislab.dev/about", // "?" icon links here (or any custom landing/README URL)
  status: "live",                      // "live" | "wip" | "archived"
  category: "systems",                 // Short lowercase label indexed by search
  icon: "cpu",                         // Fallback monochrome icon (see below)
  logo: "/assets/logos/slug.png",      // Optional imported project logo (PNG/SVG)
  tags: ["tag1", "tag2", "tag3"],      // Indexed by search (not cluttering the tile UI)
  summary: "Very short one-line description.", // Keep under ~55 chars so tiles stay uniform
}
```

### Available Icons (`ICONS` in `app.js`)
`app`, `ray`, `automata`, `matrix`, `cpu`, `network`, `wave`, `diff`, `doc`

If a project needs a new icon, add a 20×20 stroke-based monochrome SVG entry to `ICONS` in `app.js`.

---

## Adding Desktop Releases (`downloads.html`)

Edit `window.ELISLAB_CONFIG.downloads` in `projects.js`:

```js
{
  name: "App Name",
  repo: "owner/repo",        // Pulls from https://github.com/owner/repo/releases/latest
  version: "v1.0.0",         // Fallback if GitHub API is unreachable
  updated: "Dec 2026",       // Fallback date
  icon: "app",
  summary: "Short description of the desktop app.",
  builds: [
    { os: "macos",   label: "macOS",   arch: "Apple Silicon", format: ".dmg",      size: "18 MB", asset: "App-arm64.dmg" },
    { os: "macos",   label: "macOS",   arch: "Intel x64",     format: ".dmg",      size: "19 MB", asset: "App-x64.dmg" },
    { os: "windows", label: "Windows", arch: "x64 Installer", format: ".exe",      size: "21 MB", asset: "App-Setup-x64.exe" },
    { os: "linux",   label: "Linux",   arch: "x86_64",        format: ".AppImage", size: "22 MB", asset: "App-x86_64.AppImage" },
    { os: "linux",   label: "Linux",   arch: "Debian/Ubuntu", format: ".deb",      size: "17 MB", asset: "app_amd64.deb" },
  ],
}
```

### How GitHub Releases Integration Works
1. Each build button defaults to:
   `https://github.com/<repo>/releases/latest/download/<asset>`
   (or `build.url` if an explicit URL is provided).
2. When `repo` is a real repository (does not start with `your-gh-username/`), `app.js` automatically fetches `https://api.github.com/repos/<repo>/releases/latest` at runtime to hydrate the latest tag, publish date, file sizes, and exact `browser_download_url` for matching assets (matching by `asset` filename first, then by `format` extension).
3. Keep release asset filenames consistent across releases so `latest/download/<asset>` links always work even if the GitHub API is rate-limited.

---

## Deploying a New `*.elislab.dev` Project on GitHub Pages

When deploying a new project to `<slug>.elislab.dev`:

1. **DNS (at registrar for `elislab.dev`)**
   - Add a `CNAME` record:
     - **Host / Name**: `<slug>`
     - **Target / Value**: `ESAK9781.github.io`
   - *(For the root domain `elislab.dev` itself, point apex `A` records to GitHub Pages IPs `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` and keep the `CNAME` file in this repo set to `elislab.dev`.)*

2. **Project Repository Setup**
   - Include a `CNAME` file containing `<slug>.elislab.dev` in the published output:
     - Plain static repo: place `CNAME` at the repo root (or `docs/CNAME`).
     - Vite / React / SPA: place `CNAME` in `public/CNAME` so it is copied into `dist/`.
   - In the project's GitHub repo: **Settings → Pages** → select source (branch or GitHub Actions), set Custom Domain to `<slug>.elislab.dev`, and enable **Enforce HTTPS** once DNS propagates.
   - **Routing standard**: If the project has a web app, serve the web app directly at the base root (`https://<slug>.elislab.dev/`) so users can type the short subdomain directly, and host its about/landing page at `/about` (or set `aboutUrl` in `projects.js` to its README/docs URL). Desktop-only or static content sites stay at `/`.

3. **Register Here**
   - Add the project entry to `projects.js` (and `downloads` if it ships desktop binaries via GitHub Releases).

---

## Development & Guardrails

- **No build step / `file://` compatible**: Keep scripts as standard `<script defer>` files (no ES module imports that break over `file://`).
- **Verify JS syntax** after edits:
  ```bash
  node --check projects.js && node --check app.js
  ```
- **Visual restraint**: Preserve the matte carbon theme (`#09090b`), compact 3-column tile density, autofocus search bar, and low-compute (~30fps) persistent background signal canvas. Avoid adding heavy animations or marketing filler.
