# Crew — Comprehensive Investor Pitch Report, Product Architecture & Founder Script

> **Crew** is a zero-login, offline-first, hyper-customizable **Gen Z gym buddy & consistency OS** built with **React Native (Expo SDK 58 + TypeScript + `expo-sqlite` + Zustand + Reanimated 4)**.

---

## 1. Executive Summary: Why Crew?

Most fitness apps fail Gen Z for two opposite reasons:
1. **Lonely spreadsheets** (too clinical, zero social energy, no fun, guilt-tripping red streaks).
2. **Toxic social feeds** (public like counts, influencer comparison, paywalls, and constant cloud login walls).

**Crew** combines **tactile gaming mechanics** (Chess.com-style Consistency ELO, XP, streaks, sticker books, and live music sharing), **hyper-personalization** (full color palette, typography, and layout customization), **real-world friend accountability** (location/session-gated Crew pushes, gym invites, and positive-only Pulse), and **pure distraction-free execution** (**Grind Zone**) — all running **100% offline-first** on SQLite with zero login friction.

---

## 2. The Four Core Investor Questions

### Q1. How does Crew bring consistency to the user?
Consistency breaks when users feel overwhelmed, shamed for missing a day, or disconnected from visible progress. Crew engineers consistency through four interlocking systems:

1. **Chess.com-Style Consistency ELO (`src/utils/elo.ts`):**
   - Every user starts at **800 ELO** and climbs across **5 tiers** (`Rookie`, `Challenger`, `Momentum`, `Titan`, `Gym OG`) with `I / II / III` subdivisions.
   - **Floor Protection & Zero-Loss Planned Breaks:** Users never drop below their current tier floor, and planned recovery or **Protect** mode triggers **0 ELO loss**.
2. **Zero-Red Rule:**
   - Crew **never** uses red for missed workouts or rest days. Missed/rest days stay calm neutral (`rgba(244, 247, 242, 0.05)`), eliminating streak-shame churn.
3. **Adaptive Energy Scheduling (`Protect / Maintain / Progress`):**
   - Right on `Today`, users match their workout intensity to their daily energy without breaking their weekly rhythm.
4. **Visible Proof of Progress (`Progress` Tab):**
   - A **12-Week (84-Day) Active Days Matrix**, **Est. 1RM Curve**, **Muscle Timeline (`15d / 30d / 60d / 90d`)**, and **Personal Records** turn daily reps into unmistakable visual momentum.

---

### Q2. What does Crew have for fun?
Crew turns solo gym discipline into a rewarding, tactile game:

1. **Gamified Progression & Die-Cut Sticker Book (`/awards`):**
   - Users earn **XP** for logging sets (`+5 XP`), completing sessions, pushing friends (`+15 XP`), sending notes (`+10 XP`), and hitting **PR Day** attempts (`+100 XP`).
   - Unlocks **Medals** and a swipeable **Sticker Book** (`Lifting Bear`, `Streak Flame`, `Flex Kettlebell`, `PR Bolt`, `Crew Crown`, `100 Club`) alongside a live **Crew Ranking** (`#1–#3`).
2. **Crew Jams (Shared Workout Music):**
   - Built-in `56px` audio strip on `Today` with Play/Pause/Next and a **Share with Crew** toggle (`src/services/music.ts`). Inside `Live Session` and `Grind Zone`, it collapses into a 1-line pill so the vibe stays without clutter.
3. **Tactile UI-Thread Micro-Interactions:**
   - Mechanical rolling digits (`NumberOdometer`), scramble-fade status labels (`TextDecode`), self-drawing checkmarks with haptic bounce (`CheckmarkDraw`), 3D paper-fold list dismissals (`PaperFoldItem`), and circular ink-spread theme transitions (`InkThemeWipe`).

---

### Q3. What makes the workout interactive?
1. **Interactive 3D-Tiltable Body Map (`Train` & `Muscle Timeline`):**
   - Users tap Front/Back muscle groups directly on the anatomical SVG model to filter **488 exercises** and **464 animated workout demonstrations** (`ExerciseArt`), scoped to their active gym's gear or **Camera Equipment Scan** (`Gear Unlocked`).
2. **Grind Zone (Total Dark Focus Mode):**
   - One tap inside `Live Session` (or straight from `Today`) switches the canvas to pure `#000000` OLED matte black, hiding all social badges and chrome—leaving only the exercise name, muted form animation, active set row (`Weight × Reps` + check), `Swap`, a `1px` hairline rest timer bar, and a 1-line music pill.
3. **PR Day (`1RM Attempt`):**
   - Dedicated lift dialer for Big 3 / OHP PR attempts with instant **Crew Only** or video-verified **Pulse Reel** sharing.

---

### Q4. How can friends enjoy it?
1. **Your Crew Strip (`Today`):**
   - Displays 3–5 friends with animated weekly progress rings (`2 / 3 days`).
   - **Location/Session-Gated Realness:** Users can **Push (1/d)** when checked into their gym or actively in a workout, send a **Come to Gym** invite when at the gym, or drop a quick **Crew Note** (`+10 XP`).
2. **Pulse (`Feed` & `9:16 Reels`):**
   - Strictly gym-oriented community (PRs, form checks, discipline thoughts, and **Simple Fuel Ideas**).
   - **Zero public like counts:** Calm reaction chips (`Respect`, `Inspired`, `Felt that`) + comments, with per-post audience pills (`Everyone`, `Crew`, `My Gym`, `Anonymous`).
   - **My Gym Pool:** Privacy-safe discovery of lifters at the same Place by training window (`Morning` / `Evening`), never exact live GPS.

---

## 3. Why Gen Z Picks Up Crew (The Core Thesis)

1. **Total Ownership & Self-Expression (`Appearance Studio`):**
   - Gen Z rejects one-size-fits-all utility apps. In `/personalize`, users customize the **entire color palette** (presets + custom Background, Text, Lime/Accent, Orchid, Lavender, Deep Purple with auto-contrast), **typography** (independent Heading, Body, and Numeric fonts), **Today layout block order** (drag-lift reordering), and **tab/motion visibility**.
2. **Zero-Friction, Offline-First Privacy:**
   - No login wall, no forced cloud account, no public embarrassment. Everything runs locally on `expo-sqlite`—perfect for basement gyms with dead cell signal, plus a private **Training Journal**, **Body Measurements**, and **12 Calculators**.
3. **Anti-Toxic Social Proof:**
   - People quit when they don't see results or feel judged. **Pulse** shows real friends putting in work (without vanity like-count anxiety), while **Grind Zone** lets you lock in alone when it's time to lift.

---

## 4. Founder Investor Pitch Script

### Version A: 60-Second Elevator Pitch
> "Gen Z quits the gym for two reasons: existing trackers feel like boring spreadsheets, and fitness social media feels toxic and fake.
>
> We built **Crew**—an offline-first, hyper-customizable gym buddy app that feels like a game you actually want to open every day.
>
> First, Gen Z wants their app to feel like *theirs*. Inside Crew's Appearance Studio, users can customize their entire color palette, fonts, and home screen layout in seconds.
>
> Second, we turn consistency into a game—just like Chess.com. You get a Consistency ELO, XP, streaks, a die-cut sticker book, and shared workout music with **Crew Jams**—with zero red guilt if you take a planned rest day.
>
> Third, friends keep each other locked in. On **Today**, you see your Crew's weekly rings and can push them or drop a quick gym note when you're actually at the gym. On **Pulse**, you see your friends' lifts and fuel ideas without toxic public like counts. And when it's time to lift, one tap enters **Grind Zone**—pure OLED black focus.
>
> The entire app runs 100% offline on SQLite with zero login walls, built on Expo React Native for iOS, Android, and Web. We're making gym consistency addictive, social, and personal."

### Version B: 3-Minute Full Investor Narrative
> **[0:00 – 0:30 | The Problem]**
> "Every January, millions of Gen Z lifters download a workout app—and quit by February. Why? Because trackers are cold, lonely spreadsheets, and mainstream social fitness is full of toxic comparison and vanity metrics. People lose consistency when they don't see results and don't have their friends in their corner."
>
> **[0:30 – 1:15 | Why Gen Z Picks Up Crew — Customization & Design]**
> "Gen Z doesn't want a generic template—they want to own their tools. In **Crew**, the first thing that makes us different is our **Appearance Studio**. Users can customize the entire color palette, swap heading, body, and numeric fonts, and reorder their home screen blocks with tactile drag-and-drop. Paired with our dark-green and electric-lime glassmorphism and 60fps UI-thread animations—odometer digits, ink-spread theme wipes, 3D paper-fold dismissals—Crew feels like a flagship consumer product from the first tap."
>
> **[1:15 – 2:00 | Consistency, Fun & Community — ELO, Crew, Pulse & Music]**
> "To solve consistency, we gamified the habit loop like Chess.com. You start at 800 ELO and climb through five tiers—with floor protection and zero ELO loss on planned breaks. You earn XP, unlock medals and a sticker book, and share tracks through **Crew Jams**.
>
> And you don't train alone. Your **Crew** sits right at the top of Today: you see their weekly rings, send a quick note, or push them—gated to when you're actually checked into the gym or mid-workout so every nudge is real. And on **Pulse**, our gym-only Feed and Reels tab, you see friends hitting PRs and sharing simple fuel ideas, with zero public like counts—just calm reactions like *Respect* and *Felt that*."
>
> **[2:00 – 2:40 | Interactive Execution — Body Map, Grind Zone & Offline-First]**
> "When it's time to train, Crew gives you an interactive Front/Back **Body Map** backed by 488 exercises and 464 animated form demos, plus a **Camera Equipment Scan** for your gym's gear. Tap **Grind Zone**, and the entire UI melts into pure OLED black—only your active set, a hairline rest timer, and your music pill. And because the entire backend runs **offline-first** on SQLite—including a private Training Journal, Body Measurements, and 12 Calculators—it works in any basement gym with zero signal and zero login walls."
>
> **[2:40 – 3:00 | The Close]**
> "Crew is live across iOS, Android, and Web from a single TypeScript codebase. We're building the daily fitness OS where Gen Z tracks, customizes, and stays consistent with their friends."

---

## 5. Tech Stack & System Architecture

### Core Technology Stack (`app/package.json`)
| Layer | Technology / Package | Version | Role |
|---|---|---|---|
| **Framework** | Expo SDK + React Native | `~58.1.5` / `0.88.2` | Universal iOS, Android, and Web runtime |
| **Language & Routing** | TypeScript + `expo-router` | `~6.0.3` / `~58.1.2` | File-based tabs, stacks, and full-screen modals |
| **Local Database** | `expo-sqlite` | `~58.0.20` | 100% offline relational storage + seeded demo data |
| **State Management** | `zustand` | `^5.1.1` | Reactive store syncing UI and SQLite repos |
| **Animations & Gestures** | `react-native-reanimated` + `react-native-worklets` + `react-native-gesture-handler` | `4.7.1` / `0.13.3` / `~3.3.0` | 60/120fps UI-thread motion (`scheduleOnRN`, zero `runOnJS`) |
| **Glass & Visuals** | `expo-glass-effect`, `expo-blur`, `expo-linear-gradient`, `react-native-svg` | `~58.0.6` / `~58.0.7` / `15.16.0` | iOS 26+ Liquid Glass, BlurView fallback, SVG charts & Body Map |
| **Tactile & Hardware** | `expo-haptics`, `expo-keep-awake`, `expo-font` | `~58.0.8` / `~58.0.4` | Physical set/tab haptics, screen wake lock during workouts |

### High-Level Architecture
```mermaid
flowchart TD
    UI["App Routes (23 Screens: 4 Tabs + Modals)"] --> Store["Zustand Store (useAppStore.ts)"]
    UI --> Glass["Glass & Theme Layer (colors.ts, typography.ts, GlassSurface, AmbientLinesBackground)"]
    UI --> Motion["9 UI-Thread Motion Primitives (InkThemeWipe, NumberOdometer, TextDecode, DragLiftCard, AnimatedTag, CheckmarkDraw, DepthCarousel, PaperFoldItem, AccordionGroup)"]
    Store --> Repos["Typed SQLite Repositories (exerciseRepo, workoutRepo, routineRepo, progressRepo, placeRepo, crewRepo, settingsRepo)"]
    Store --> Services["Pure Offline Services (elo.ts, music.ts)"]
    Repos --> DB["expo-sqlite (Offline Database + 488 Exercises + 8-Week Demo Seed)"]
```

### Design System (Default Mode)
- **Background:** `#050706` (Pure OLED dark-green canvas) with `#101A10` top radial glow & scroll-reactive `AmbientLinesBackground`
- **Card Surfaces:** `#0E1410 → #151F16` vertical gradient + high-contrast `#F4F7F2` bento tile
- **Primary Accent:** `#B7FF00` Electric Lime (paired strictly with `#050706` text/icons)
- **Typography:** `#F4F7F2` primary / `#A4AEA5` secondary, **Gilroy** scale (`12, 14, 16, 20, 28, 36`) with `tabular-nums`

---

## 6. UI Showcase & Screen Gallery

### Fresh `#050706` / `#B7FF00` Capture Set (Browser QA Session)
Captured live from `http://localhost:8081/`:
- **Session Recordings:**
  - [recording_4.mp4](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/recording_4.mp4)
  - [recording_5.mp4](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/recording_5.mp4)
  - [recording_6.mp4](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/recording_6.mp4)
- **Key Screens Captured:**
  - **Today (`/`):** [01_today.png](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/.system_generated/steps/365/media_0.png) — Bento hero card, 2×2 stat grid with `NumberOdometer`, Crew rings, Crew Jams, and Recent Sessions.
  - **Train — Body Map (`/train`):** [02_train_bodymap.png](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/.system_generated/steps/370/media_0.png) — Interactive Front/Back muscle selector + Today's Moves (`PaperFoldItem`).
  - **Train — Library (`/train`):** [03_train_library.png](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/.system_generated/steps/374/media_0.png) — Featured Exercises `DepthCarousel` + progressive 488-exercise library.
  - **Pulse (`/pulse`):** [04_pulse.png](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/.system_generated/steps/378/media_0.png) — Feed & Reels, audience filters, and Simple Fuel Ideas `DepthCarousel`.
  - **Progress (`/progress`):** [05_progress.png](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/.system_generated/steps/382/media_0.png) — Consistency ELO (`Momentum I`), 12-week Active Days matrix, and Bench Est. 1RM SVG curve.
  - **Appearance Studio (`/personalize`):** [06_personalize.png](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/.system_generated/steps/391/media_0.png) — Single-field accordions for Color Theme (`InkThemeWipe`), Typography, and `DragLiftCard` Home layout builder.
  - **Awards & Medals (`/awards`):** [07_awards.png](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/.system_generated/steps/400/media_0.png) — Crew Ranking, Medals, and Sticker Book `DepthCarousel`.
  - **Live Session / Grind Zone (`/session`):** [08_session_grind.png](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/.system_generated/steps/409/media_0.png) — Pure `#000000` focus mode with `TextDecode`, active set logger, `1px` rest bar, and 1-line music pill.

### Repository Screenshot Archive (`docs/screenshots/`)
Earlier full-flow reference screenshots are also archived in `docs/screenshots/`:
`today.png`, `train.png`, `pulse.png`, `progress.png`, `live_session.png`, `awards.png`, `profile.png`, `pr_day.png`, `scan.png`, `03_places.png`, `04_settings.png`, `05_routines.png`, `06_calculators.png`, `07_journal.png`, `08_measures.png`, `11_muscle_timeline.png`, `14_exercise_detail.png`.
