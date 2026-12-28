# Crew Base App — Complete Architecture, Design, Screens & Workflow (`docs/APP_ARCHITECTURE_AND_WORKFLOW.md`)

> **Purpose:** Machine- and human-readable reference of everything implemented in `./app` (Expo + TypeScript + Expo Router + `expo-sqlite`) so any Gemini / AI session can immediately understand the design system, database schema, screens, and end-to-end user workflows.

---

## 1. High-Level System Architecture

```mermaid
flowchart TD
    UI["Expo Router Screens (app/app/**)"] --> Store["Zustand Store (app/src/store/useAppStore.ts)"]
    UI --> Repos["Typed SQLite Repositories (app/src/db/repos/*)"]
    Store --> Repos
    Repos --> DB["SQLite Engine (app/src/db/database.ts -> crew_gymmane.db)"]
    Seed["First-Launch Seed (app/src/db/seed.ts)"] --> DB
    Assets["Local Assets (exercises.json, exerciseArt.json, rest_over.wav)"] --> Seed
    Assets --> Art["ExerciseArt Component (app/src/components/ExerciseArt.tsx)"]
    Theme["Smoked Glassmorphism Theme (app/src/theme/*)"] --> UI
    Glass["Glass* Primitives (app/src/components/glass/*)"] --> UI
```

---

## 2. Design System — Smoked Glassmorphism (`app/src/theme/*`)

### 2.1 Color Palette (`app/src/theme/colors.ts`)
- **Deep Abyssal Teal (`#062121`):** Primary canvas start + dark text on gold CTAs.
- **Smoked Charcoal-Olive (`#181810`):** Primary canvas end (`135deg` diagonal gradient).
- **Warm Champagne Gold (`#E4DCAD`):** Primary CTAs, active tabs, active pills, completed streak days, highlighted muscles, `RestGlow` flash, and PR curves.
- **Crisp Soft White (`#EEEEEE`):** Primary text, lift numbers, icons.
- **Supporting Tokens:**
  - `mutedText`: `#A8B0B0`
  - `deepTealContainer`: `#0B3B3B`
  - `glassResting`: `rgba(238, 238, 238, 0.06)`
  - `glassElevated`: `rgba(238, 238, 238, 0.10)`
  - `glassBlankNeutral`: `rgba(238, 238, 238, 0.04)` (Zero-Red Rule: missed/unlogged days stay calm neutral)
  - `glassBorderTopLeft`: `rgba(228, 220, 173, 0.28)` fading to `glassBorderBottomRight`: `rgba(238, 238, 238, 0.04)`

### 2.2 Typography (`app/src/theme/typography.ts`)
- **Display & Headings:** `Space Grotesk` (`SpaceGrotesk_600SemiBold`, `SpaceGrotesk_700Bold`)
- **Body & Labels:** `Inter` (`Inter_400Regular`, `Inter_500Medium`, `Inter_600SemiBold`)
- **Numeric / Timers / Weights / Dates:** `JetBrains Mono` (`JetBrainsMono_500Medium`, `JetBrainsMono_600SemiBold`, `JetBrainsMono_700Bold`) with `fontVariant: ['tabular-nums']`

### 2.3 Responsive & Glass Primitives
- `useResponsive()` (`app/src/theme/responsive.ts`): Adapts `pagePadding`, `cardPadding`, `cardGap`, and `isCompact` / `isWide` dynamically across `360px`, `390px`, and `430px+` viewports.
- `GlassCanvas`: 135deg gradient + ambient `#E4DCAD` (11%) & `#0B3B3B` (22%) radial glows + `24px` micro-dot SVG grid.
- `GlassCard`: `resting`, `elevated`, and `neutral` frosted containers.
- `GlassPill`: Active (`#E4DCAD`) and idle frosted pill chips with haptic selection feedback.
- `GlassButton`: Primary (`#E4DCAD` bg / `#062121` text) and secondary frosted pill buttons.

---

## 3. Offline-First SQLite Schema (`app/src/db/database.ts`)

```mermaid
erDiagram
    EXERCISES {
        TEXT id PK
        TEXT name
        TEXT primary_muscle
        TEXT secondary_json
        TEXT equipment
        TEXT difficulty
        TEXT art
        TEXT steps_json
        INTEGER is_favorite
        INTEGER is_custom
    }
    PLACES {
        TEXT id PK
        TEXT name
        TEXT subtitle
        TEXT equipment_json
        REAL bar_weight
        TEXT plates_json
        INTEGER is_active
    }
    ROUTINES {
        TEXT id PK
        TEXT name
        TEXT muscles_json
        TEXT exercise_ids_json
        INTEGER day_of_week
        INTEGER is_rotation
    }
    WORKOUT_SESSIONS {
        TEXT id PK
        TEXT title
        TEXT date_iso
        INTEGER duration_sec
        REAL total_volume_kg
        INTEGER sets_completed
        INTEGER is_light
        TEXT routine_id
    }
    WORKOUT_SETS {
        TEXT id PK
        TEXT session_id FK
        TEXT exercise_id
        TEXT exercise_name
        TEXT primary_muscle
        INTEGER set_num
        TEXT kind
        REAL weight_kg
        INTEGER reps
        INTEGER left_reps
        INTEGER right_reps
        REAL rpe
        REAL one_rm
    }
    BODY_MEASURES {
        TEXT id PK
        TEXT date_iso
        TEXT measure_key
        REAL value
        REAL left_value
        REAL right_value
        TEXT note
    }
    JOURNAL_NOTES {
        TEXT id PK
        TEXT date_iso
        TEXT kind
        TEXT title
        TEXT body
        TEXT exercise_id
        INTEGER pinned
    }
    SETTINGS {
        TEXT key PK
        TEXT value
    }

    WORKOUT_SESSIONS ||--o{ WORKOUT_SETS : contains
```

### Seed Data (`app/src/db/seed.ts`)
Runs automatically on first launch (and on **Reset Demo Data** in Settings):
- **488 exercises** + **464 vector animations** (`app/src/data/exercises.json`, `exerciseArt.json`).
- **2 Places:** *Local Gym* (active) and *Home Dumbbells*.
- **4 Routines:** Push, Pull, Legs, and Upper A.
- **8 Weeks of Workout History:** 23 progressive sessions (leaving 1 slot open in current week so Today shows `2 / 3 days`).
- **Body Measurements & Journal Notes:** 8-week weight trend (`75.6 → 74.2 kg`), sided arm measurement, and sample form notes.

---

## 4. Screen Navigation & User Workflow Graph

```mermaid
flowchart LR
    Launch["App Launch (_layout.tsx)"] --> Seed["ensureSeeded() + initApp()"]
    Seed --> Tabs["Floating Pill Tabs ((tabs)/_layout.tsx)"]

    Tabs --> Today["Today (index.tsx)"]
    Tabs --> BodyMap["Body Map (train.tsx)"]
    Tabs --> Progress["Progress (progress.tsx)"]
    Tabs --> Library["Library (library.tsx)"]

    Today -->|Start Today| Session["Live Session (/session.tsx)"]
    Today -->|Light Mode| Today
    Today --> Places["My Places (/places.tsx)"]
    Today --> Settings["Settings (/settings.tsx)"]
    Today --> Routines["Routines (/routines/index.tsx)"]
    Today --> Tools["12 Calculators (/tools/index.tsx)"]
    Today --> Journal["Journal (/journal/index.tsx)"]
    Today --> Measures["Measures (/measures.tsx)"]

    BodyMap -->|Tap Muscles + Start| Session
    BodyMap -->|Tap Move| ExDetail["Exercise Detail (/exercise/[id].tsx)"]
    BodyMap --> Places

    Library -->|Tap Exercise| ExDetail
    Library --> Places
    Library --> Routines
    ExDetail -->|Start| Session

    Progress --> Timeline["Muscle Timeline (/timeline.tsx)"]
    Progress --> Awards["Medals (/awards.tsx)"]
    Progress --> Measures

    Session -->|Finish| Recap["Session Recap Card"]
    Recap -->|Done| Today
```

---

## 5. Implemented Screens & Functionality Matrix

| Route | File | Implemented Features |
| :--- | :--- | :--- |
| **Root Layout** | `app/app/_layout.tsx` | Loads `Space Grotesk`, `Inter`, `JetBrains Mono`; initializes SQLite & Zustand (`initApp`). |
| **Tab Bar** | `app/app/(tabs)/_layout.tsx` | Floating Smoked Glass pill tab bar (`Today`, `Body Map`, `Progress`, `Library`). |
| **Today** | `app/app/(tabs)/index.tsx` | Next routine card, `Start Today's Session`, Light/Deload mode toggle, `This week` zero-red streak dots, shortcuts to Routines/Tools/Journal/Measures/Places/Settings, Recent Sessions list. |
| **Body Map** | `app/app/(tabs)/train.tsx` | Interactive Front/Back SVG `BodyMap`, duration filter (`15m`/`30m`/`45m`), active Place equipment filter, suggested moves from `exerciseRepo`, Start Session CTA. |
| **Progress** | `app/app/(tabs)/progress.tsx` | 84-day (12-week) zero-red heatmap, Bench Est. 1RM SVG curve, total volume, body weight shortcut, Workout History list. |
| **Library** | `app/app/(tabs)/library.tsx` | Searchable 488-exercise catalog via `exerciseRepo.search()`, muscle filter pills, favorite star toggle. |
| **Live Session** | `app/app/session.tsx` | `useKeepAwake`, live clock, animated `ExerciseArt`, `Swap` exercise, `Plates / Side` calculator, `Form Steps` accordion, Set Kinds (`N/W/D/F/RP/CL`), RPE/RIR adjustment, L/R unilateral toggle with `L` half-done state, `-`/`+` weight & reps steppers, Rest timer (`-15s`/`+15s`, tick bars, `RestGlow` flash + haptic), Finish Recap. |
| **Exercise Detail** | `app/app/exercise/[id].tsx` | Animated `ExerciseArt`, `Start` CTA, difficulty & favorite toggle, numbered `How to` steps, SQLite per-exercise history (`workoutRepo.getExerciseHistory`). |
| **Places** | `app/app/places.tsx` | Switch active Place (*Local Gym* / *Home Dumbbells*), toggle equipment chips persisted to SQLite. |
| **Routines** | `app/app/routines/index.tsx` | Lists PPL & Upper/Lower routines from `routineRepo`, 1-tap `Start` into Live Session. |
| **Muscle Timeline** | `app/app/timeline.tsx` | `15d` / `30d` / `60d` / `90d` volume breakdown from `progressRepo.getMuscleVolume()`, highlighted `BodyMap`. |
| **Awards / Medals** | `app/app/awards.tsx` | Milestone medal grid (*First Step*, *4-Week Consistency*, *50 Sets Club*, *100 Sessions*). |
| **Body Measures** | `app/app/measures.tsx` | 12 measurement keys (`weight`, `neck`, `shoulders`, `chest`, `arm`, `forearm`, `waist`, `abdomen`, `hips`, `thigh`, `calf`, `bodyfat`) with L/R sided support & history. |
| **Journal** | `app/app/journal/index.tsx` | Offline notes by `NoteKind` (`note`, `plan`, `done`, `pain`), pin toggle, SQLite persistence. |
| **12 Calculators** | `app/app/tools/index.tsx` | Live calculators for `1RM`, `Plate Loader`, `Warmup Ramp`, `RPE/RIR`, `DOTS`, `Wilks`, `BMI`, `Body Fat %`, `FFMI`, `TDEE Calories`, `Daily Protein`, `Hydration`. |
| **Settings** | `app/app/settings.tsx` | `kg/lb` unit toggle, weekly goal stepper, Light/Deload toggle, Rest Screen Flash toggle, JSON/CSV backup preview & share, **Reset Demo Data**. |

---

## 6. Live Workout Session Data Flow

```mermaid
sequenceDiagram
    participant User
    participant Screen as Live Session (session.tsx)
    participant Store as Zustand (useAppStore)
    participant Glow as RestGlow + Haptics
    participant DB as SQLite (workoutRepo)

    User->>Screen: Tap "Start Today's Session"
    Store->>Screen: Populate liveSession (exercises, sets, default kg/reps)
    User->>Screen: Adjust Weight/Reps, SetKind, RPE, or L/R
    Store->>Screen: Update liveSession state immediately
    User->>Screen: Tap Check (Done)
    Screen->>Glow: Trigger impact haptic & start 75s rest timer
    Glow-->>Screen: At 00:00, pulse #E4DCAD RestGlow + success haptic
    User->>Screen: Tap "Finish"
    Screen->>Store: finishLiveSession(elapsedSec)
    Store->>DB: Transaction: INSERT workout_sessions + workout_sets (with 1RM)
    DB-->>Store: refreshData() updates recentSessions & weeklyDoneCount
    Store-->>Screen: Display Session Recap card
```
