# Tech Team Studio — Fixes & Changes Log

> Recorded: 2026-12-31  
> Scope: Full site audit remediation (DB fast-fail, Hero filter fix, Three.js deprecation, Next.js warnings, Accessibility, Theme controls across auth/dashboard/vault, React 19 effect cleanup, and ESLint fixes).

---

## 1. Critical Fix — Missing `MONGODB_URI` 10–15s Timeout Freeze

### Root Cause
No `.env` or `.env.local` file existed in the workspace root (`c:\tech team`). `connectToDatabase()` returned `null` when `MONGODB_URI` was unset, but Server Component loaders still executed Mongoose queries (`Project.countDocuments()`, `Project.find()`, `User.find()`, `Event.find()`), forcing Mongoose to buffer and time out after `10000ms` on every request (`/` > 10s, `/projects` 14.6s, `/team` 12.2s, `/events` 10.9s).

### Changes Applied
- Added `const conn = await connectToDatabase(); if (!conn) return ...` fast-fail guards in:
  - `src/app/(public)/page.tsx`
  - `src/app/(public)/projects/page.tsx` (also replaced unused `User` import with side-effect `import '@/models/User'` to keep populate schema registration intact)
  - `src/app/(public)/team/page.tsx`
  - `src/app/(public)/team/[id]/page.tsx` (both `generateMetadata` and `getMemberData`)
  - `src/app/(public)/events/page.tsx`
- Typed `globalThis.mongoose` properly in `src/lib/db.ts` (removed `@ts-ignore` comments and unused `e` catch variable).
- Added `.env.example` documenting the exact environment variables used by the app:
  - `MONGODB_URI`
  - `JWT_SECRET`
  - `VAULT_SECRET`
  - `EMERGENCY_EMAIL` / `EMERGENCY_PASSWORD`
  - `BREVO_API_KEY`

---

## 2. Hero `#liquid-wave-filter` Sticking / Jagged Distortion

### Root Cause
`src/components/organisms/LiquidTextHero.tsx` included `displacementScale` in the animation `useEffect` dependency array, restarting `requestAnimationFrame` on every tick and occasionally stalling mid-decay with the SVG displacement filter still active on `<h1>`.

### Changes Applied
- Moved animation state progression to mutable refs (`scaleRef`, `freqRef`) inside a single effect driven only by `[isHovered, prefersReducedMotion]`.
- Ensured smooth convergence to `0` so `filter: 'none'` restores crisp display typography once hover ends.
- Split the mobile Hero subtitle across clean semantic spans (`Student-Driven Studio` / `Build • Compete • Deliver`) to eliminate the orphan trailing bullet on `390×844` mobile viewports.
- Fixed `prefer-const` ESLint errors on `targetScale` and `targetFreq`.

---

## 3. Deprecation & Runtime Warnings Fixed

- **Three.js `THREE.Clock` deprecation** (`src/components/atoms/AeroShards.tsx`): Replaced `new THREE.Clock()` with `performance.now()` delta/elapsed timing.
- **Next.js `scroll-behavior: smooth` warning** (`src/app/layout.tsx`): Added `data-scroll-behavior="smooth"` to `<html>`.
- **Framer Motion `useScroll` container warning** (`src/app/(public)/layout.tsx`): Added `position: 'relative'` on `<main>`.
- **SVG `<circle> r` negative spring overshoot** (`src/components/atoms/SunMoonMorphIcon.tsx`): Earlier fixed by holding cutout circle `r={5.6}` constant and gliding only `cx`/`cy`.

---

## 4. Accessibility, Keyboard UX & Theme Switcher Coverage

- **`src/components/molecules/QuoteModal.tsx`**: Added `aria-label="Close inquiry modal"`, `Escape` key handler to dismiss modal, and removed unused icon imports (`Sparkles`, `DollarSign`, `Briefcase`).
- **`src/components/molecules/ProjectShowcaseModal.tsx`**: Added `aria-label="Close project details"`, `Escape` key handler, and removed unused icon imports (`Users`, `Sparkles`, `Layers`).
- **`src/app/login/page.tsx`**: Added `aria-label` + `aria-pressed` on the password show/hide button, added a compact `SunMoonMorphIcon` theme toggle in the top header row, and removed unused `Zap` / `AuthProvider` imports.
- **`src/app/dashboard/layout.tsx`**: Added `SunMoonMorphIcon` theme toggles in both the sidebar footer and mobile header, removed unused `AuthProvider` / `Zap` imports, and closed the mobile drawer on link click instead of inside `useEffect([pathname])`.
- **`src/app/vault/page.tsx`**: Added a `SunMoonMorphIcon` theme toggle next to `Store Secrets` and removed unused `AuthProvider` import.

---

## 5. Visual Polish

- **`src/app/globals.css`**: Deepened `.liquid-glass-pill` frosted opacity in Dark Mode (`rgba(14,19,34,0.94)` → `rgba(7,6,14,0.98)`) and Light Mode (`rgba(255,255,255,0.97)` → `rgba(248,250,252,0.95)`) to reduce underlying headline bleed-through while scrolling.

---

## 6. React 19 & ESLint Cleanup

- **`src/context/ThemeContext.tsx`**: Deferred initial state sync via `requestAnimationFrame` to satisfy `react-hooks/set-state-in-effect`.
- **`src/components/atoms/HelloPreloader.tsx`**: Deferred initial loading trigger via `requestAnimationFrame` with clean unmount cancellation.
- **`src/components/templates/LandingPageClient.tsx`**: Deferred initial `handleResize` call via `requestAnimationFrame`, derived `effectiveDisplay = value <= 0 ? 0 : display` without synchronous `setDisplay(0)` inside `useEffect`.
- **`src/app/api/auth/login/route.ts`** & **`src/app/api/vault/[projectId]/route.ts`**: Fixed `prefer-const` errors.
- Cleaned unused icon/component imports in `team/[id]/page.tsx`, `ProjectCard.tsx`, `EventCard.tsx`, `dashboard/page.tsx`, `dashboard/contact/page.tsx`, and `dashboard/profile/page.tsx`.

---

## 7. Previous Session Milestones (Summary)

- **Floating Liquid Theme Context** (`src/context/ThemeContext.tsx`): View Transitions radial `clip-path` wave + dual staggered `#EC170F` / `#0B3B9B` ripple rings + `localStorage` persistence + anti-FOUC inline script in `layout.tsx`.
- **Sun-to-Moon SVG Morph** (`src/components/atoms/SunMoonMorphIcon.tsx`): Mask-carved crescent moon, rotating/retracting sun rays, twinkling stars, strictly adhering to the `#07060E`, `#0E1322`, `#EC170F`, `#0B3B9B`, `#10B981`, `#F8FAFC` brand palette.
- **Immersive 3D WebGL Scene** (`src/components/3d/sceneBuilders.ts`, `src/components/atoms/AeroShards.tsx`): Single fixed Three.js canvas with procedural PMREM studio reflections, physical glass/crystal/metallic/liquid materials, instanced shards, additive particles, mouse-reactive lights, 7-chapter scroll choreography, `prefers-reduced-motion` support, and full GPU disposal.
- **Shimmer Skeleton Loading** (`src/components/atoms/Skeleton.tsx` + route `loading.tsx` files).
- **Selection Stacking** (`src/components/molecules/SelectionStack.tsx` — floating fanned card dock + side-by-side compare modal + stacked avatar member selector).
- **Hold to Confirm** (`src/components/atoms/HoldToConfirmButton.tsx` — replaced all native `confirm()` dialogs with tactile circular ring & sweeping progress bar confirmation).
- **Toast Notifications** (`src/context/ToastContext.tsx`).
- **Floating Morphing Navbar** (`src/components/organisms/Navbar.tsx`): Morphs into centered `.liquid-glass-pill` capsule on scroll with `layoutId` active indicator and responsive `01–07` sequential links.
- **Removed Floating Right-Edge Theme Dock**: Per user request, `FloatingThemeToggle.tsx` was deleted; the `SunMoonMorphIcon` toggle now lives cleanly in the Navbar, `/login`, `/dashboard/*`, and `/vault`.

---

## 8. Remaining Manual Step for Live Data

Create `c:\tech team\.env.local` using `.env.example` as a template and provide your real `MONGODB_URI` (plus `JWT_SECRET`, `VAULT_SECRET`, and `BREVO_API_KEY`). Once set, restart the dev server (`npm run dev`) so projects, team members, events, contact inquiries, and vault entries load from MongoDB.
