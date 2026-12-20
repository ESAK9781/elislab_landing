/**
 * elislab.dev — Project & Desktop Releases Registry
 * See AGENTS.md for full field documentation and deployment instructions.
 */

window.ELISLAB_CONFIG = {
  // Personal GitHub profile URL (used by the "gh" nav link & About page)
  githubUrl: "https://github.com/ESAK9781",

  // Web projects indexed on /
  projects: [
    {
      name: "MFR Studio",
      subdomain: "mfr.elislab.dev",
      url: "https://mfr.elislab.dev",
      repo: "ESAK9781/mfr-studio",
      aboutUrl: "https://mfr.elislab.dev/about",
      status: "live",
      category: "writing",
      icon: "doc",
      logo: "/assets/logos/mfr-studio.png",
      tags: ["mfr", "memo", "air force", "afh 33-337", "rust", "wasm", "desktop"],
      summary: "Air Force MFR & official memo editor per AFH 33-337.",
    },
    {
      name: "adobesucks",
      subdomain: "pdf.elislab.dev",
      url: "https://pdf.elislab.dev",
      repo: "ESAK9781/adobesucks",
      aboutUrl: "https://pdf.elislab.dev/about",
      status: "live",
      category: "pdf",
      icon: "app",
      logo: "/assets/logos/adobesucks.png",
      tags: ["pdf", "drm", "xfa", "rust", "wasm", "cli", "editor", "local"],
      summary: "Local Rust & WASM PDF editor — strip locks, XFA & DRM.",
    },
    {
      name: "Closet",
      subdomain: "closet.elislab.dev",
      url: "https://closet.elislab.dev",
      repo: "ESAK9781/closet",
      aboutUrl: "https://closet.elislab.dev",
      status: "live",
      category: "desktop",
      icon: "app",
      logo: "/assets/logos/closet.png",
      tags: ["form 10", "form 174", "signatures", "tracker", "electron", "desktop"],
      summary: "Reads Form 10s & 174s, tracks signatures & Conduct Log rows.",
    },
    {
      name: "ECE 321",
      subdomain: "ece321.elislab.dev",
      url: "https://ece321.elislab.dev",
      repo: "ESAK9781/ece321-course-site",
      aboutUrl: "https://ece321.elislab.dev",
      status: "live",
      category: "ece",
      icon: "wave",
      logo: "/assets/logos/ece321.svg",
      tags: ["ece", "electronics", "mosfet", "bjt", "cmos", "study", "course"],
      summary: "ECE 321 Electronics I guides, study sessions & reference.",
    },
  ],

  // Cross-platform desktop releases shown on /downloads (GitHub Releases)
  downloads: [
    {
      name: "MFR Studio",
      repo: "ESAK9781/mfr-studio",
      version: "v0.1.1",
      updated: "Dec 2026",
      icon: "doc",
      logo: "/assets/logos/mfr-studio.png",
      summary: "Native desktop Air Force memorandum editor (AFH 33-337) with live PDF preview and auto-updates.",
      builds: [
        { os: "macos", label: "macOS", arch: "Universal Installer", format: ".pkg", asset: "MFR-Studio-macos-universal.pkg" },
        { os: "windows", label: "Windows", arch: "x64 Installer", format: ".exe", asset: "MFR-Studio-windows-x64-setup.exe" },
        { os: "linux", label: "Linux", arch: "Debian / Ubuntu", format: ".deb", asset: "MFR-Studio-linux-x64.deb" },
        { os: "linux", label: "Linux", arch: "x86_64 Portable", format: ".tar.gz", asset: "MFR-Studio-linux-x64.tar.gz" },
      ],
    },
    {
      name: "Closet",
      repo: "ESAK9781/closet",
      version: "v2.4.0",
      updated: "Nov 2026",
      icon: "app",
      logo: "/assets/logos/closet.png",
      summary: "Desktop app that reads AFCW Form 10s & AF Form 174s, tracks signatures, and exports Conduct Log rows.",
      builds: [
        { os: "macos", label: "macOS", arch: "Apple Silicon", format: ".dmg", size: "146.7 MB", asset: "closet-mac-arm64.dmg" },
        { os: "macos", label: "macOS", arch: "Intel x64", format: ".dmg", size: "151.2 MB", asset: "closet-mac-x64.dmg" },
        { os: "windows", label: "Windows", arch: "x64 Installer", format: ".exe", size: "124.8 MB", asset: "closet-setup.exe" },
        { os: "windows", label: "Windows", arch: "x64 Portable", format: ".exe", size: "124.5 MB", asset: "closet-portable.exe" },
        { os: "linux", label: "Linux", arch: "x86_64", format: ".AppImage", size: "154.5 MB", asset: "closet-linux-x86_64.AppImage" },
        { os: "linux", label: "Linux", arch: "Debian / Ubuntu", format: ".deb", size: "123.0 MB", asset: "closet-linux-amd64.deb" },
      ],
    },
    {
      name: "adobesucks",
      repo: "ESAK9781/adobesucks",
      unreleased: true,
      webUrl: "https://pdf.elislab.dev",
      version: "v0.2.0",
      updated: "Dec 2026",
      icon: "app",
      logo: "/assets/logos/adobesucks.png",
      summary: "Native Rust PDF editor & headless CLI — strip locks, nuke DRM, convert XFA, and flatten Portfolios.",
      builds: [
        { os: "macos", label: "macOS", arch: "Apple Silicon Installer", format: ".pkg", asset: "adobesucks-macos-arm64.pkg" },
        { os: "macos", label: "macOS", arch: "Intel x64 Installer", format: ".pkg", asset: "adobesucks-macos-x86_64.pkg" },
        { os: "windows", label: "Windows", arch: "x64 Installer", format: ".exe", asset: "adobesucks-windows-x86_64-setup.exe" },
        { os: "linux", label: "Linux", arch: "x86_64 Installer", format: ".run", asset: "adobesucks-linux-x86_64.run" },
        { os: "linux", label: "Linux", arch: "x86_64 Portable", format: ".tar.gz", asset: "adobesucks-linux-x86_64.tar.gz" },
      ],
    },
  ],
};
