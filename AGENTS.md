# AGENTS.md — Crew Base App (GymMane Reverse-Engineer & Expo Port)

## 1. Mission & Phase 1 Scope
- **Objective:** Reverse-engineer the cloned `GymMane` repository in this workspace and rebuild its **complete UI/UX** and a **workable offline-first local backend** in **React Native (Expo + TypeScript)**.
- **Strict Scope (Phase 1):** Do **NOT** invent or implement custom Crew features yet (no friend pools, no ELO leagues, no Spotify/YouTube Music, no anonymous wall, no AI camera scanner). Focus solely on faithfully replicating GymMane's screens, interactions, and flows using our design system so it is investor-demo ready.
- **Reference Repo Rule:** Keep the cloned `GymMane` folder completely untouched as a read-only reference. Build the new Expo application in `./app` (or the designated root directory).
- **Licensing Hygiene:** Treat `GymMane` (GPL-3.0) strictly as an architectural/UX reference—rewrite logic cleanly in TypeScript/React Native.

---

## 2. Mandatory Workflow & Documentation Files
Before writing any React Native UI code, generate and maintain these workspace docs so all decisions remain consistent across sessions:

1. **`docs/REVERSE_ENGINEER_SPEC.md`**
   - Complete screen-by-screen navigation map (Today/Home, Body Map, Live Session, Progress/Stats, Exercises Library, Places, Routines/Plans, Journal, Calculators, Body Measurements/Photos, Settings).
   - Every local data model, field, enum, and relationship extracted from the cloned `GymMane` repo.
   - Micro-interactions (rest timer, plates-per-side calculator, left/right unilateral sets, swap exercise, streak calculation, auto-progression hints).
   - Inventory of local assets (exercise JSON/data, SVG/media) that can be referenced or converted for the demo.
2. **`docs/REQUIREMENTS_BASE.md`**
   - Functional checklist mapping every GymMane screen to a React Native route and completion status (`[ ] Todo`, `[~] In Progress`, `[x] Done`).
   - Explicit list of workable demo stubs (e.g., CSV export preview, Reset Demo Data button, local-only persistence).
3. **`docs/IMPLEMENTATION_LOG.md`**
   - Brief changelog recording completed phases, packages added, and any architectural deviations.

---

## 3. Tech Stack & Architecture
- **Framework:** React Native + **Expo (TypeScript)** + **Expo Router** (file-based navigation)
- **Local Database (Workable Backend):** `expo-sqlite` (relational schema mirroring GymMane) + typed repository layer in `src/db/repos/` (`exerciseRepo`, `workoutRepo`, `routineRepo`, `progressRepo`, `placeRepo`, `settingsRepo`).
- **Demo Seed:** `src/db/seed.ts` populates realistic investor-demo data on first launch (50+ exercises or full converted dataset, 8 weeks of workout history, PR curves, body measurements, PPL + Upper/Lower routines, and 2 saved Places: *Local Gym* and *Home Dumbbells*).
- **State Management:** Lightweight React hooks / Zustand store synced to SQLite so every tap persists immediately.
- **Keep Awake & Haptics:** `expo-keep-awake` (active workout session), `expo-haptics` (set check-offs, rest timer completion).
- **Icons & SVG:** `lucide-react-native` + `react-native-svg` (for interactive Body Map, charts, rings, heatmaps).

---

## 4. Design System — Smoked Glassmorphism

### 4.1 Exact 4-Color Palette
- **Deep Abyssal Teal:** `#062121` (primary background start)
- **Smoked Charcoal-Olive:** `#181810` (primary background end, `135deg` diagonal gradient)
- **Warm Champagne Gold:** `#E4DCAD` (primary CTAs, active tabs, PR badges, active rings, highlighted muscles; always pair with dark text `#062121`)
- **Crisp Soft White:** `#EEEEEE` (primary text, lift numbers, icons)
- **Supporting Tokens:**
  - Secondary/Muted Text: `#A8B0B0` (`#EEEEEE` at ~65% opacity)
  - Glass Surface (resting): `rgba(238, 238, 238, 0.06)`
  - Glass Surface (elevated): `rgba(238, 238, 238, 0.10)`
  - Glass Border: `1px` fading from `rgba(228, 220, 173, 0.28)` (top-left) to `rgba(238, 238, 238, 0.04)` (bottom-right)
  - Ambient Radial Glows: `#E4DCAD` at 8–12% opacity and `#0B3B3B` at 20% opacity behind cards over a subtle `24px` micro-dot grid
  - **Zero-Red Rule:** Never use red for missed workouts, broken streaks, or errors. Missed/unlogged days stay blank frosted neutral (`rgba(238, 238, 238, 0.04)`).

### 4.2 Typography (Minimalist Modern)
Load via `@expo-google-fonts`:
- **`Space Grotesk`** — Display numbers, screen headers, card titles, primary button labels (`-0.2px` to `-1.0px` tracking).
- **`Inter`** — Body text, descriptions, list items, form labels, secondary UI copy.
- **`JetBrains Mono`** — Weights, reps, rest timers, 1RM, calculators, dates (`fontVariant: ['tabular-nums']` mandatory so numbers never jitter).

| Token | Font | Size (Base) | Weight | Line Height | Tracking |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `display-lg` | Space Grotesk | 40px | 700 | 44px | -1.0px |
| `display-lg-mobile` | Space Grotesk | 28px | 700 | 32px | -0.6px |
| `headline-lg` | Space Grotesk | 24px | 600 | 28px | -0.4px |
| `headline-md` | Space Grotesk | 20px | 600 | 24px | -0.3px |
| `title-lg` | Space Grotesk | 17px | 600 | 22px | -0.2px |
| `title-md` | Inter | 15px | 600 | 20px | -0.1px |
| `body-lg` | Inter | 15px | 400 | 22px | 0px |
| `body-md` | Inter | 14px | 400 | 20px | 0px |
| `body-sm` | Inter | 12px | 400 | 16px | 0.1px |
| `label-lg` | Space Grotesk | 14px | 600 | 18px | 0.2px |
| `label-md` | Inter | 13px | 500 | 18px | 0.1px |
| `label-sm` | Inter | 11px | 500 | 14px | 0.3px |
| `mono-lg` | JetBrains Mono | 24px | 700 | 28px | -0.3px |
| `mono-md` | JetBrains Mono | 15px | 600 | 20px | 0px |
| `mono-sm` | Jet
