# Functional Requirements & Route Checklist (`docs/REQUIREMENTS_BASE.md`)

> **Phase 1 Scope:** Faithful GymMane offline-first port in React Native (Expo + TypeScript + Expo Router + `expo-sqlite`) using the Smoked Glassmorphism design system (`AGENTS.md`).

---

## 1. Screen-to-Route Mapping & Status

| GymMane Screen | Expo Router Route | Status | Notes |
| :--- | :--- | :--- | :--- |
| Today / Home | `app/(tabs)/index.tsx` | `[x] Done` | Next routine/workout card, weekly goal strip, Light/Deload toggle, quick shortcuts |
| Train / Body Map | `app/(tabs)/train.tsx` | `[x] Done` | Interactive Front/Back SVG Body Map, Place equipment filter, suggested moves |
| Progress / Stats | `app/(tabs)/progress.tsx` | `[x] Done` | 84-day positive-only heatmap, 1RM/PR curves, Bodyweight log, History & Timeline links |
| Exercises Library | `app/(tabs)/library.tsx` | `[x] Done` | Searchable 488-exercise catalog, muscle filters, favorites |
| Live Workout Session | `app/session.tsx` | `[x] Done` | Clock, animated `ExerciseArt`, Set Kinds, RPE/RIR, unilateral L/R, Plates/side, Rest timer + `RestGlow`, Finish Recap |
| Exercise Detail & Form | `app/exercise/[id].tsx` | `[x] Done` | Animated `ExerciseArt`, numbered steps, per-exercise SQLite history |
| Places Manager | `app/places.tsx` | `[x] Done` | *Local Gym* & *Home Dumbbells* presets, equipment toggles |
| Routines & Weekly Plan | `app/routines/index.tsx` | `[x] Done` | PPL + Upper/Lower routines, Start Routine CTA |
| Muscle Timeline | `app/timeline.tsx` | `[x] Done` | `15d` / `30d` / `60d` / `90d` Body Map volume breakdown |
| Training Journal | `app/journal/index.tsx` | `[x] Done` | Notes by `NoteKind` (`note`, `plan`, `done`, `pain`), pin toggle |
| Calculators / Tools | `app/tools/index.tsx` | `[x] Done` | All 12 calculators (1RM, Plate Loader, Warmup, RPE, DOTS, Wilks, BMI, BF%, FFMI, TDEE, Protein, Water) |
| Body Measurements | `app/measures.tsx` | `[x] Done` | 12 measurement keys (including sided L/R) + history |
| Awards / Medals | `app/awards.tsx` | `[x] Done` | Medal shelf with unlocked/locked states |
| Settings & Data | `app/settings.tsx` | `[x] Done` | Units (`kg`/`lb`), weekly goal, JSON/CSV export preview, Reset Demo Data |

---

## 2. Offline-First Local Backend (`expo-sqlite` + Typed Repos)
- `[x] Done` `src/db/database.ts` — SQLite schema (`exercises`, `places`, `routines`, `workout_sessions`, `workout_sets`, `body_measures`, `journal_notes`, `settings`).
- `[x] Done` `src/db/repos/exerciseRepo.ts` — Query/filter 488-exercise catalog, favorites, custom exercises.
- `[x] Done` `src/db/repos/workoutRepo.ts` — Save sessions & sets, compute PRs & 1RM history.
- `[x] Done` `src/db/repos/routineRepo.ts` — CRUD routines & rotation plans.
- `[x] Done` `src/db/repos/progressRepo.ts` — 84-day heatmap, PR curves, muscle timeline, body measures, journal notes.
- `[x] Done` `src/db/repos/placeRepo.ts` — Saved places & equipment configs.
- `[x] Done` `src/db/repos/settingsRepo.ts` — Unit, weekly goal, deload/light mode, export JSON.
- `[x] Done` `src/db/seed.ts` — First-launch demo seed (488 exercises, 8 weeks of workout history, PR curves, body measurements, PPL + Upper/Lower routines, *Local Gym* & *Home Dumbbells*).
