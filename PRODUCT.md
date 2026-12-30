# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Gen Z and young gym lifters who want calm, social consistency tracking with a small close Crew—without spreadsheet bloat, login walls, or noisy public social feeds.

## Product Purpose

Crew is a zero-login, offline-first gym buddy and workout consistency app. It launches straight into `Today` with pre-seeded demo data, helps lifters plan sessions around an interactive 3D Body Map, execute workouts distraction-free in Grind Zone, and stay consistent with friends via positive-only accountability.

## Positioning

Unlike punitive streak trackers or algorithm-driven fitness social networks, Crew combines a strict **Zero-Red Rule** (rest days and missed targets never appear in red), **Zero Public Like Counts** (calm reactions only: `Respect`, `Inspired`, `Felt that`), **Consistency ELO** with floor protection on planned breaks, and **Grind Zone**—a distraction-free input-only workout mode where social sharing unlocks only after every exercise is completed.

## Operating Context

- **Pre-workout (`Today` & `Train`):** Check readiness (`Protect`, `Maintain`, `Progress`), push or message Crew (`1/day` Push limit gated to gym check-in or active workout), pick target muscles on the 3D Body Map (`Plan Mode`: `Grind`, `Cut`, `Build`, `Usual`), or build/save weekly splits to `Routines`.
- **In-session (`Live Session`, `Grind Zone`, `PR Day`):** Log sets (`N / W / D / F / RP / CL`, RPE/RIR, L/R unilateral), use Plates-per-side calculator and Rest Timer, or enter Grind Zone for sequential input-only focus; log 1RM attempts in `PR Day` with video-verified Public Viral Feed gating.
- **Post-workout & Community (`Pulse`, `Progress`, `Profile`, `Awards`):** Share workouts/Reels to `Everyone`, `Crew`, `My Gym` (with Local Gym Pool windows), or `Anonymous`; review 12-week Active Days matrix, Bench Est. 1RM curve, Crew Ranking, Targets, Measurements, Journal, and 12 Calculators.

## Capabilities and Constraints

- **Zero Login / Instant Entry:** App launches directly into `Today` with rich fictional demo data; no auth screens or onboarding walls.
- **Zero Real People Data & Zero API Keys:** All Crew members, Pulse posts, Reels, comments, and Local Gym Pool profiles are 100% fictional; music (`Crew Jams`) and `Camera Equipment Scan` use local offline demo adapters.
- **No Medical Claims:** Copy stays focused on consistency, energy, peer motivation, and general fitness education.
- **Preserve Core Assets:** Interactive 3D Body Map and all 464 animated workout demonstrations (`ExerciseArt`) across 488 exercises must be preserved.
- **Offline-First Storage:** Backed by `localStorage` on Web (with `expo-sqlite` schema parity in the Expo codebase).
- **Zero-Red & Zero-Public-Likes Guardrails:** Never use red for missed workouts/streaks/errors; never display public like counts.
- **Gamification Gate:** Baseline motion stays refined and silent; ask before adding intense streak fires, particle bursts, sound effects, or dramatic cheer explosions.

## Brand Commitments

- **Name:** Crew
- **Tone:** Calm, disciplined, supportive, peer-focused, non-judgmental.
- **Core Assets:** 488 vetted exercises, 464 animated workout demonstrations, interactive 3D Body Map, and `app/assets/images/crew/` demo media.

## Evidence on Hand

- Working Expo Web export (`app/dist/`) and 18-screen route map (`Today`, `Train`, `Pulse`, `Progress`, `Live Session / Grind Zone`, `PR Day`, `Exercises Library`, `Exercise Detail`, `Routines`, `Places`, `Camera Equipment Scan`, `Awards & Medals`, `Muscle Timeline`, `Body Measurements`, `Training Journal`, `12 Calculators`, `Account / Profile`, `Settings`, `Appearance Studio`).
- Deterministic demo seed (`app/src/db/seed.ts`) covering 8 weeks of workout history, Crew, Pulse Feed & Reels, comments, targets, and Local Gym Pool.

## Product Principles

1. **Zero Friction First:** Never block the lifter with sign-in walls or noisy setup before their first rep.
2. **Positive-Only Accountability:** Reward consistency with ELO, Fire Streaks, and 1/day Crew Pushes—never punish rest with red states.
3. **Focus During the Set, Share After:** Keep Grind Zone pure and input-only; unlock social sharing only when the workout is finished.
4. **User-Owned Experience:** Let lifters customize their palette, fonts, Today blocks, Grind Zone elements, and visible tabs.
