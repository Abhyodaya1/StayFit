# Crew — Complete Product Requirements Document (PRD), Round 2 Submission & Pitch

> **Submission:** SKG Real Estate Developers LLP — AI Product Development & Agentic AI Internship (Round 2)  
> **Theme:** *"Every rep moves you forward."*  
> **Live Architecture:** Universal React Native (`Expo SDK 58` + `TypeScript` + `Expo Router` + `expo-sqlite` + `Zustand` + `Reanimated 4`) — Mobile-first (`maxWidth: 440` phone frame on Web) with **zero login**, **zero API keys**, and **100% offline-first persistence**.

---

## 1. Problem Statement & User Research (Why Beginners Quit)

Beginners don't quit fitness because they lack willpower; they quit because existing apps ignore how real life feels:
- **50%** of non-members find the idea of going to a gym intimidating *(PureGym, 2023)*.
- **~40%** are nervous about looking like they don't know what they're doing *(PureGym, 2023)*.
- Logging drops sharply from **5.4 → 1.4 days/week** between week 4 and week 12 *(JMIR mHealth & uHealth, 2026)*.

### How Crew Solves All Six Beginner Friction Points
| Beginner Problem | Crew's Product Solution |
|---|---|
| **"Where do I start?"** | `Today` launches straight into the next queued workout with a 1-tap **Start Workout** or **Grind** button—no onboarding wall, no blank slate. |
| **"Everyone is watching."** | **Grind Zone** flips `Live Session` to pure `#000000` OLED focus (muted form animation, active set, hairline timer), while **Pulse** supports **Anonymous** and **Crew Only** posting with zero public like counts. |
| **"This plan isn't for me."** | Interactive **3D-tiltable Body Map** (`Train`) + **My Places** + **Camera Equipment Scan (`Gear Unlocked`)** filter **488 exercises** to the exact muscles, time (`15m / 30m / 45m`), and equipment in front of you. |
| **"Tracking calories is exhausting."** | **Zero calorie math.** Replaced with non-medical **Simple Fuel Ideas** (`Hostel High-Protein Bowl`, `Pre-Session Banana & Oats`, `Post-Lift Greek Yogurt Cup`). |
| **"What should I eat?"** | Practical, 10-minute home/hostel fuel cards inside `Pulse` without extreme diets or medical claims. |
| **"Nothing is changing."** | **Consistency ELO** (`800+` across 5 tiers), **12-Week Active Days Matrix**, **Bench Est. 1RM Curve**, **Muscle Timeline**, and **Personal Records** make every small rep visibly count. |

---

## 2. Answering the Four Core Evaluation Questions

### 1. Consistency — *What brings someone back on Day 2, Day 7, and after a missed day?*
- **Chess.com-Style Consistency ELO (`src/utils/elo.ts`):** Users start at `800 ELO` and climb 5 tiers (`Rookie`, `Challenger`, `Momentum`, `Titan`, `Gym OG` with `I/II/III` subdivisions).
- **Floor Protection & Zero-Loss Planned Breaks:** You never drop below your tier floor, and **Protect** mode or planned rest causes **0 ELO loss**.
- **Zero-Red Rule:** Crew never uses red for missed workouts or broken streaks. Missed/rest days remain calm frosted neutral (`rgba(244, 247, 242, 0.05)`), so coming back feels normal instead of shameful.

### 2. Fun — *Which interactions make a workout something to look forward to?*
- **Gamified Progression & Die-Cut Sticker Book (`/awards`):** Earn XP for sets (`+5 XP`), pushes (`+15 XP`), notes (`+10 XP`), and PRs (`+100 XP`), unlocking Medals and 6 collectible die-cut stickers (`Lifting Bear`, `Streak Flame`, `Flex Kettlebell`, `PR Bolt`, `Crew Crown`, `100 Club`).
- **Crew Jams:** Built-in workout mini-player on `Today` with a **Share with Crew** toggle that collapses into a 1-line strip inside `Live Session` & `Grind Zone`.
- **9 UI-Thread Motion Primitives (`app/src/components/motion/`):** `InkThemeWipe`, `NumberOdometer`, `TextDecode`, `DragLiftCard`, `AnimatedTag`, `CheckmarkDraw`, `DepthCarousel`, `PaperFoldItem`, and `AccordionGroup` — all running at 60/120fps on the UI thread (`scheduleOnRN`, respecting `useReducedMotion()`).

### 3. Friends — *What can friends do together here that they can't do in a group chat?*
- **Weekly Ring Accountability (`Today` → `Your Crew`):** Live progress rings (`2/3 days`) per friend.
- **Gym/Session-Gated Nudges:** `Push (1/d)` is gated to when you are checked into your gym or actively in a workout; `Come to Gym` invites are gated to `Local Gym` check-in—keeping every notification authentic rather than spam.
- **Pulse & My Gym Pool:** Positive-only `Feed` & `9:16 Reels` with calm reaction chips (`Respect`, `Inspired`, `Felt that`), zero public like counts, and privacy-safe `My Gym` discovery by training window (`Morning` / `Evening`), never live GPS.

### 4. Gen Z — *Why would a 20-year-old choose this app and tell their friends?*
- **Appearance Studio (`/personalize`):** Gen Z wants their app to feel like *theirs*. Crew lets users customize the **entire color palette** (presets + custom background, text, accent, orchid, lavender, deep purple with auto-contrast), swap **Heading / Body / Numeric** fonts, reorder **Today** blocks via drag-and-drop (`DragLiftCard`), and toggle tabs.
- **Aesthetic & Tactile Craft:** Follows the exact `#050706` / `#101A10` / `#0E1410 → #151F16` / `#B7FF00` / `#F4F7F2` / `#A4AEA5` design system with frosted glass floating navigation and zero toxic comparison.

---

## 3. Product Requirements & Feature Inventory (What Crew Ships Today)

### Navigation Shell (4 Floating Glass Tabs + Modals)
- **Tabs (`app/(tabs)/_layout.tsx`):** `Today`, `Train`, `Pulse`, `Progress` inside a floating glass capsule (`borderRadius: 9999`) where the active tab smoothly expands (`380ms` bezier) into a `#B7FF00` pill with `#050706` icon + label and selection haptics.
- **Mobile-First Frame on Web (`app/_layout.tsx`):** Centered `maxWidth: 440` phone viewport on desktop browsers so laptops preview the exact mobile experience.

### Complete Screen & Feature Matrix (23 Routes)
1. **`Today` (`/`):** Greeting (`TextDecode`), `Today` heading, dominant `#B7FF00` hero session card with 7-day bar sparkline, `Protect / Maintain / Progress` readiness chips, 2×2 asymmetric bento stat grid (`NumberOdometer` for ELO, Weekly Sessions, Last Volume, Season XP), `CrewStatusStrip`, `Your Crew` rings + gated actions + `Note` modal, `Crew Jams`, and `Recent Sessions`.
2. **`Train` (`/train`):** Segmented `Body Map` / `Library` / `Routines` shell; interactive Front/Back SVG `BodyMap`; **Featured Exercises** & **Routines** `DepthCarousel`; progressive virtualized **488-exercise Library** (`PaperFoldItem` favorite/dismiss + `FlatList` infinite batching); **Add Exercise** picker modal.
3. **`Pulse` (`/pulse`):** `Feed` & `9:16 Reels` toggle, `AnimatedTag` audience filters (`Everyone`, `Crew`, `My Gym`, `Anonymous`), **Local Gym Pool**, **Simple Fuel Ideas** `DepthCarousel`, `PaperFoldItem` save/dismiss, calm reactions, and `/pulse/compose`.
4. **`Progress` (`/progress`):** Consistency ELO 5-stage bar, **12-Week Active Days Matrix**, **Bench Est. 1RM Curve** (`react-native-svg` with `#B7FF00` curve & `#A4AEA5` axes), Total Volume, Body Weight, and links to `/timeline`, `/measures`, `/journal`, `/tools`, `/profile`, `/awards`.
5. **`Live Session & Grind Zone` (`/session`):** `useKeepAwake`, set types (`N/W/D/F/RP/CL`), RPE/RIR, unilateral `L/R`, plate calculator, `Swap`, rest timer + `RestGlow`, `CheckmarkDraw` set checks, background `preloadExerciseArt()`, and 1-tap **Grind Zone** (`#000000` OLED focus).
6. **`PR Day` (`/pr-day`):** 1RM attempt dialer (`NumberOdometer`), `PR UNLOCKED` (`TextDecode`), `+100 XP`, Crew-only or video-verified Pulse Reel sharing.
7. **`Awards & Medals` (`/awards`):** `#1–#3` Crew Ranking, 4 Medals, and `DepthCarousel` Sticker Book.
8. **`Appearance Studio` (`/personalize`):** Single-field `AccordionGroup`s for `Color Theme` (`InkThemeWipe`), `Typography / Fonts` (nested `Heading` / `Body` / `Numeric` accordions), `Today Layout Blocks` (`DragLiftCard`), and `Motion & Visibility`.
9. **Offline Utility Suite:** `Profile` (`/profile`), `My Places` (`/places`), `Camera Equipment Scan` (`/scan`), `Routines` (`/routines`), `Exercise Detail` (`/exercise/[id]`), `Muscle Timeline` (`/timeline`), `Body Measurements` (`/measures`), `Training Journal` (`/journal`), `12 Calculators` (`/tools`), and `Settings` (`/settings`).

---

## 4. Architecture, Performance & Compliance

### Tech Stack
- **Frontend & Routing:** Expo `~58.1.5`, React Native `0.88.2`, TypeScript `~6.0.3`, `expo-router ~58.1.2`
- **Offline Storage & State:** `expo-sqlite ~58.0.20` (typed repositories + 8-week demo seed) + `zustand ^5.1.1`
- **Motion & Glass:** `react-native-reanimated 4.7.1`, `react-native-worklets 0.13.3` (`scheduleOnRN`), `react-native-gesture-handler ~3.3.0`, `expo-glass-effect ~58.0.6`, `expo-blur ~58.0.7`, `expo-haptics ~58.0.8`, `react-native-svg 15.16.0`

### Performance Engineering (Web & Mobile)
- **Per-Slug Lazy Exercise Animations:** Split 464 animations (`25.35 MB`) into individual `/data/art/<slug>.json` files (`~54 KB` avg, `229 KB` max), reducing the main JS bundle from `30 MB` to **`3.9 MB`**.
- **Bounded LRU Caches & Zero Leaks:** 32-entry LRU animation cache with `AbortController` cleanup, `cancelAnimation()` on unmount, and 40-entry `exerciseRepo` query cache.

### Pre-Submission Checklist (Page 19 Guardrails)
- [x] Opens in any browser with **no login** or installation
- [x] **Zero** passwords, secrets, or external API keys
- [x] **Zero** real people's personal data (100% fictional Crew & Pulse seed)
- [x] **Zero** medical claims or extreme diet advice
- [x] **Zero-Red Rule** strictly enforced across all streaks and heatmaps
- [x] Mobile-first layout (`maxWidth: 440` centered on desktop Web)

---

## 5. AI Notes (Tools, Decisions & Self-Fixes)
- **AI Tools Used:** Antigravity agentic coding workflow for TypeScript/Expo architecture, Reanimated 4 UI-thread motion primitives, and Chrome DevTools browser QA.
- **Key Human Product Calls:** Enforcing the Zero-Red Rule, gating `Push` / `Come to Gym` to real gym check-ins or active workouts, removing public like counts on Pulse, and building `Appearance Studio` so Gen Z owns the UI.
- **Engineering Fixes Caught & Resolved:**
  1. Fixed `ReferenceError: Cannot access 'totalSets' before initialization` in `awards.tsx`.
  2. Fixed `react-native-svg` Web `transform-origin` DOM error by rotating the parent `<Svg>` instead of `<AnimatedCircle origin=...>` in `GamificationEffects.tsx`.
  3. Solved Cloudflare Workers' `25 MiB` asset limit by replacing the `25.35 MB` monolithic `exerciseArt.json` web import with lazy per-slug `/data/art/<slug>.json` chunks + LRU cache.

---

## 6. 3-Minute Demo & Investor Pitch Script

> **[0:00 – 0:30 | The Problem]**  
> "Starting at the gym is easy; staying consistent is hard. Half of non-members find the gym intimidating, and tracking drops from 5.4 days to 1.4 days a week by week 12 because apps feel like lonely spreadsheets with harsh red guilt. We built **Crew**—a supportive gym buddy OS where *every rep moves you forward*."
>
> **[0:30 – 1:15 | Customization & Design — Why Gen Z Picks Crew]**  
> "Gen Z doesn't want a rigid corporate template. Right inside **Appearance Studio**, users customize their entire color palette with circular ink-spread transitions, swap heading, body, and numeric fonts, and drag-and-drop their Today blocks—all wrapped in our `#050706` and `#B7FF00` bento glassmorphism."
>
> **[1:15 – 2:00 | Consistency, Fun & Friends — ELO, Crew, Pulse & Music]**  
> "Consistency works like Chess.com: you climb from 800 ELO across five tiers with floor protection and zero loss on planned breaks. You unlock medals and stickers, share tracks via **Crew Jams**, push friends *only* when you're actually at the gym, and scroll **Pulse**—gym-only Feed & Reels with zero toxic public like counts and simple non-medical fuel ideas."
>
> **[2:00 – 2:45 | Interactive Workouts & Offline-First Architecture]**  
> "In **Train**, tap our interactive Body Map or scan your gym gear to filter 488 exercises and 464 animated demos—lazy-loaded at ~50 KB each for instant speed. One tap enters **Grind Zone**—pure `#000000` focus. And everything runs **100% offline-first** on SQLite with zero login walls."
>
> **[2:45 – 3:00 | Close]**  
> "Crew is live on iOS, Android, and Web from one codebase. Every rep moves you forward."

---

## 7. UI Screenshots & Live Session Recordings

### Fresh `#050706` / `#B7FF00` Capture Set
- **Today (`/`):** [01_today.png](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/.system_generated/steps/365/media_0.png)
- **Train — Body Map (`/train`):** [02_train_bodymap.png](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/.system_generated/steps/370/media_0.png)
- **Train — Library (`/train`):** [03_train_library.png](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/.system_generated/steps/374/media_0.png)
- **Pulse (`/pulse`):** [04_pulse.png](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/.system_generated/steps/378/media_0.png)
- **Progress (`/progress`):** [05_progress.png](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/.system_generated/steps/382/media_0.png)
- **Appearance Studio (`/personalize`):** [06_personalize.png](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/.system_generated/steps/391/media_0.png)
- **Awards & Medals (`/awards`):** [07_awards.png](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/.system_generated/steps/400/media_0.png)
- **Grind Zone (`/session`):** [08_session_grind.png](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/.system_generated/steps/409/media_0.png)
- **Browser Walkthrough Recordings:** [recording_4.mp4](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/recording_4.mp4), [recording_5.mp4](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/recording_5.mp4), [recording_6.mp4](file:///C:/Users/ASUS/.gemini/antigravity/brain/6c11db50-ab4b-47cc-81f7-7c70484140b3/recording_6.mp4)

### Repository Screenshot Archive (`docs/screenshots/`)
| Screen | File |
|---|---|
| Today | [today.png](docs/screenshots/today.png) |
| Train | [train.png](docs/screenshots/train.png) |
| Pulse | [pulse.png](docs/screenshots/pulse.png) |
| Progress | [progress.png](docs/screenshots/progress.png) |
| Live Session | [live_session.png](docs/screenshots/live_session.png) |
| PR Day | [pr_day.png](docs/screenshots/pr_day.png) |
| Awards | [awards.png](docs/screenshots/awards.png) |
| Profile | [profile.png](docs/screenshots/profile.png) |
| Equipment Scan | [scan.png](docs/screenshots/scan.png) |
| Places | [03_places.png](docs/screenshots/03_places.png) |
| Settings | [04_settings.png](docs/screenshots/04_settings.png) |
| Routines | [05_routines.png](docs/screenshots/05_routines.png) |
| 12 Calculators | [06_calculators.png](docs/screenshots/06_calculators.png) |
| Journal | [07_journal.png](docs/screenshots/07_journal.png) |
| Body Measures | [08_measures.png](docs/screenshots/08_measures.png) |
| Muscle Timeline | [11_muscle_timeline.png](docs/screenshots/11_muscle_timeline.png) |
| Exercise Detail | [14_exercise_detail.png](docs/screenshots/14_exercise_detail.png) |
