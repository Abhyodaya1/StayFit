# AGENTS.md — Crew Master Build, Design & Verification System

## 1. Mission & Non-Negotiable Guardrails
You are building **Crew**—a sleek, minimalist, luxury-grade **Gen Z gym buddy app** in **React Native (Expo + TypeScript + Expo Router + `expo-sqlite` + Zustand)**.

### Strict Product Guardrails
1. **Zero Login / Instant Entry:** App launches straight into `Today` with rich fictional demo data pre-seeded. No auth screens, no onboarding walls.
2. **Zero Real People Data & Zero API Keys:** All Crew members, Pulse posts, Reels, comments, and Local Gym Pool profiles are 100% fictional. Music (`Crew Jams`) and `Camera Equipment Scan` use local offline demo adapters.
3. **No Medical Claims:** Keep all copy focused on consistency, energy, peer motivation, and general fitness education.
4. **Zero-Red Rule:** Never use red for missed workouts, broken streaks, or errors. Missed/rest days remain calm frosted neutral (`rgba(247, 249, 251, 0.04)`).
5. **Preserve Existing Core Assets:** Keep the interactive **3D Body Model** (`Train` & `Muscle Timeline`) and all **464 animated workout demonstrations** (`ExerciseArt` in `Live Session`, `Grind Zone`, and `Exercise Detail`). Never replace them with static images.
6. **Gamification Approval Gate:** Intense visual gamification (streak fire, particle bursts, level-up celebrations, and Cheer/Yoke bursts) is **approved**. Sound effects still require explicit user approval before adding.

---

## 2. Design System — 60-30-10 Borderless Fluid Glass

### 2.1 Color System (Default: Lime · Fully Customizable in Personalizer)
- **60% Base (`#000000` / `#1C1822`):** Pure OLED black canvas (`#000000`) across all screens, modals, and **Grind Zone**; dark elevated cards (`#1C1822`).
- **30% Structure (`#F7F9FB` / `#939393`):** Crisp off-white primary text & icons; neutral grey secondary labels & inactive tabs.
- **10% Accent (`#C8F542` Lime + `#E86BE0` Orchid + `#D9C8FF` Lavender):**
  - **Lime (`#C8F542`):** Main focus, XP, active tab, primary button — **strictly ONE lime focal point per section**.
  - **Orchid (`#E86BE0`):** Streaks, Cheer/Yoke, level up.
  - **Lavender (`#D9C8FF`):** Stats and secondary cards.
  - **Deep Purple (`#2A0750`):** Text and icons on lime, orchid, and lavender.
  - **Rule:** Never place two cards of the same bright colour side by side. Never use red; missed or rest days remain calm neutral.
- **Borderless Glass Surfaces (Tab bar, headers, sheets & pop-ups):**
  - Use `expo-glass-effect` on iOS 26+, `expo-blur` elsewhere (with Android setup), and a translucent `#1C1822` fallback.
  - Soft edge: `1px solid rgba(238, 238, 238, 0.09)` or directional top-left fading sheen (`rgba(247, 249, 251, 0.14)` → `0.00`). **No heavy box borders, no nested card-inside-card layouts.**
  - Unified radii: `24px` cards, `9999px` pills/buttons/tab bar, `0.5px` horizontal fade dividers.

### 2.2 Typography — Suisse Intl Scale (Fallback `Inter` + `JetBrains Mono`)
- **Display / Hero Metrics:** `28px–32px` SemiBold (`-0.02em` tracking) — e.g., `1,240 ELO`, `01:15`, `74.2 kg`.
- **Section Headings / Titles:** `20px–24px` Medium/SemiBold (`-0.015em`).
- **Body / UI Labels:** `14px–16px` (`1.45` line-height); avoid `10px–11px` micro-labels except bottom-tab captions.
- **Numbers:** Strict `tabular-nums` on weights, reps, timers, ELO, and PRs.
- **Two-Tone Rhythm:** Pair crisp `#F7F9FB` lead words with `#939393` follow words.

### 2.3 Motion & Ergonomics (Anti-Slop Rules)
- **Sliding & Fading Transitions:** Spring-sliding `#FCE554` active tab indicator (`damping: 22, stiffness: 220`); horizontal slide + fade on tab switches (`translateX: 16→0`, `opacity: 0→1`, `280ms`); staggered card fade-up (`translateY: 14→0`, `45ms` stagger, `300ms`).
- **Tactile Feedback:** `0.97` press scale (`120ms`) + `expo-haptics` on pills, muscles, and set checks.
- **Grind Zone Morph:** Seamless `320ms` cross-fade into pure `#000000`.
- **Thumb-Zone & Responsiveness:** `44–48px` min tap targets, primary CTAs in bottom third, zero hardcoded screen widths/heights (`useResponsive()`, `flex`, `useSafeAreaInsets()`). Test at `360px` and `390×844`.
- **Impeccable Commands:** For every screen run `/typeset` → `/simplify` → `/polish`.

---

## 3. Navigation Architecture (4 Tabs + Modals)
- **Floating Borderless Pill Tab Bar:** `bottom: 14px`, `height: 62px`, `borderRadius: 9999px`
  - **`Today`** · **`Train`** · **`Pulse`** · **`Progress`**
- **Top-Right Avatar (`Today` & `Progress`):** Opens **`/profile`** (`Account / Profile`).
- **Full-Screen Modals:** **`/session`** (`Live Session` + `Grind Zone`), **`/scan`** (`Camera Equipment Scan`), **`/pulse/compose`** (`Post / Reel Composer`), **`/personalize`** (`Appearance & Layout Studio`).

---

## 4. Complete Feature Checklist & Status

### 4.1 Existing Base App (Keep & Restyle)
- [x] Offline SQLite engine (`expo-sqlite`) + typed repos (`exerciseRepo`, `workoutRepo`, `routineRepo`, `progressRepo`, `placeRepo`)
- [x] 488 exercises + 464 animated workout demonstrations bundled offline
- [x] Interactive **3D Body Model** (`train.tsx` & `timeline.tsx`) with duration filter (`15m`/`30m`/`45m`) and active Place filtering
- [x] **Live Workout Session** (`session.tsx`): `useKeepAwake`, set kinds (`N/W/D/F/RP/CL`), RPE/RIR, L/R unilateral, `-`/`+` steppers, Plates calculator, Swap, Form Steps, rest timer + `RestGlow`, Finish Recap
- [x] Routines, Places, Journal, 12 Calculators, Body Measures, Awards/Medals & Settings (`kg`/`lb`, Reset Demo Data)

### 4.2 Core Features (`C1–C6`)
- [x] **C1. Chess.com-Style Ranks, ELO & Friend Crew**
  - [x] Weekly consistency ELO starting at `800` across 5 tiers (`Rookie`, `Challenger`, `Momentum`, `Titan`, `Gym OG`)
  - [x] Pure calculator (`src/utils/elo.ts`) with floor protection & 0 loss for planned breaks
  - [x] Top-of-Home **Friend Crew Strip** (3–5 fictional demo friends) with thin accent weekly rings (`2 / 3 days`) & 1-tap `Cheer`
- [x] **C2. Grind Zone (Total Dark Minimal Focus Mode)**
  - [x] Single toggle inside `session.tsx` switching canvas to pure matte `#000000`
  - [x] Hides glows, social badges, notifications, and secondary chrome
  - [x] Keeps only: Exercise name, muted animation, active set row (`Weight × Reps` + check), `Swap`, `1px` hairline rest timer bar, and 1-line music pill
- [x] **C3. Pulse — Gym-Only Feed & Short Reels**
  - [x] Dedicated `Pulse` tab strictly isolated from Live Session
  - [x] Dual sliding view toggle: **Feed (Editorial Cards)** & **Reels (`9:16` Vertical Snap Clips)**
  - [x] Strictly gym-oriented content (workouts, PRs, form checks, discipline thoughts, *"Today's Fuel"* plates)
  - [x] Per-post audience/identity pill: **Anonymous · Crew · My Gym · Everyone**
  - [x] Zero public like counts (calm reaction chips: `Respect`, `Inspired`, `Felt that` + Comments sheet)
  - [x] Lightweight Composer Modal (`app/pulse/compose.tsx`)
- [x] **C4. Account / Profile (`app/profile.tsx`)**
  - [x] Alias, experience tag (`Beginner` / `Locked In` / `Gym OG`), current **ELO Rank** & weekly delta
  - [x] **Targets Module:** Set/edit targets (*Bench 80 kg*, *3 sessions/week*, *10,000 kg monthly volume*) split into **Achieved** & **In Progress**
  - [x] **Personal Records (PRs):** Live from `workout_sets`
  - [x] **My Activity Sub-Tabs:** `Posts` | `Comments` | `Saved`
- [x] **C5. Adaptive Energy Scheduling (`Protect / Maintain / Progress` + Goal Mode)**
  - [x] 3-segment sliding pill on `Today` wired to `is_light` / intensity hints
  - [x] Goal preset selector (`Cut · Bulk · Maintain · Protect`) inside `Train → Routines`
- [x] **C6. Crew Jams (Spotify / YouTube Music Demo Mini-Player)**
  - [x] `56px` frosted audio strip on `Today` (track title, artist, Play/Pause/Next, *"Share with Crew"* toggle)
  - [x] Collapses into 1-line minimal pill inside `Live Session` / `Grind Zone`
  - [x] Local demo adapter (`src/services/music.ts`) — zero API keys

### 4.3 Additional Features (`A1–A6`)
- [x] **A1. Camera Equipment Scan ("Gear Unlocked"):** Minimal modal (`app/scan.tsx`) → offline demo classifier returns gear tags → confirm/toggle chips → deterministic filter over `exerciseRepo`
- [x] **A2. Local Gym Pool Discovery:** `My Gym` sub-filter inside `Pulse` tied to active `Place`; fictional member cards (alias, tag, `Morning`/`Evening` window — never exact live location) with 1-tap `Connect`
- [x] **A3. "Simple Fuel Ideas" Strip:** Non-medical, zero-calorie-math starter cards inside `Pulse` (*Hostel/Home High-Protein Plates*, *Pre-Workout Snacks*)
- [x] **A4. Soft Borderless Glass Pass:** Global soft edge (`rgba(238, 238, 238, 0.09)`) + fading sheen across `GlassCard`
- [x] **A5. Zero-Login Demo Seed & Reset:** First-launch seed covers Crew, Pulse Feed, vertical Reels, comments, targets, and Gym Pool; `Reset Demo Data` restores everything cleanly
- [x] **A6. Appearance & Layout Studio (`app/personalize.tsx`):**
  - [x] **Custom Color Picker:** Presets (`Volt`, `Champagne`, `Monochrome`, `Signal Mint`) + custom `bg_color`, `text_color`, `accent_color` pickers with **auto-contrast CTA text** & live preview card
  - [x] **Custom Typography Selector:** Independently swap `Heading`, `Body`, and `Numeric` fonts (`Inter`, `Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`, `DM Sans`)
  - [x] **Modular Layout Builder:** Show/hide & reorder `Today` blocks (`elo_pill`, `session_hero`, `readiness_pill`, `crew_strip`, `music_strip`), toggle `Grind Zone` elements, and hide optional tabs (locking `Today` & `Train`)
  - [x] **One-Tap Reset to Default:** Restores default Volt palette, typography, and layout

---

## 5. Stitch Handoff Workflow
`stitch-export/` (and `stitch_crew_fitness_app_redesign/`) is a **layout reference only**; all colours come from the Lime / Orchid / Lavender / Deep Purple / `#1C1822` theme in Section 2. Convert layouts cleanly into native React Native primitives wired to `expo-sqlite` and Zustand. Never paste raw HTML/CSS into Expo.

---

## 6. Autonomous Build → Check → Suggest Loop
Whenever executing a task, follow this exact loop:
1. **READ & TARGET:** Inspect this file and check the next `[ ]` items. State which files will be created/updated.
2. **IMPLEMENT:** Extend `app/src/db/database.ts`, typed repos (`src/db/repos/`), `seed.ts`, and `useAppStore.ts`. Build screens one at a time using `GlassCanvas`, `GlassCard`, `GlassPill`, `GlassButton`, and `react-native-reanimated`.
3. **SELF-AUDIT:**
   - [ ] Matches 60-30-10 borderless glass & Suisse Intl / `tabular-nums` hierarchy?
   - [ ] Zero red streak indicators, zero public like counts, zero login walls, zero hardcoded widths?
   - [ ] 3D Body Model & workout animations preserved?
   - [ ] All buttons, toggles, filters, and composers live-wired to SQLite/Zustand?
   - [ ] `npx tsc --noEmit` passes with zero errors?
   - [ ] Impeccable check done (`/typeset` → `/simplify` → `/polish`)?
4. **UPDATE & PROACTIVELY SUGGEST:** Mark verified items `[x]` in this file. End your response with **1–2 concise suggestions** to further maximize UX, performance, or investor-demo impact (e.g., smoother transitions, smarter demo seed stories, or micro-interactions—asking first before adding intense gamification).
