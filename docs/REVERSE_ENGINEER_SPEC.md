# GymMane Reverse-Engineer Specification (`docs/REVERSE_ENGINEER_SPEC.md`)

> **Reference Source:** `GymMane/` (Flutter/Dart v2.10.0, read-only GPL-3.0 reference)  
> **Target Architecture:** React Native (Expo + TypeScript + Expo Router + `expo-sqlite`)  
> **Scope:** Phase 1 faithful replication of GymMane's screens, data models, and offline-first UX using the Crew Smoked Glassmorphism design system (`AGENTS.md`). No custom Crew social/ELO/music features in Phase 1.

---

## 1. Screen-by-Screen Navigation Map

GymMane's `AppShell` (`lib/app/app_shell.dart`) routes between top-level tabs and full-screen/sheet sub-routes. For the Expo Router port in `./app`:

| GymMane Route / Screen | Source File | Expo Router Target | Purpose & Key UI |
| :--- | :--- | :--- | :--- |
| **Today / Home** (`home`) | `home_screen.dart` | `app/(tabs)/index.tsx` | Today's next routine/workout card, weekly goal streak & check-in strip, Light/Deload toggle, quick shortcuts to Body Map, Tools, Journal, Places, Settings. |
| **Train / Body Map** (`train`) | `train_screen.dart` | `app/(tabs)/train.tsx` | Interactive Front/Back anatomical Body Map (`body_map.dart`), muscle group chips, active Place equipment filter, suggested moves list, and Start Session CTA. |
| **Progress / Stats** (`progress`) | `progress_screen.dart` | `app/(tabs)/progress.tsx` | 12-week (84-day) positive-only activity heatmap, PR & estimated 1RM strength curves, Bodyweight quick-log, Awards/Medals link, and Muscle Timeline link. |
| **History** (`history`) | `history_screen.dart` | `app/(tabs)/history.tsx` (or Progress sub-view) | Chronological list of `LoggedSession` entries, tap to inspect sets/volume (`workout_view_screen.dart`). |
| **Exercises Library** (`exercises`) | `exercises_screen.dart` | `app/(tabs)/library.tsx` | Searchable 488-exercise catalog with muscle, equipment, and difficulty filters, favorites (`star`), and custom exercise creation. |
| **Exercise Detail** (`exercise-detail`) | `exercise_detail_screen.dart` | `app/exercise/[id].tsx` | Animated vector `ExerciseArt`, primary/secondary muscles, numbered `How to` steps, progression rule, and per-exercise history + 1RM chart. |
| **Live Session** (`session`) | `session_screen.dart` | `app/session.tsx` (Modal) | Full-screen active workout: live elapsed clock, `ExerciseArt` demo, Swap Exercise, Form cues accordion, Set logger (`normal`, `warmup`, `drop`, `failure`, `restPause`, `cluster`, RPE/RIR, unilateral `left`/`right`), Superset link (`linkedNext`), Plates-per-side sheet, Rest timer (`-15s`/`+15s`, `RestGlow` flash + `rest_over.wav`), Session Complete summary. |
| **Places** (`places`) | `places_screen.dart` | `app/places.tsx` | Manage saved gyms/kits (`Local Gym`, `Home Dumbbells`), toggle available equipment, barbell weight, plate inventory, and dumbbell rack weights. |
| **Routines & Plans** (`routines` / `routine-edit`) | `routines_screen.dart`, `routine_edit_screen.dart` | `app/routines/index.tsx`, `app/routines/[id].tsx` | Create/edit routines, weekly schedule (`weeklyPlan`), A/B/C rotation mode (`rotationIds`), planned rest days (`daysOff` preserving streak). |
| **Muscle Timeline** (`timeline`) | `timeline_screen.dart` | `app/timeline.tsx` | `15d` / `30d` / `60d` / `90d` period breakdown showing Front/Back Body Map volume heat per muscle group. |
| **Journal / Notes** (`notes` / `note-edit`) | `notes_screen.dart`, `note_edit_screen.dart` | `app/journal/index.tsx`, `app/journal/[id].tsx` | Training notes categorized by `NoteKind` (`note`, `plan`, `done`, `pain`), pinned notes, folders, and external links. |
| **Calculators / Tools** (`tools` / `tool-detail`) | `tools_screen.dart`, `tool_detail_screen.dart` | `app/tools/index.tsx`, `app/tools/[id].tsx` | 12 calculators: 1RM (`rm`), Plate Loader (`plate`), Warmup Ramp (`warmup`), RPE (`rpe`), DOTS (`dots`), Wilks (`wilks`), BMI (`bmi`), Body Fat (`bf`), FFMI (`ffmi`), Calories (`cal`), Protein (`protein`), Water (`water`). |
| **Body Measurements & Photos** (`measures` / `compare`) | `measures_screen.dart`, `compare_screen.dart` | `app/measures.tsx` | 12 measurement keys (`neck`, `shoulders`, `chest`, `arm`, `forearm`, `waist`, `abdomen`, `hips`, `thigh`, `calf`, `bodyfat`, `bp`) with unilateral `left`/`right` support + progress photos. |
| **Awards / Medals** (`awards`) | `awards_screen.dart` | `app/awards.tsx` | Unlocked & locked medal shelf (`badges` / `badges3d`) with milestone criteria. |
| **Settings** (`settings`) | `settings_screen.dart` | `app/settings.tsx` | Units (`kg`/`lb`), weekly goal, Light/Deload defaults, CSV export preview, JSON backup/restore, Reset Demo Data, and Privacy/About. |

---

## 2. Extracted Local Data Models, Fields & Enums

### 2.1 `Exercise` (`lib/models/exercise.dart`)
- **Fields:** `id: string`, `name: string`, `primary: string`, `secondary: string[]`, `equipment: string`, `difficulty: string`, `art: string` (slug for `assets/art/<slug>.txt`), `steps: string[]`, `mode: '' | 'cardio' | 'time'`, `aliases: string[]`, `kind: '' | 'strength' | 'calisthenics' | 'cardio' | 'stretch' | 'sport'`.
- **Muscle Catalog (`kMuscles`):** `chest`, `shoulders`, `biceps`, `triceps`, `forearms`, `back`, `core`, `quads`, `hamstrings`, `glutes`, `calves`, `cardio` (mapped across `front` / `back` views).

### 2.2 `LoggedSession`, `LoggedExercise`, `LoggedSet` (`lib/models/workout.dart`)
- **Enum `SetKind`:** `normal`, `warmup`, `drop`, `failure`, `restPause`, `cluster`.
- **Enum `PrKind`:** `weight`, `distance`, `time`, `reps`.
- **`LoggedSet`:** `reps: number`, `weight: number`, `kind: SetKind`, `rpe?: number`, `sec?: number`, `km?: number`, `note: string`, `left?: number` (unilateral left reps), `right?: number` (unilateral right reps).
  - Computed: `counts` (`kind !== 'warmup'`), `sided` (`left != null && right != null`), `rir` (`10 - rpe`), `volume`, `oneRm` (uses RPE table `_rpeTable` when RPE 6–10 & reps 1–12, else Epley `weight * (1 + reps / 30)`).
- **`LoggedExercise`:** `id`, `name`, `primary`, `sets: LoggedSet[]`, `incline?: number`, `kcal?: number`, `on?: Date`.
- **`LoggedSession`:** `id`, `title`, `dateIso`, `durationSec`, `totalVolumeKg`, `setsCompleted`, `exercises: LoggedExercise[]`.

### 2.3 `WorkoutSession`, `SessionExercise`, `SessionSet` (`lib/models/live_session.dart`)
- **`SessionSet`:** `reps`, `repsR?: number` (right-side unilateral reps), `goal?: string`, `note`, `rest?: number`, `weight`, `done: boolean`, `half: boolean` (left side done, right pending), `kind: SetKind`, `rpe?`, `sec?`, `km?`.
- **`SessionExercise`:** `id`, `name`, `primary`, `sets: SessionSet[]`, `linkedNext: boolean` (superset), `jumpNext: boolean`, `swappedFrom?: string`, `slot?: string`, `skips: number`.
- **`WorkoutSession`:** `exercises`, `currentIndex`, `complete`, `manual`, `deload`, `lightened`, `routineId?`, `name?`, `loggedAt?`, `restEndsAt?`, `restFrozen?`, `restSwitch`.

### 2.4 `GymPlace` (`lib/models/place.dart`)
- **Fields:** `id: string`, `name: string`, `equipment: string[]`, `plates: Record<number, number>`, `bar?: number` (default 20 kg / 45 lb), `dumbbells: number[]`.

### 2.5 `ProgressRule` (`lib/models/progression.dart`)
- **Enum `ProgressKind`:** `manual`, `linear`, `double`, `volume`, `amrap`, `wave`.
- **Enum `SetScheme`:** `straight`, `topSet`, `pyramid`.
- **Fields:** `kind`, `low`, `high`, `sets`, `maxSets`, `fails`, `deloadPct`, `maxRpe`, `scheme`, `dropPct`, `tm` (training max), `since`, `extra`.

### 2.6 `BodyMeasure` & `CustomMeasure` (`lib/models/measure.dart`)
- **Keys (`kMeasureKeys`):** `neck`, `shoulders`, `chest`, `arm`, `forearm`, `waist`, `abdomen`, `hips`, `thigh`, `calf`, `bodyfat`, `bp`.
- **Sided Keys (`kSidedMeasureKeys`):** `arm`, `forearm`, `thigh`, `calf` (`left` & `right` values).
- **`BodyMeasure`:** `date`, `key`, `value`, `note`, `left?`, `right?`, `low?` (diastolic BP), `pulse?`.

### 2.7 `GymNote` (`lib/models/note.dart`)
- **Enum `NoteKind`:** `note`, `plan`, `done`, `pain`.
- **Fields:** `id`, `exerciseId` (empty = general note), `date`, `kind`, `text`, `media: string[]`, `createdAt`, `pinned: boolean`, `folder: string`, `links: { name: string; url: string }[]`.

### 2.8 `Profile` (`lib/models/profile.dart`)
- **Fields:** `name`, `sex`, `born`, `birthday?`, `heightCm`, `weightKg`, `activity`, `weeklyGoal`, `photo`, `handle`, `badge`, `banner`, `since?`, `medals: string[]`.

---

## 3. Core Micro-Interactions & Logic
1. **Rest Timer + `RestGlow` (`rest_glow.dart`):** Checking off a set triggers `expo-haptics` impact and starts the rest countdown (`exerciseRest[id] ?? 75s`). `-15s` / `+15s` buttons adjust live. At `00:00`, `RestGlow` pulses a blurred `#E4DCAD` screen-edge border twice + plays `rest_over.wav` + fires success haptic.
2. **Plates-per-Side Calculator:** Given `targetWeight` and `place.bar` (20 kg) + `place.plates`, greedily computes plates per side (e.g. `20 + 2×(20 + 5 + 2.5)`).
3. **Left / Right Unilateral Sets:** Exercises marked sided track `reps` (Left) and `repsR` (Right) independently, with a `half` intermediate state before `done = true`.
4. **Swap Exercise:** Replaces current `SessionExercise` with a same-primary-muscle alternative available at the active `GymPlace`, preserving `swappedFrom` / `slot`.
5. **Streak & Weekly Goal (`kHeatmapDays = 84`):** 12-week grid where logged sessions and planned `daysOff` preserve the streak. **Zero-Red Rule:** unlogged days render as blank frosted neutral (`rgba(238, 238, 238, 0.04)`).
6. **Auto-Progression Hints:** Evaluates `ProgressRule` against the last logged session (e.g. Linear `+2.5 kg`, Double Progression hit top of `low–high` rep range → increase weight, or Deload `-10%` after `fails` consecutive misses).

---

## 4. Local Asset Inventory (`GymMane/assets/`)
- **`assets/art/` (473 `.txt` files):** Newline-separated SVG `d` path keyframes (~1.56s loop) for vector exercise demonstrations.
- **`assets/audio/` (`rest_over.wav`, `silence.wav`):** Rest timer completion chime.
- **`assets/badges/` (82 files) & `assets/badges3d/` (328 files):** Achievement & milestone medal artwork.
- **`assets/img/` (24 files):** Recovery, vessel, and default profile/banner images.
- **`assets/shaders/` (`medal3d.frag`, `medal.frag`, `edge_fade.frag`):** Reference shader math for 3D medal tilt & edge fading.
- **`lib/catalog/exercise_catalog.dart`:** 488 structured exercise definitions with steps, equipment, difficulty, and `art` slug.
