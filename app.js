/* ==========================================================================
   elislab.dev — Registry Search, About Stats & Lightweight Background Waves
   ========================================================================== */

(function () {
  "use strict";

  // Clean trailing .html from address bar on hosted origins (keeps file:// working)
  if (window.location.protocol !== "file:" && window.history && window.history.replaceState) {
    const p = window.location.pathname;
    if (p === "/index.html") {
      window.history.replaceState(null, "", "/" + window.location.search + window.location.hash);
    } else if (p.endsWith(".html") && p !== "/404.html") {
      window.history.replaceState(null, "", p.slice(0, -5) + window.location.search + window.location.hash);
    }
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const config = window.ELISLAB_CONFIG || { githubUrl: "https://github.com/ESAK9781", projects: [] };
  const projects = Array.isArray(config.projects) ? config.projects : [];

  // 404 missing path readout & quick "/" shortcut back to registry
  const missingPathEl = document.getElementById("missing-path");
  if (missingPathEl) {
    const host = window.location.host || "elislab.dev";
    missingPathEl.textContent = `${host}${window.location.pathname || "/"}`;
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        window.location.href = "/";
      }
    });
  }

  // Footer year & GitHub nav links
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  if (config.githubUrl) {
    document.querySelectorAll("[data-gh-link]").forEach((el) => {
      el.href = config.githubUrl;
    });
  }

  // --------------------------------------------------------------------------
  // About Page Dynamic Stats & Links
  // --------------------------------------------------------------------------
  const aboutTotal = document.getElementById("about-total");
  const aboutLive = document.getElementById("about-live");
  const aboutWip = document.getElementById("about-wip");
  const aboutGithub = document.getElementById("about-github");

  if (aboutTotal) aboutTotal.textContent = String(projects.length);
  if (aboutLive) aboutLive.textContent = String(projects.filter((p) => p.status === "live").length);
  if (aboutWip) aboutWip.textContent = String(projects.filter((p) => p.status === "wip").length);
  if (aboutGithub && config.githubUrl) aboutGithub.href = config.githubUrl;

  // --------------------------------------------------------------------------
  // Search Portal (index.html)
  // --------------------------------------------------------------------------
  const inputEl = document.getElementById("search-input");
  const clearBtn = document.getElementById("search-clear");
  const kbdEl = document.getElementById("search-kbd");
  const countEl = document.getElementById("results-count");
  const listEl = document.getElementById("project-list");

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function highlight(text, terms) {
    const safe = escapeHtml(text);
    if (!terms.length) return safe;
    const pattern = new RegExp(`(${terms.map(escapeRegex).join("|")})`, "gi");
    return safe.replace(pattern, "<mark>$1</mark>");
  }

  function scoreProject(project, terms) {
    if (!terms.length) return 1;
    const name = (project.name || "").toLowerCase();
    const subdomain = (project.subdomain || "").toLowerCase();
    const category = (project.category || "").toLowerCase();
    const summary = (project.summary || "").toLowerCase();
    const tags = (project.tags || []).join(" ").toLowerCase();
    const haystack = `${name} ${subdomain} ${category} ${tags} ${summary}`;

    let score = 0;
    for (const term of terms) {
      if (!haystack.includes(term)) return 0;
      if (name.startsWith(term)) score += 10;
      else if (name.includes(term)) score += 6;
      if (subdomain.includes(term)) score += 5;
      if (category.includes(term) || tags.includes(term)) score += 3;
      if (summary.includes(term)) score += 1;
    }
    return score;
  }

  const ICONS = {
    app: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="11" y="3" width="6" height="6" rx="1.5"/><rect x="3" y="11" width="6" height="6" rx="1.5"/><rect x="11" y="11" width="6" height="6" rx="1.5"/></svg>`,
    ray: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="3"/><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4"/></svg>`,
    automata: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="10" r="2.5"/><circle cx="14.5" cy="10" r="2.5"/><path d="M8 10h4M10.5 8l1.7 2-1.7 2"/></svg>`,
    matrix: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 3.5H3.5v13h2M14.5 3.5h2v13h-2"/><circle cx="7.8" cy="7.5" r="0.9" fill="currentColor"/><circle cx="12.2" cy="7.5" r="0.9" fill="currentColor"/><circle cx="7.8" cy="12.5" r="0.9" fill="currentColor"/><circle cx="12.2" cy="12.5" r="0.9" fill="currentColor"/></svg>`,
    cpu: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="5" width="10" height="10" rx="1.5"/><path d="M8 2.5V5M12 2.5V5M8 15v2.5M12 15v2.5M2.5 8H5M2.5 12H5M15 8h2.5M15 12h2.5"/></svg>`,
    network: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="4.5" r="2"/><circle cx="4.5" cy="15" r="2"/><circle cx="15.5" cy="15" r="2"/><path d="M9 6.3L5.6 13.2M11 6.3l3.4 6.9M6.5 15h7"/></svg>`,
    wave: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 10c2 0 2.8-5.5 4.5-5.5S9.5 15.5 11.5 15.5 14 7 15.5 7c1 0 1.4 3 2 3"/></svg>`,
    diff: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5v13M4.5 7.5h3M6 6v3M12.5 12.5h3"/></svg>`,
    doc: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3.5h6.5L15 7v9.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-12a1 1 0 0 1 1-1z"/><path d="M11.5 3.5V7H15M7 10.5h6M7 13.5h4"/></svg>`,
  };

  const GITHUB_ICON = `<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>`;
  const HELP_ICON = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="6.25"/><path d="M6.2 6.2a1.85 1.85 0 0 1 3.58.65c0 1.2-1.78 1.55-1.78 2.55"/><circle cx="8" cy="11.65" r="0.45" fill="currentColor" stroke="none"/></svg>`;

  function renderIconBadge(item) {
    if (item.logo) {
      const isSvg = item.logo.toLowerCase().endsWith(".svg");
      return `<span class="tile-icon${isSvg ? " is-svg-logo" : ""}" aria-hidden="true"><img src="${escapeHtml(item.logo)}" alt="" loading="lazy" decoding="async"></span>`;
    }
    const iconSvg = ICONS[item.icon] || ICONS.app;
    return `<span class="tile-icon" aria-hidden="true">${iconSvg}</span>`;
  }

  if (inputEl && listEl) {
    let currentMatches = [];
    let selectedIndex = 0;

    function updateSelection() {
      const rows = listEl.querySelectorAll(".project-row");
      rows.forEach((row, idx) => {
        const active = idx === selectedIndex;
        row.classList.toggle("is-selected", active);
        row.setAttribute("aria-selected", active ? "true" : "false");
        if (active) {
          row.scrollIntoView({ block: "nearest" });
        }
      });
    }

    function renderResults() {
      const raw = inputEl.value.trim();
      const terms = raw ? raw.toLowerCase().split(/\s+/).filter(Boolean) : [];

      if (clearBtn) clearBtn.hidden = raw.length === 0;
      if (kbdEl) kbdEl.hidden = raw.length > 0;

      currentMatches = projects
        .map((project) => ({ project, score: scoreProject(project, terms) }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((entry) => entry.project);

      selectedIndex = 0;

      if (countEl) {
        if (!terms.length) {
          countEl.textContent = `${currentMatches.length} projects`;
        } else {
          countEl.textContent = `${currentMatches.length} of ${projects.length} matching`;
        }
      }

      listEl.innerHTML = "";

      if (currentMatches.length === 0) {
        const li = document.createElement("li");
        li.className = "empty-state mono";
        li.textContent = raw
          ? `No projects matching "${raw}"`
          : "No projects registered yet.";
        listEl.appendChild(li);
        return;
      }

      currentMatches.forEach((project, idx) => {
        const li = document.createElement("li");
        li.className = "project-item";
        const status = project.status || "wip";
        const repoUrl = project.repoUrl || (project.repo ? `https://github.com/${project.repo}` : config.githubUrl || "https://github.com");
        const aboutUrl = project.aboutUrl || `${String(project.url || "").replace(/\/$/, "")}/about`;

        li.innerHTML = `
          <div
            class="project-row${idx === selectedIndex ? " is-selected" : ""}"
            role="option"
            aria-selected="${idx === selectedIndex ? "true" : "false"}"
          >
            <div class="tile-top">
              ${renderIconBadge(project)}
              <span class="tile-right">
                <span class="status-dot status-${escapeHtml(status)}" title="${escapeHtml(status)}" aria-label="${escapeHtml(status)}"></span>
                <a
                  class="tile-action-btn"
                  href="${escapeHtml(repoUrl)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Codebase on GitHub"
                  aria-label="${escapeHtml(project.name)} GitHub repository"
                >${GITHUB_ICON}</a>
                <a
                  class="tile-action-btn"
                  href="${escapeHtml(aboutUrl)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="About ${escapeHtml(project.name)}"
                  aria-label="About ${escapeHtml(project.name)}"
                >${HELP_ICON}</a>
              </span>
            </div>
            <a
              class="tile-primary-link"
              href="${escapeHtml(project.url)}"
              target="_blank"
              rel="noopener noreferrer"
            >
              <div class="row-name">${highlight(project.name, terms)}</div>
              <span class="row-subdomain mono">${highlight(project.subdomain, terms)}</span>
              <p class="row-summary">${highlight(project.summary || "", terms)}</p>
            </a>
          </div>
        `;

        const row = li.querySelector(".project-row");
        row.addEventListener("pointerenter", () => {
          selectedIndex = idx;
          updateSelection();
        });

        listEl.appendChild(li);
      });
    }

    inputEl.addEventListener("input", renderResults);

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        inputEl.value = "";
        renderResults();
        inputEl.focus();
      });
    }

    document.addEventListener("keydown", (e) => {
      const isMetaK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k";
      const isSlash = e.key === "/" && document.activeElement !== inputEl;

      if (isMetaK || isSlash) {
        e.preventDefault();
        inputEl.focus();
        inputEl.select();
        return;
      }

      if (e.key === "Escape") {
        if (inputEl.value) {
          inputEl.value = "";
          renderResults();
        } else if (document.activeElement === inputEl) {
          inputEl.blur();
        }
        return;
      }

      if (!currentMatches.length) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        selectedIndex = (selectedIndex + 1) % currentMatches.length;
        updateSelection();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        selectedIndex = (selectedIndex - 1 + currentMatches.length) % currentMatches.length;
        updateSelection();
      } else if (e.key === "Enter") {
        const activeTag = document.activeElement ? document.activeElement.tagName : "";
        if (activeTag === "A" || activeTag === "BUTTON") return;
        const target = currentMatches[selectedIndex] || currentMatches[0];
        if (target && target.url) {
          e.preventDefault();
          window.open(target.url, "_blank", "noopener,noreferrer");
        }
      }
    });

    renderResults();
    inputEl.focus({ preventScroll: true });
  }

  // --------------------------------------------------------------------------
  // Downloads Page (downloads.html) — GitHub Releases + OS Detection
  // --------------------------------------------------------------------------
  const downloadsListEl = document.getElementById("downloads-list");
  const detectedOsEl = document.getElementById("detected-os");

  function detectOS() {
    const ua = (navigator.userAgent || "").toLowerCase();
    const plat = (navigator.platform || "").toLowerCase();
    if (ua.includes("android")) return "android";
    if (plat.includes("mac") || ua.includes("mac os")) return "macos";
    if (plat.includes("win") || ua.includes("windows")) return "windows";
    if (plat.includes("linux") || ua.includes("linux")) return "linux";
    return null;
  }

  function formatBytes(bytes) {
    if (!bytes || typeof bytes !== "number") return "";
    const mb = bytes / (1024 * 1024);
    return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
  }

  function getBuildUrl(item, build) {
    if (build.url) return build.url;
    if (item.repo && build.asset) {
      return `https://github.com/${item.repo}/releases/latest/download/${encodeURIComponent(build.asset)}`;
    }
    return item.repo ? `https://github.com/${item.repo}/releases/latest` : "#";
  }

  function getReleasesUrl(item) {
    if (item.releasesUrl) return item.releasesUrl;
    if (item.repo) {
      return item.unreleased
        ? `https://github.com/${item.repo}/releases`
        : `https://github.com/${item.repo}/releases/latest`;
    }
    return config.githubUrl || "https://github.com";
  }

  if (downloadsListEl) {
    const downloads = Array.isArray(config.downloads)
      ? config.downloads.map((d) => ({
          ...d,
          builds: (d.builds || []).map((b) => ({ ...b })),
        }))
      : [];
    const userOS = detectOS();
    let activeOS = "all";

    const OS_NAMES = { macos: "macOS", windows: "Windows", linux: "Linux", android: "Android" };
    if (detectedOsEl && userOS) {
      detectedOsEl.textContent = `detected: ${OS_NAMES[userOS]}`;
    }

    function renderDownloads() {
      downloadsListEl.innerHTML = "";

      downloads.forEach((item) => {
        const visibleBuilds =
          activeOS === "all"
            ? item.builds
            : item.builds.filter((b) => b.os === activeOS);

        if (!visibleBuilds.length) return;

        const card = document.createElement("article");
        card.className = "release-card";

        const buildsHtml = visibleBuilds
          .map((b) => {
            const recommended = userOS && b.os === userOS && activeOS === "all";
            const href = getBuildUrl(item, b);
            return `
              <a
                class="build-btn${recommended ? " is-recommended" : ""}"
                href="${escapeHtml(href)}"
                target="_blank"
                rel="noopener noreferrer"
                download
              >
                <span class="build-left">
                  <span class="build-os">${escapeHtml(b.label)}</span>
                  <span class="build-arch mono">${escapeHtml(b.arch || "")}</span>
                </span>
                <span class="build-right mono">
                  <span class="build-format">${escapeHtml(b.format || "")}</span>
                  ${b.size ? `<span class="build-size">${escapeHtml(b.size)}</span>` : ""}
                </span>
              </a>
            `;
          })
          .join("");

        const bodyHtml = item.unreleased
          ? `<div class="release-pending mono">
               <span>No desktop release published on GitHub yet.</span>
               <span class="release-pending-links">
                 ${item.webUrl ? `<a href="${escapeHtml(item.webUrl)}" target="_blank" rel="noopener noreferrer">open web app &#8599;</a>` : ""}
                 <a href="https://github.com/${escapeHtml(item.repo)}" target="_blank" rel="noopener noreferrer">build from source &#8599;</a>
               </span>
             </div>`
          : `<div class="builds-grid">${buildsHtml}</div>`;

        card.innerHTML = `
          <div class="release-head">
            <div class="release-title-wrap">
              ${renderIconBadge(item)}
              <div>
                <div class="release-name-row">
                  <h2 class="release-name">${escapeHtml(item.name)}</h2>
                  ${item.version ? `<span class="release-version${item.unreleased ? " is-pending" : ""} mono">${escapeHtml(item.version)}</span>` : ""}
                  ${item.updated ? `<span class="release-date mono">${escapeHtml(item.updated)}</span>` : ""}
                </div>
                <p class="release-summary">${escapeHtml(item.summary || "")}</p>
              </div>
            </div>
            <a class="release-link mono" href="${escapeHtml(getReleasesUrl(item))}" target="_blank" rel="noopener noreferrer">
              gh releases &#8599;
            </a>
          </div>
          ${bodyHtml}
        `;

        downloadsListEl.appendChild(card);
      });

      if (!downloadsListEl.children.length) {
        const empty = document.createElement("p");
        empty.className = "empty-state mono";
        empty.textContent = downloads.length
          ? "No builds listed for this platform yet."
          : "No desktop releases published yet.";
        downloadsListEl.appendChild(empty);
      }
    }

    // Hydrate from live GitHub Releases API for real (non-placeholder) repos
    downloads.forEach((item) => {
      if (!item.repo || item.repo.startsWith("your-gh-username/")) return;
      fetch(`https://api.github.com/repos/${item.repo}/releases/latest`, {
        headers: { Accept: "application/vnd.github+json" },
      })
        .then((res) => {
          if (res.status === 404) {
            item.unreleased = true;
            item.version = "unreleased";
            item.updated = "No release yet";
            renderDownloads();
            return null;
          }
          return res.ok ? res.json() : null;
        })
        .then((release) => {
          if (!release) return;
          item.unreleased = false;
          if (release.tag_name) item.version = release.tag_name;
          if (release.published_at) {
            const d = new Date(release.published_at);
            item.updated = d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
          }
          if (release.html_url) item.releasesUrl = release.html_url;
          if (Array.isArray(release.assets) && release.assets.length) {
            item.builds.forEach((b) => {
              const exact = b.asset
                ? release.assets.find((a) => a.name.toLowerCase() === b.asset.toLowerCase())
                : null;
              const match =
                exact ||
                (b.format
                  ? release.assets.find((a) => a.name.toLowerCase().endsWith(b.format.toLowerCase()))
                  : null);
              if (match) {
                b.url = match.browser_download_url;
                b.size = formatBytes(match.size) || b.size;
              }
            });
          }
          renderDownloads();
        })
        .catch(() => {});
    });

    const tabs = document.querySelectorAll(".platform-tab");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        tabs.forEach((t) => {
          t.classList.remove("is-active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("is-active");
        tab.setAttribute("aria-selected", "true");
        activeOS = tab.dataset.os || "all";
        renderDownloads();
      });
    });

    renderDownloads();
  }

  // --------------------------------------------------------------------------
  // Simple, Low-Compute 2D Orthogonal Signal Grid (#bg-canvas)
  // Crisp horizontal & vertical signal pulses routing on a faint grid (~30fps)
  // --------------------------------------------------------------------------
  const bgCanvas = document.getElementById("bg-canvas");
  if (!bgCanvas) return;

  const ctx = bgCanvas.getContext("2d", { alpha: true });
  const GRID = 56;
  const DIRS = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  let width = 0;
  let height = 0;
  let cols = 0;
  let rows = 0;
  let signals = [];

  function spawnSignal(isAccent) {
    const dir = DIRS[Math.floor(Math.random() * DIRS.length)];
    const gx = Math.floor(Math.random() * Math.max(1, cols));
    const gy = Math.floor(Math.random() * Math.max(1, rows));
    return {
      x: gx * GRID,
      y: gy * GRID,
      dx: dir[0],
      dy: dir[1],
      speed: isAccent ? 2.4 : 1.9,
      maxTrail: isAccent ? 30 : 24,
      trail: [{ x: gx * GRID, y: gy * GRID }],
      accent: isAccent,
    };
  }

  const STATE_KEY = "elislab_bg_signals_v1";
  const WIN_PREFIX = "ELISLAB_BG:";

  function loadSignalState() {
    try {
      let raw = null;
      try {
        raw = sessionStorage.getItem(STATE_KEY);
      } catch (_) {}
      if (!raw && typeof window.name === "string" && window.name.startsWith(WIN_PREFIX)) {
        raw = window.name.slice(WIN_PREFIX.length);
      }
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.signals) || !parsed.signals.length) return null;
      if (Date.now() - (parsed.ts || 0) > 15000) return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function saveSignalState() {
    if (!signals.length) return;
    try {
      const payload = JSON.stringify({
        ts: Date.now(),
        signals,
      });
      try {
        sessionStorage.setItem(STATE_KEY, payload);
      } catch (_) {}
      window.name = WIN_PREFIX + payload;
    } catch (_) {}
  }

  function resize(preserve) {
    width = window.innerWidth;
    height = window.innerHeight;
    bgCanvas.width = width;
    bgCanvas.height = height;
    cols = Math.ceil(width / GRID) + 1;
    rows = Math.ceil(height / GRID) + 1;

    if (preserve && signals.length) return;

    const saved = !preserve ? loadSignalState() : null;
    if (saved) {
      signals = saved.signals;
      // Fast-forward slightly for navigation load latency so motion feels continuous
      const elapsedFrames = Math.min(12, Math.round((Date.now() - saved.ts) / FRAME_INTERVAL));
      for (let f = 0; f < elapsedFrames; f++) {
        for (let i = 0; i < signals.length; i++) stepSignal(signals[i]);
      }
      return;
    }

    const count = Math.max(7, Math.min(12, Math.floor((width * height) / 140000)));
    signals = [];
    for (let i = 0; i < count; i++) {
      signals.push(spawnSignal(i % 3 === 0));
    }
  }

  function stepSignal(s) {
    s.x += s.dx * s.speed;
    s.y += s.dy * s.speed;

    // Snap and optionally make a clean 90-degree turn at grid intersections
    const onX = Math.abs(s.x % GRID) < s.speed;
    const onY = Math.abs(s.y % GRID) < s.speed;
    if (onX && onY && Math.random() < 0.28) {
      s.x = Math.round(s.x / GRID) * GRID;
      s.y = Math.round(s.y / GRID) * GRID;
      if (s.dx !== 0) {
        s.dx = 0;
        s.dy = Math.random() < 0.5 ? 1 : -1;
      } else {
        s.dy = 0;
        s.dx = Math.random() < 0.5 ? 1 : -1;
      }
    }

    // Wrap cleanly when leaving viewport
    if (s.x < -GRID || s.x > width + GRID || s.y < -GRID || s.y > height + GRID) {
      const fresh = spawnSignal(s.accent);
      s.x = fresh.x;
      s.y = fresh.y;
      s.dx = fresh.dx;
      s.dy = fresh.dy;
      s.trail = fresh.trail;
      return;
    }

    s.trail.push({ x: s.x, y: s.y });
    if (s.trail.length > s.maxTrail) {
      s.trail.shift();
    }
  }

  let lastFrame = 0;
  let rafId = null;
  const FRAME_INTERVAL = 1000 / 30; // ~30fps cap for low CPU usage

  function drawFrame(now) {
    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(drawFrame);
      if (now - lastFrame < FRAME_INTERVAL) return;
      lastFrame = now;
    }

    ctx.clearRect(0, 0, width, height);

    // Faint structural 2D grid hairlines
    ctx.strokeStyle = "rgba(242, 241, 236, 0.032)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= width; x += GRID) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
    }
    for (let y = 0; y <= height; y += GRID) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }
    ctx.stroke();

    // Draw crisp 2D routing signals
    for (let i = 0; i < signals.length; i++) {
      const s = signals[i];
      if (!prefersReducedMotion) stepSignal(s);

      const pts = s.trail;
      if (pts.length < 2) continue;

      const head = pts[pts.length - 1];
      const tail = pts[0];
      const grad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
      if (s.accent) {
        grad.addColorStop(0, "rgba(79, 209, 165, 0)");
        grad.addColorStop(1, "rgba(79, 209, 165, 0.58)");
      } else {
        grad.addColorStop(0, "rgba(242, 241, 236, 0)");
        grad.addColorStop(1, "rgba(242, 241, 236, 0.34)");
      }

      ctx.strokeStyle = grad;
      ctx.lineWidth = s.accent ? 1.5 : 1.25;
      ctx.beginPath();
      ctx.moveTo(pts[0].x + 0.5, pts[0].y + 0.5);
      for (let j = 1; j < pts.length; j++) {
        ctx.lineTo(pts[j].x + 0.5, pts[j].y + 0.5);
      }
      ctx.stroke();

      // Crisp leading pulse dot
      ctx.fillStyle = s.accent ? "rgba(79, 209, 165, 0.92)" : "rgba(242, 241, 236, 0.72)";
      ctx.beginPath();
      ctx.arc(head.x + 0.5, head.y + 0.5, s.accent ? 2.2 : 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  resize(false);
  drawFrame(0);

  // Persist signal positions right before navigating between pages
  window.addEventListener("pagehide", saveSignalState);
  window.addEventListener("beforeunload", saveSignalState);
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[href]");
    if (link && !link.target) saveSignalState();
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize(true);
      if (prefersReducedMotion) drawFrame(0);
    }, 180);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !prefersReducedMotion && !rafId) {
      lastFrame = 0;
      rafId = requestAnimationFrame(drawFrame);
    }
  });
})();
