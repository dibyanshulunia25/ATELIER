# ATELIER // 05

An interactive **6-tab multi-studio showcase** built with Next.js 15, React Three Fiber, Three.js, Framer Motion, GSAP, and `shadcn/ui` community registries. Each tab renders a completely independent visual world—with its own 60-30-10 color palette, self-hosted typography pairing, layout architecture, and custom interactive 3D WebGL scene.

---

## The Six Studio Worlds

| Tab | Studio | Discipline & Aesthetic | Typography | 60-30-10 Palette | 3D WebGL Scene & Key Components |
|---|---|---|---|---|---|
| **01** | **KINETIX LABS** | Spatial Robotics · Swiss Brutalism | `Space Grotesk` + `JetBrains Mono` | `#F4F3EF` / `#111111` / `#FF4500` | Interactive LiDAR gyroscope & wireframe terrain, `@smoothui/number-flow` telemetry counters |
| **02** | **Vespera Acoustics** | Planar Audio · Editorial Luxury | `Instrument Serif` + `Plus Jakarta Sans` | `#0B0A09` / `#F7F2E9` / `#D4AF37` | Cursor-velocity planar soundstage mesh, `@cult-ui/fluted-glass`, `@cult-ui/shift-card` |
| **03** | **VERDANT BIO** | Mycelium Lab · Bio-Modernism | `Syne` + `Plus Jakarta Sans` | `#0E1A14` / `#EFECE6` / `#A3E635` | Custom GLSL cellular displacement shader, `@cult-ui/texture-overlay`, GSAP ScrollTrigger timeline |
| **04** | **CHRONO LEDGER** | ZK Treasury · Quantitative Terminal | `Space Grotesk` + `JetBrains Mono` | `#070B14` / `#F8FAFC` / `#38BDF8` | 3D cryptographic node-mesh globe, `@magicui/animated-beam` settlement pipeline |
| **05** | **SOLSTICE STUDIO** | Brutalist Light · Gallery Monograph | `Instrument Serif` + `JetBrains Mono` | `#EAE5DC` / `#1C1917` / `#C2410C` | Rotating concrete monolith with real-time solar azimuth shadow slider, `@motion-primitives/text-effect` |
| **06** | **KRYO // LABS** | Cryo Spatial · Full-Viewport 3D Corridor | `Space Grotesk` + `JetBrains Mono` | `#090C10` / `#E6EEF8` / `#38BDF8` | Bidirectional infinite-scroll 3D corridor across 4 waypoints, uneven hover-lifting igloo blocks with inner core glow, frosted-glass inspection dossier |

---

## Architecture & Key Decisions

- **Single Active WebGL Context:** [`WebGLCanvasShell.tsx`](src/components/shell/WebGLCanvasShell.tsx) mounts only the active tab's `<Canvas>` inside `<Suspense>` with `dpr={[1, 2]}`, `prefers-reduced-motion` static SVG fallbacks, and explicit Three.js geometry/material/renderer disposal on unmount to prevent WebGL context loss.
- **Dynamic Theme Engine:** Switching tabs via the floating bottom pill ([`FloatingSwitcher.tsx`](src/components/shell/FloatingSwitcher.tsx)) updates `data-theme="tab-1..6"` in [`globals.css`](src/app/globals.css) and syncs `?tab=1..6` in the URL.
- **Self-Hosted Typography:** All five typefaces (`Space Grotesk`, `JetBrains Mono`, `Instrument Serif`, `Plus Jakarta Sans`, `Syne`) are bundled locally via `@fontsource` in [`layout.tsx`](src/app/layout.tsx) for zero external font fetch failures.
- **Third-Party Registries:** [`components.json`](components.json) is configured with `@react-bits`, `@aceternity`, `@motion-primitives`, `@cult-ui`, `@magicui`, and `@smoothui`.

---

## Project Structure

```text
src/
├── app/
│   ├── globals.css                    # 6-tab CSS custom property themes & base tokens
│   ├── layout.tsx                     # Self-hosted @fontsource imports & metadata
│   └── page.tsx                       # Suspense boundary for URL-synced showcase
├── components/
│   ├── shell/
│   │   ├── AtelierShowcase.tsx        # Active tab router, URL sync & AnimatePresence
│   │   ├── FloatingSwitcher.tsx       # Spring layoutId bottom pill switcher
│   │   └── WebGLCanvasShell.tsx       # R3F Canvas lifecycle, disposal & reduced-motion
│   ├── tabs/
│   │   ├── tab1/                      # KinetixTab + KinetixHeroCanvas
│   │   ├── tab2/                      # VesperaTab + VesperaHeroCanvas
│   │   ├── tab3/                      # VerdantTab + VerdantHeroCanvas
│   │   ├── tab4/                      # ChronoTab + ChronoHeroCanvas
│   │   ├── tab5/                      # SolsticeTab + SolsticeHeroCanvas
│   │   ├── tab6/                      # IglooSpatialScene (Kryo // Labs 3D corridor)
│   │   └── IglooSpatialTab.tsx        # Kryo // Labs virtual-scroll HUD & dossier
│   ├── smoothui/                      # Installed @smoothui components
│   └── ui/                            # Installed shadcn, @cult-ui, @magicui, @motion-primitives
└── lib/
    ├── tabs.ts                        # Tab metadata & URL query parser
    └── utils.ts                       # cn() helper
```

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Run development server
npm run dev

# 3. Type-check and build for production
npx tsc --noEmit
npm run build
npm run start
```

Open any studio directly via query parameter:
- `http://localhost:3000?tab=1` — Kinetix Labs
- `http://localhost:3000?tab=2` — Vespera Acoustics
- `http://localhost:3000?tab=3` — Verdant Bio
- `http://localhost:3000?tab=4` — Chrono Ledger
- `http://localhost:3000?tab=5` — Solstice Studio
- `http://localhost:3000?tab=6` — Kryo // Labs
