# Crew — Gen Z Gym Buddy & Consistency OS

> **Zero login. Zero red guilt. Offline-first SQLite. Electric Lime Bento Glass.**  
> A universal **iOS, Android, and Web** fitness & gym-community app built with **React Native (Expo SDK 58)**, **TypeScript**, **Expo Router**, **Zustand**, **Reanimated 4**, and **`expo-sqlite`**.

---

## Why Crew?

Most fitness apps fail Gen Z for two opposite reasons:
1. **Lonely spreadsheets** that feel like accounting software and punish missed days with harsh red warnings.
2. **Toxic social feeds** locked behind login walls, algorithms, public like-count anxiety, and cluttered UIs.

**Crew** solves both:
- **Zero-Friction Instant Entry:** Launches straight into `Today` with 8 weeks of realistic demo data pre-seeded locally—zero login walls, zero external API keys.
- **Chess.com-Style Consistency ELO:** Start at `800 ELO` and climb 5 tiers (*Rookie → Challenger → Momentum → Titan → Gym OG*) with floor protection and **0 ELO loss** on planned recovery days (**Zero-Red Rule**).
- **Hyper-Personalization (`Appearance Studio`):** Gen Z can customize the **entire color palette**, swap **Heading / Body / Numeric** fonts independently, drag-and-drop **Today** layout blocks, and toggle tabs.
- **Friend Accountability (`Your Crew` & `Pulse`):** Weekly progress rings, gym/session-gated `Push (1/d)` nudges, `Come to Gym` invites, quick `Crew Notes`, **Crew Jams** shared workout music, and a positive-only **Pulse** (`Feed` & `9:16 Reels`) with zero public like counts.
- **Grind Zone:** One tap switches `Live Session` into pure `#000000` OLED matte black—only your active set, muted form animation, hairline rest timer, and 1-line music pill.

---

## Core Features

- **Today:** Bento Glassmorphism command center with `#B7FF00` hero session card, 2×2 stat grid (`NumberOdometer`), `Protect / Maintain / Progress` readiness toggle, Friend Crew rings, Crew Jams mini-player, and Recent Sessions.
- **Train:** Interactive Front/Back **Body Map**, **488 exercises + 464 animated demos**, `DepthCarousel` spotlights, `PaperFoldItem` favorite/dismiss rows, **Camera Equipment Scan**, and progressive virtualized **Library** & **Routines**.
- **Pulse:** Dual **Feed / 9:16 Reels** view, `Everyone / Crew / My Gym / Anonymous` filters, **Local Gym Pool**, and **Simple Fuel Ideas** `DepthCarousel`.
- **Progress:** Consistency ELO 5-stage bar, **12-Week (84-Day) Active Days Matrix**, **Bench Est. 1RM Curve**, **Muscle Timeline (`15d/30d/60d/90d`)**, **Body Measurements**, **Training Journal**, and **12 Calculators**.
- **UI-Thread Motion System (`app/src/components/motion/`):** `InkThemeWipe`, `NumberOdometer`, `TextDecode`, `DragLiftCard`, `AnimatedTag`, `CheckmarkDraw`, `DepthCarousel`, `PaperFoldItem`, and `AccordionGroup` (all using `scheduleOnRN` and respecting `useReducedMotion()`).

---

## Design System & Tech Stack

- **Palette:** `#050706` OLED canvas · `#101A10` top radial glow · `#0E1410 → #151F16` card gradient · `#B7FF00` Electric Lime (`#050706` text/icons on lime) · `#F4F7F2` main text / light tile · `#A4AEA5` secondary text.
- **Stack:** Expo `~58.1.5` · React Native `0.88.2` · Expo Router `~58.1.2` · TypeScript `~6.0.3` · Zustand `^5.1.1` · `expo-sqlite ~58.0.20` · `react-native-reanimated 4.7.1` · `react-native-worklets 0.13.3` · `react-native-gesture-handler ~3.3.0` · `react-native-svg 15.16.0` · `expo-glass-effect ~58.0.6` · `expo-blur ~58.0.7` · `expo-haptics ~58.0.8`.

For the full Round 2 PRD, pitch script, and screenshot gallery, see [docs/PRD_AND_SUBMISSION_PITCH.md](docs/PRD_AND_SUBMISSION_PITCH.md) and [docs/INVESTOR_PITCH_REPORT.md](docs/INVESTOR_PITCH_REPORT.md).

---

## Complete UI Screenshot Gallery (All 18 Screens)

| Today | Train — Body Map | Train — Library |
| :---: | :---: | :---: |
| ![Today](docs/screenshots/01_today.png) | ![Train Body Map](docs/screenshots/02_train_bodymap.png) | ![Train Library](docs/screenshots/03_train_library.png) |

| Train — Routines | Pulse — Feed | Pulse — Reels |
| :---: | :---: | :---: |
| ![Train Routines](docs/screenshots/04_train_routines.png) | ![Pulse Feed](docs/screenshots/05_pulse_feed.png) | ![Pulse Reels](docs/screenshots/06_pulse_reels.png) |

| Progress | Appearance Studio | Awards & Medals |
| :---: | :---: | :---: |
| ![Progress](docs/screenshots/07_progress.png) | ![Appearance Studio](docs/screenshots/08_appearance_studio.png) | ![Awards](docs/screenshots/09_awards.png) |

| Account / Profile | My Places | Settings |
| :---: | :---: | :---: |
| ![Profile](docs/screenshots/profile.png) | ![My Places](docs/screenshots/11_places.png) | ![Settings](docs/screenshots/12_settings.png) |

| Muscle Timeline | Training Journal | 12 Calculators |
| :---: | :---: | :---: |
| ![Muscle Timeline](docs/screenshots/13_muscle_timeline.png) | ![Training Journal](docs/screenshots/14_journal.png) | ![12 Calculators](docs/screenshots/15_calculators.png) |

| Body Measurements | Grind Zone | PR Day |
| :---: | :---: | :---: |
| ![Body Measurements](docs/screenshots/16_measures.png) | ![Grind Zone](docs/screenshots/17_grind_zone.png) | ![PR Day](docs/screenshots/18_pr_day.png) |

### Performance & Caching
- **Zero-Flash Cached Tabs:** All 4 primary tabs pre-mount with `#050706` scene backgrounds (`lazy: false`) for instant switching without white flashes.
- **Lazy Per-Slug Exercise Demos:** 464 animated exercise demonstrations are split into `~54 KB` per-slug JSONs (`/data/art/<slug>.json`) with a 32-entry LRU cache, `AbortController` cleanup, and 40-entry SQLite query caching (`3.9 MB` main JS bundle).

---

## Run Locally

```bash
cd app
npm install
npx expo start
```
- Press **`w`** for Web (`http://localhost:8081`), **`i`** for iOS Simulator, or **`a`** for Android Emulator.

---

## Deploy Frontend + Built-In Offline Backend (Static Web)

Because Crew's primitive backend (`expo-sqlite` + Zustand + pre-seeded demo data) runs **100% client-side inside the app**, you do **not** need a separate backend server to deploy a live, clickable demo for users or investors:

```bash
cd app
npx expo export --platform web --output-dir dist
```

Deploy the generated `app/dist/` folder to any static host:
- **Vercel:** `npx vercel --prod app/dist` (or connect GitHub with Root Directory `app`, Build Command `npx expo export --platform web --output-dir dist`, Output Directory `dist`).
- **Netlify:** `npx netlify deploy --prod --dir=app/dist`.
- **Cloudflare Pages:** Connect repo with Build Command `cd app && npx expo export --platform web --output-dir dist` and Output Directory `app/dist`.
