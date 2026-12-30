# Crew — Gym Buddy & Consistency App

> **Zero login. Zero red guilt. Pure OLED Fluid Glass.**  
> A universal **iOS, Android, and Web** fitness & gym-community app built with **React Native (Expo)**, **TypeScript**, **Expo Router**, **Zustand**, and **SQLite**.

---

## Why I Built Crew

Most fitness apps fall into one of two traps:
1. **Cold spreadsheets** that feel like accounting software and punish missed days with harsh red warnings.
2. **Noisy social feeds** locked behind login walls, algorithms, public like-count anxiety, and cluttered UIs.

**Crew** was built to solve both:
- **Instant Entry, Zero Friction:** Opens straight into `Today` with rich, realistic demo data pre-seeded locally—no sign-up walls, no real-person scraping, and zero external API keys required.
- **Calm, Positive-Only Accountability:** Replaces punitive red streaks with a **Zero-Red Rule** (rest days stay calm frosted neutral) and **Consistency ELO** (`800+` across 5 tiers: *Rookie → Challenger → Momentum → Titan → Gym OG*) with floor protection on planned recovery days.
- **Distraction-Free Lifting:** Features a dedicated **Grind Zone**—a pure `#000000` OLED input-only mode that strips away all social chrome until every exercise in your workout is complete.

---

## UI Showcase (60-30-10 Fluid Glass)

| Today | Train (3D Body Map) | Live Session & Grind Zone |
| :---: | :---: | :---: |
| ![Today](docs/screenshots/today.png) | ![Train](docs/screenshots/train.png) | ![Live Session](docs/screenshots/live_session.png) |

| Pulse (Feed & Reels) | Progress (ELO & 12-Week Matrix) | PR Day (1RM Attempt) |
| :---: | :---: | :---: |
| ![Pulse](docs/screenshots/pulse.png) | ![Progress](docs/screenshots/progress.png) | ![PR Day](docs/screenshots/pr_day.png) |

| Account & Targets | Awards & Crew Ranking | Equipment Scan |
| :---: | :---: | :---: |
| ![Profile](docs/screenshots/profile.png) | ![Awards](docs/screenshots/awards.png) | ![Scan](docs/screenshots/scan.png) |

---

## Why a Universal Cross-Platform Architecture (iOS, Android & Web)

Instead of maintaining separate Swift, Kotlin, and Web codebases, Crew is engineered as a **single universal TypeScript codebase** using **Expo (`~58.1.5`) + React Native (`0.88.2`) + Expo Router (`~58.1.2`)**:

- **Dual Local Storage Engine (`expo-sqlite` + Web `localStorage`):**
  - On **iOS & Android**, `src/db/database.ts` runs full native **SQLite** queries via `expo-sqlite`.
  - On **Web**, `src/db/database.web.ts` mirrors the exact same SQL/repository interface over browser `localStorage`.
- **One-Command Static Web Export (`dist/`):**
  - Running `npx expo export --platform web --output-dir dist` compiles the entire 26-route app, 488 exercises, 464 animated exercise demonstrations, custom fonts, and assets into a static web bundle.
  - **Why this matters:** Investors, teammates, and testers can explore every single screen, animation, and workflow directly in a browser with zero installation—while mobile users get native haptics, `useKeepAwake`, and SQLite persistence from the exact same source code.

---

## Design System — 60-30-10 Borderless Fluid Glass

- **60% Base (`#000000`):** Pure OLED black canvas across all screens, modals, and Grind Zone.
- **30% Structure (`#F7F9FB` / `#939393`):** Crisp off-white primary typography and neutral grey secondary labels.
- **10% Accent (`#FCE554`):** Volt Yellow reserved for the primary focal action, active Crew rings, highlighted 3D muscles, and PR/ELO curves.
- **Fully Customizable:** Every color (`Accent`, `Font/Text`, `Background`), font family (`Space Grotesk`, `Inter`, `JetBrains Mono`, `Plus Jakarta Sans`, `DM Sans`), and home block visibility can be customized live inside **Appearance Studio**.

---

## Core Features & 18-Screen Workflow

### 1. Today — Daily Command Center
- **Rank · Fire Streak · XP Strip:** Live status bar (`14d · #3 Crew · 1,420 XP`) with interactive **Push** notifications (`+15 XP`).
- **Energy Scheduling (`Protect | Maintain | Progress`):** Adapts session intensity and protects ELO during planned recovery.
- **Hero Session Card:** Quick launch into **Train** or directly into **Enter Grind Zone (Focus Mode)**.
- **Your Crew Strip:** Selectable Crew avatar rings (`Alex`, `Maya`, `Kai`, `Sam`) with weekly progress, a **1-per-day Push limit** gated to active Gym check-in or live workouts, **Come to Gym** invites, and a working **Send Crew Note** modal (`+10 XP`).
- **Crew Jams:** Offline `56px` mini-player with Play/Pause, Next track, and Crew sharing toggle.

### 2. Train — Interactive 3D Body Map & Planner
- **Top Segmented Shell:** Switch seamlessly between **Body Map**, **Library** (488 vetted exercises), and **Routines**, with quick access to **Camera Equipment Scan** and **Places**.
- **Plan Mode (`Grind | Cut | Build | Usual`):** Dynamically adjusts rep/rest targets.
- **3-Tab Planner (`Today | Existing Plan | New Plan`):**
  - **Today:** Interactive 3D SVG **Body Map** (`Front | Back | Both`), single-row muscle pills, duration filter (`15m | 30m | 45m`), and **Today's Moves** with an **Add Exercise** modal filtered to selected muscles plus **Expand All (488 Exercises)**.
  - **Existing Plan & New Plan:** Weekly split presets (`PPL × 2`, `PPL + Core`, `Body Part`), 7-day focus swapper, and custom plan builder that saves directly into SQLite `routines`.

### 3. Live Session, Grind Zone & PR Day
- **Standard Live Session:** `useKeepAwake`, 6 set types (`N / W / D / F / RP / CL`), RPE/RIR, L/R unilateral tracking, `-` / `+` steppers, Plates-per-side calculator, Exercise Swap, Rest Timer (`-15s / +15s / 60s / 90s / 2m` + Screen Flash), and **464 animated exercise demonstrations**.
- **Grind Zone (Input-Only Sequential Mode):** Pure `#000000` canvas showing only the active exercise, muted animation, `1px` hairline rest bar, active set input, and 1-line music pill. Advances sequentially (`Complete Exercise → Next`) and unlocks **Day Complete** streak/XP sharing only after all exercises are finished.
- **PR Day (`/pr-day`):** Dedicated 1RM attempt tracker (`Deadlift`, `Bench`, `Squat`, `OHP`) with `+100 XP`, live PR Card preview, **Post to Crew Only**, and video-verified **Public Viral Feed** unlocking.

### 4. Pulse — Gym-Only Feed & Reels
- **Dual View (`Feed | Reels`):** Editorial gym cards and `9:16` vertical clip cards.
- **Audience Filters (`Everyone | Crew | My Gym | Anonymous`):** Includes **Local Gym Pool** (private `Morning`/`Evening` workout windows) and **Simple Fuel Ideas**.
- **Zero Public Like Counts:** Calm reactions (`Respect`, `Inspired`, `Felt that`), inline comments, bookmarks, and **Pulse Composer**.

### 5. Progress, Awards & Utility Suite
- **Consistency ELO & 12-Week Active Days Matrix:** 5-stage ELO progression + interactive 7×12 rounded-square heatmap with `Rest · · · · PR` intensity levels and tappable day readouts.
- **Bench Est. 1RM Curve:** Smooth SVG progression curve with gradient area fill.
- **Full Utility Suite:** **Muscle Timeline** (`15d / 30d / 60d / 90d`), **Awards & Crew Ranking**, **Body Measurements**, **Training Journal**, **12 Calculators** (`/tools`), **Account / Profile** (`/profile`), **Places** (`/places`), **Camera Equipment Scan** (`/scan`), **Settings** (`/settings`), and **Appearance Studio** (`/personalize`).

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Expo `~58.1.5` · React Native `0.88.2` · React `19.3.0` |
| Navigation | Expo Router `~58.1.2` (File-based Tabs + Modals) |
| Language | TypeScript `~6.0.3` |
| State | Zustand `^5.1.1` |
| Persistence | `expo-sqlite` (iOS/Android) · `localStorage` adapter (Web) |
| Graphics & Motion | `react-native-svg`, `react-native-reanimated`, `react-native-gesture-handler` |
| Icons & Fonts | `lucide-react-native`, `@expo-google-fonts/{space-grotesk,inter,jetbrains-mono}` |

---

## Project Structure

```text
app/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx        # Custom FloatingPillTabBar (Today, Train, Pulse, Progress)
│   │   ├── index.tsx          # Today (Readiness, Crew, Push/Note, Crew Jams, Grind entry)
│   │   ├── train.tsx          # Train (3D Body Map, Plan Mode, Library, Routines)
│   │   ├── pulse.tsx          # Pulse (Feed/Reels, Gym Pool, Fuel Ideas, Reactions)
│   │   └── progress.tsx       # Progress (ELO stages, 12-week matrix, 1RM gradient curve)
│   ├── pulse/compose.tsx      # Pulse Post & Reel Composer modal
│   ├── tools/index.tsx        # 12 Fitness Calculators
│   ├── session.tsx            # Live Session, Grind Zone & Day Complete modal
│   ├── pr-day.tsx             # PR Day 1RM attempt & verified sharing
│   ├── personalize.tsx        # Appearance Studio (Color pickers, Fonts, Layout builder)
│   ├── profile.tsx            # Account Profile, Big 3 PRs, Targets & Activity
│   ├── awards.tsx             # Crew Ranking & Medals
│   ├── scan.tsx               # Offline Camera Equipment Scan
│   ├── places.tsx             # Gym / Home / Travel Place & Equipment manager
│   ├── timeline.tsx           # 3D Muscle Timeline
│   ├── measures.tsx           # Body Measurements
│   ├── journal/               # Training Journal
│   ├── exercise/[id].tsx      # Exercise Detail & Form Steps
│   └── settings.tsx           # Units (kg/lb) & Reset Demo Data
└── src/
    ├── components/            # Glass* primitives, BodyMap, ExerciseArt, CrewStatusStrip
    ├── db/                    # SQLite + Web adapters, repos, and deterministic demo seed
    ├── services/              # Offline Crew Jams music adapter
    ├── store/                 # Zustand global store (useAppStore.ts)
    ├── theme/                 # 60-30-10 palette, auto-contrast helper, typography, responsive
    └── utils/                 # ELO calculator & bundled image asset map
```

---

## Quick Start

```bash
cd app
npm install
```

### Run Locally
```bash
# Web (Instant browser preview)
npx expo start --web

# Android
npx expo start --android

# iOS
npx expo start --ios
```

### Export Universal Static Web Build
```bash
cd app
npx expo export --platform web --output-dir dist
```
This outputs a self-contained static site in `app/dist/` ready for Vercel, Netlify, Cloudflare Pages, or any static host.
