# Crew — Product Requirements Specification

## 1. Visual & UX Requirements (Obsidian Aurora Glassmorphism)
- **Canvas:** `#0A0D16` to `#111629` with 24px micro-dot grid and ambient radial aurora glows (`#2DD4BF`, `#A78BFA`, `#FB7185`).
- **Glass Cards:** `backdrop-filter: blur(20px)`, `rgba(255,255,255,0.06–0.10)` fill, `1px` fading luminous border, and subtle noise texture.
- **Semantic Colors:**
  - `#2DD4BF` Electric Mint-Teal: Completed sets, PR milestones, primary CTAs, lit heatmap cells.
  - `#FDBA74` → `#FB7185` Amber Peach: Crew Flame, Rescue Missions, streak warmth.
  - `#A78BFA` Luminous Violet: Chess ELO leagues, Crew Jams music bar, Progress mode.
  - `#7DD3FC` Soft Sky: Protect mode, planned rest days, recovery cues.
  - `rgba(255,255,255,0.04)` Frosted Neutral: Missed/unlogged calendar days (zero red).

## 2. Core Functional Requirements
1. **Solo Buddy Gamification:** Daily-capped Small-Win Points, 3x/week Crew Flame, 1-tap Cheers, Rescue Missions, Comeback Rewards, and Co-op Crew Bosses.
2. **5-Stage Chess ELO Ranking:** 5 stages (Rookie, Challenger, Momentum, Titan, Gym OG), 3 levels per stage (e.g., Rookie I/II/III), starting at `800`, weekly updates, league floor protection, and `0` ELO loss on planned breaks.
3. **Protect / Maintain / Progress:** 1-tap readiness selector that dynamically updates today's workout target, duration, intensity, and Crew Shield status.
4. **Weekly Routine & Body Map:** 3–4 day (or custom) A/B/C rotation schedule + interactive front/back muscle map + `15 / 30 / 45 min` selector (no somatotype labels).
5. **Multi-Snapshot Equipment Scan:** Upload/select multiple gym photos → detect & confirm equipment tags → display "Equipment at Bay" → map exercises to today's split (Push/Pull/Legs/Chest) + unlock machines in Gear Unlocked.
6. **Interactive Progress Charts:** Positive consistency heatmap, exercise PR curve selector, optional/hideable body weight trend, ELO progression chart, and Journal (Win/Note/Niggle).
7. **Trends / Wins Section:** Dedicated Strava-style feed isolated from workouts, auto-generated PR/streak cards, `🔥 👏 💪` reactions, audience picker (`Crew / My Gym / Everyone`), EXIF-strip & face-blur safety badges, and 1-tap Share PR Card export.
8. **Gym Pool Local Community:** Local gym roster with level tags, "Happy to help" spotter requests, same-gender filter option, and "Good Spotter" badge.
9. **Offline-First Engine:** Local storage persistence for workout logs, My Places gear, bilingual (`EN` / `HI`) exercise catalog, waveform rest timer with screen flash, and JSON/CSV export.
10. **Spotify & YouTube Music Crew Jams:** In-app glass mini-player on Home + collapsed pill in Active Workout with Play/Pause/Skip and "Share Gym Jam with Crew" toggle.

## 3. Explicit Exclusions
- No authentication/login wall for the investor prototype.
- No manual calorie/diet/Indian meal logging.
- No somatotype labels (ectomorph/endomorph/mesomorph).
- No before-and-after or "best body" rankings.
- No under-18 accounts.
