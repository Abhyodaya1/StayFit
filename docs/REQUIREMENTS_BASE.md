# Functional Requirements & Route Checklist (`docs/REQUIREMENTS_BASE.md`)

> **Phase 1 Scope:** Faithful GymMane offline-first port in React Native (Expo + TypeScript + Expo Router + `expo-sqlite`) using the Smoked Glassmorphism design system (`AGENTS.md`).

---

## 1. Screen-to-Route Mapping & Status

| GymMane Screen | Expo Router Route | Status | Notes |
| :--- | :--- | :--- | :--- |
| Today / Home | `app/(tabs)/index.tsx` | `[ ] Todo` | Next routine/workout card, weekly goal strip, Light/Deload toggle, quick shortcuts |
| Train / Body Map | `app/(tabs)/train.tsx` | `[ ] Todo` | Interactive Front/Back SVG Body Map, Place equipment filter, suggested moves |
| Progress / Stats | `app/(tabs)/progress.tsx` | `[ ] Todo` | 84-day positive-only heatmap, 1RM/PR curves, Bodyweight log, History & Timeline links |
| Exercises Library | `app/(tabs)/library.tsx` | `[ ] Todo` | Searchable 488-exercise catalog, muscle/equipment/difficulty filters, favorites |
| Live Workout Session | `app/session.tsx` | `[ ] Todo` | Clock, animated `ExerciseArt`, Set Kinds, unilateral L/R, Plates/side, Rest timer + `RestGlow` |
| Exercise Detail & Form | `app/exercise/[id].tsx` | `[ ] Todo` | Animated `ExerciseArt`, numbered steps, progression rule, per-exercise history |
| Places Manager | `app/places.tsx` | `[ ] Todo` | *Local Gym* & *Home Dumbbells* presets, equipment & plate inventory toggles |
| Routines & Weekly Plan | `app/routines/index.tsx` | `[ ] Todo` | PPL + Upper/Lower routines, A/B/C rotation, planned rest days |
| Routine Editor | `app/routines/[id].tsx` | `[ ] Todo` | Add/reorder exercises, target sets/reps, progression rules |
| Muscle Timeline | `app/timeline.tsx` | `[ ] Todo` | `15d` / `30d` / `60d` / `90d` Body Map volume breakdown |
| Training Journal | `app/journal/index.tsx` | `[ ] Todo` | Notes by `NoteKind` (`note`, `plan`, `done`, `pain`), pinned filter |
| Calculators / Tools | `app/tools/index.tsx` | `[ ] Todo` | 1RM, Plate Loader, Warmup Ramp, RPE, DOTS/Wilks, Body/Macro calculators |
| Body Measurements | `app/measures.tsx` | `[ ] Todo` | 12 measurement keys (including sided L/R) + progress log |
| Awards / Medals | `app/awards.tsx` | `[ ] Todo` | Medal shelf with unlocked/locked states |
| Settings & Data | `app/settings.tsx` | `[ ] Todo` | Units (`kg`/`lb`), weekly goal, CSV export preview, Reset Demo Data |

---

## 2. Offline-First Local Backend (`expo-sqlite` + Typed Repos)
- `[ ] Todo` `src/db/schema.ts` — SQLite tables (`exercises`, `places`, `routines`, `workout_sessions`, `workout_sets`, `body_measures`, `journal_notes`, `settings`).
- `[ ] Todo` `src/db/repos/exerciseRepo.ts` — Query/filter catalog, favorites, custom exercises.
- `[ ] Todo` `src/db/repos/workoutRepo.ts` — Start/update/finish sessions, compute PRs & 1RM history.
- `[ ] Todo` `src/db/repos/routineRepo.ts` — CRUD routines, weekly schedule, rotation state.
- `[ ] Todo` `src/db/repos/progressRepo.ts` — 84-day heatmap, PR curves, muscle timeline, body measures.
- `[ ] Todo` `src/db/repos/placeRepo.ts` — Saved places, equipment & plate configs.
- `[ ] Todo` `src/db/repos/settingsRepo.ts` — Unit, weekly goal, deload/light mode, seed/reset flag.
- `[ ] Todo` `src/db/seed.ts` — First-launch investor-demo seed (50+ exercises or full 488 catalog, 8 weeks of workout history, PR curves, body measurements, PPL + Upper/Lower routines, *Local Gym* & *Home Dumbbells*).

---

## 3. Workable Demo Stubs (Phase 1)
To keep Phase 1 investor-demo ready and 100% offline without native OS permission friction:
1. **CSV / JSON Export Preview:** Generates real CSV/JSON from SQLite `workout_sessions` & `workout_sets` and displays a formatted copyable/shareable preview modal (`Share.share` + copy).
2. **Reset Demo Data Button:** Wipes SQLite tables and re-runs `seed.ts` in one tap inside Settings so demos can be reset cleanly.
3. **Local-Only Persistence:** All writes go directly to `expo-sqlite` with zero network/cloud dependencies.
4. **Progress Photos Placeholder:** Local image URI picker / demo placeholder thumbnails without requiring cloud upload.
