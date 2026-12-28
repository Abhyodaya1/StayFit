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

---

## 7. Stitch UI Handoff: Screen-by-Screen Layout, Styling & Wireframes

> **For Stitch:** Use this section to understand the exact visual layout, spacing, glassmorphism styling, and component hierarchy of every screen currently built in `./app`. All new Crew features should match these exact tokens, card radii, and floating pill navigation.

### 7.1 Global Visual Rules & Shell Geometry
- **Viewport:** Mobile-first (`360px`–`440px` max width on desktop web, centered on `#041616` backdrop).
- **Canvas (`GlassCanvas`):** `135deg` linear gradient `#062121` → `#0B2320` → `#181810`, layered with two soft radial glows (`#E4DCAD` at 11% top-right, `#0B3B3B` at 22% mid-left) and a `24px × 24px` micro-dot grid (`rgba(238,238,238,0.08)`).
- **Card Surface (`GlassCard`):**
  - `resting`: `rgba(238, 238, 238, 0.06)` fill, `24px` border radius, `1px` directional border (`rgba(228,220,173,0.28)` top/left → `rgba(238,238,238,0.04)` bottom/right).
  - `elevated`: `rgba(238, 238, 238, 0.10)` fill, `24px` border radius, `1px` directional border.
  - `neutral`: `rgba(238, 238, 238, 0.04)` fill, `16px` border radius, `1px` `rgba(238,238,238,0.08)` border.
- **Buttons & Pills:**
  - Primary CTA (`GlassButton`): Full pill (`9999px`), `#E4DCAD` background, `#062121` `Space Grotesk` SemiBold `14px` text, `14px` vertical padding.
  - Secondary CTA: Full pill, `rgba(238,238,238,0.07)` background, `1px` `rgba(238,238,238,0.12)` border, `#EEEEEE` text.
  - Active `GlassPill`: `#E4DCAD` fill with `#062121` text; Idle `GlassPill`: `rgba(238,238,238,0.07)` fill with `#EEEEEE` text.
- **Floating Bottom Tab Bar (`(tabs)/_layout.tsx`):**
  - Positioned `bottom: 14px` (plus safe area), `left: 16px`, `right: 16px`, `height: 62px`, `borderRadius: 9999px`.
  - Fill: `rgba(13, 36, 36, 0.92)`, `1px` border `rgba(228,220,173,0.28)`.
  - 4 tabs: **Today** (`Home`), **Body Map** (`Dumbbell`), **Progress** (`BarChart2`), **Library** (`BookOpen`). Active icon/label = `#E4DCAD`, inactive = `#A8B0B0`.

---

### 7.2 Primary Tab Screens (Wireframes & Layout)

#### Screen 1: Today (`app/app/(tabs)/index.tsx`)
```text
+------------------------------------------+
| Today   [Feather: Standard]    (Pin)(Sl) |  <- Space Grotesk 24px + Pill + 40px Icon Circles
+------------------------------------------+
| [Elevated GlassCard]                     |
| NEXT UP · ROTATION A              [Body] |  <- 11px muted uppercase + 50x50 shortcut box
| Push · Chest & Triceps                   |  <- Space Grotesk 20px #EEEEEE
| 3 moves · Local Gym                      |  <- Inter 12px #A8B0B0
| [  ▶ Start Today's Session (Gold)      ] |  <- Primary #E4DCAD Pill CTA
| [  Pick Muscles on Body Map (Glass)    ] |  <- Secondary Glass Pill CTA
+------------------------------------------+
| [Resting GlassCard]                      |
| 🔥 This week                  2 / 3 days |  <- JetBrains Mono #E4DCAD
|   M     T     W     T     F     S     S  |
|  (✓)   (✓)   (3)   ( )   ( )   ( )   ( ) |  <- Done=#E4DCAD, Today=Gold Ring, Blank=Neutral
+------------------------------------------+
| [Routines: 4 plans]  [Calculators: 12]   |  <- 2-Column GlassCard Grid
| [Journal: Form cues] [Measures: Weight]  |
+------------------------------------------+
| [Resting GlassCard: Recent Sessions]     |
| Push · Chest & Triceps        1,450 kg   |  <- History rows with Mono Gold volume
+------------------------------------------+
|      [ Today | Body Map | Progress | Lib ]|  <- Floating Pill Bottom Nav
+------------------------------------------+
```

#### Screen 2: Body Map (`app/app/(tabs)/train.tsx`)
```text
+------------------------------------------+
| TRAIN · BODY MAP                         |
| Build your session       [📍 Local Gym]  |  <- Place pill opens /places
+------------------------------------------+
| [Resting GlassCard]                      |
| Target muscles          Chest & Triceps  |
| +--------------------------------------+ |
| |      (FRONT)           (BACK)        | |  <- Interactive SVG silhouettes (#062121 bg)
| |     [Chest*]          [Back]         | |     Selected muscles filled #E4DCAD
| |     [Core]            [Triceps*]     | |     Unselected = rgba(238,238,238,0.04)
| +--------------------------------------+ |
| [Chest*] [Back] [Legs] [Shoulders] ...   |  <- Wrap-row of toggleable GlassPills
| [15m] [30m*] [45m]                       |  <- Duration pills
+------------------------------------------+
| Suggested Moves (3)        5 gear active |
| [Dumbbell Bench Press · Dumbbell   > ]   |  <- Tapping opens /exercise/[id]
| [Incline Dumbbell Press · Dumbbell > ]   |
+------------------------------------------+
| [      Start Session (3 moves)         ] |  <- Primary #E4DCAD Pill CTA
+------------------------------------------+
```

#### Screen 3: Progress (`app/app/(tabs)/progress.tsx`)
```text
+------------------------------------------+
| ANALYTICS · POSITIVE-ONLY                |
| Progress               [🏃 Muscle Map]   |  <- Pill opens /timeline
+------------------------------------------+
| [Resting GlassCard: 12-Week Effort]      |
| 12-Week Effort            23 active days |
| [•][ ][•][•][ ][•][•][ ][•][•][•][•] x7  |  <- 12x7 pill grid (Gold=#E4DCAD, Rest=Neutral)
| Completed days glow gold. Rest = calm.   |
+------------------------------------------+
| [Resting GlassCard: Bench Est. 1RM]      |
| BENCH EST. 1RM CURVE         [🏆 Medals] |  <- Pill opens /awards
| 52 → 74 kg                               |  <- JetBrains Mono 24px
| ~~~~~~~~~~/~~~~~~~~~~~/~~~~~~~~~~~~~~*   |  <- Smooth SVG line + end dot (#E4DCAD)
+------------------------------------------+
| [TOTAL VOLUME: 32,400 kg] [BODY: 74.2kg] |  <- 2-Column Stat Cards
+------------------------------------------+
| [Workout History Card]                   |
| Push · Chest & Triceps        1,450 kg   |
+------------------------------------------+
```

#### Screen 4: Exercises Library (`app/app/(tabs)/library.tsx`)
```text
+------------------------------------------+
| 488 VETTED MOVES                         |
| Exercises Library     [Places] [Routines]|
+------------------------------------------+
| [🔍 Search exercise or equipment...    ] |  <- Frosted Search Input (16px radius)
| [All*] [Chest] [Back] [Quads] [Shoulders]|  <- Horizontal Muscle Filter Pills
+------------------------------------------+
| [Barbell Bench Press          ★      > ] |  <- Star toggles SQLite favorite
| [Dumbbell Bench Press         ★      > ] |     Row tap opens /exercise/[id]
| [Cable Chest Fly              ☆      > ] |
+------------------------------------------+
```

---

### 7.3 Full-Screen Modals & Sub-Screens

- **Live Workout Session (`app/app/session.tsx`):**
  - Top bar: `[• 12:04]` clock pill, `[Discard]` pill, `[Finish]` active gold pill.
  - Exercise card: `EXERCISE 1 OF 3 · CHEST`, `[Swap]` pill, `ExerciseArt` animated SVG (`150px` height on `#062121`), `[Plates / Side]` & `[Form Steps]` toggles.
  - Rest Timer card: `[-15s]`, `01:15 Rest` (Mono Gold 24px), `[+15s]`, 12 vertical progress ticks, `⚡ Screen Flash On for loud gyms`.
  - Sets card: `[L/R Unilateral]` toggle, set rows (`1`, `N/W/D/F/RP/CL` kind badge, `- 15 +` kg, `- 10 +` reps, circular `✓` / `L` check button), RPE/RIR row (`RPE 8 (RIR 2)`), `[+ Add Set]`, `← Prev | Next Exercise →`.
  - Finish Recap: Centered Elevated GlassCard showing `Sets`, `Volume`, `Duration`, and `[Done]`.
- **Exercise Detail (`app/app/exercise/[id].tsx`):** Back button, `PRIMARY · EQUIPMENT` eyebrow, `[Start]` gold pill, animated `ExerciseArt` (`180px`), `How to` numbered list, SQLite `History` rows (`Best kg × reps` + `Est. 1RM`).
- **Places (`app/app/places.tsx`):** Stacked cards (*Local Gym*, *Home Dumbbells*) with active gold checkmark circle and toggleable equipment `GlassPill`s.
- **Routines (`app/app/routines/index.tsx`):** Routine cards with muscle summary and `[▶ Start]` gold pill.
- **Muscle Timeline (`app/app/timeline.tsx`):** 4-way `[15d | 30d | 60d | 90d]` pill bar, `BodyMap` (`190px`), and `Volume by Muscle` breakdown rows.
- **Medals (`app/app/awards.tsx`):** 2-column grid of circular `#E4DCAD` unlocked / neutral locked medal cards.
- **Body Measurements (`app/app/measures.tsx`):** Horizontal metric pills (`Weight`, `Neck`, `Shoulders`, `Chest`, `Arm`, `Forearm`, `Waist`, `Abdomen`, `Hips`, `Thigh`, `Calf`, `Bodyfat`), L/R unilateral steppers for limbs, `[Log Measurement]` CTA, and history list.
- **Training Journal (`app/app/journal/index.tsx`):** `[NOTE | PLAN | DONE | PAIN]` filter pills, title/body inputs, `[Save Note]` CTA, and pinned-first note cards.
- **12 Calculators (`app/app/tools/index.tsx`):** Elevated live-result card (`1RM`, `Plate Loader`, `Warmup`, `RPE`, `DOTS`, `Wilks`, `BMI`, `BF%`, `FFMI`, `TDEE`, `Protein`, `Water`) + `-`/`+` input steppers + 2-column tool selector grid.
- **Settings (`app/app/settings.tsx`):** `Weight Unit (KG/LB)`, `Weekly Goal` stepper, `Light / Deload Mode`, `Rest Screen Flash`, `[Export JSON / CSV Backup]` gold CTA, and `[Reset Demo Data]` secondary CTA.

---

### 7.4 Tip: Attaching Live Screenshots to Stitch
To capture live screenshots of `./app` to paste alongside this doc in Stitch:
1. Run `cd app && npx expo start --web` and open the URL in Chrome.
2. Open Chrome DevTools (`F12`) → Toggle Device Toolbar (`Ctrl+Shift+M`) → Set viewport to `390 × 844`.
3. Capture each tab (`Today`, `Body Map`, `Progress`, `Library`) and modal (`Live Session`, `Tools`, `Settings`) and drop them into Stitch with this markdown file.

---

## 8. Live App Screenshots Gallery (`docs/screenshots/`)

Captured live from `http://localhost:8081/` at `390 × 844` mobile viewport:

| # | Screen | Navigation / Click Flow | Screenshot |
| :---: | :--- | :--- | :--- |
| 1 | **Today** | Initial launch tab (`/`) | ![01_today](screenshots/01_today.png) |
| 2 | **Live Session** | Tap **Start Today's Session** → **Plates / Side** (`/session`) | ![02_live_session](screenshots/02_live_session.png) |
| 3 | **My Places** | Today → MapPin icon (`/places`) | ![03_places](screenshots/03_places.png) |
| 4 | **Settings** | Today → Sliders icon (`/settings`) | ![04_settings](screenshots/04_settings.png) |
| 5 | **Routines & Plans** | Today → **Routines** card (`/routines`) | ![05_routines](screenshots/05_routines.png) |
| 6 | **12 Calculators** | Today → **Calculators** card (`/tools`) | ![06_calculators](screenshots/06_calculators.png) |
| 7 | **Training Journal** | Today → **Journal** card (`/journal`) | ![07_journal](screenshots/07_journal.png) |
| 8 | **Body Measurements** | Today → **Measures** card (`/measures`) | ![08_measures](screenshots/08_measures.png) |
| 9 | **Body Map** | Bottom Bar → **Body Map** tab (`/train`) | ![09_body_map](screenshots/09_body_map.png) |
| 10 | **Progress** | Bottom Bar → **Progress** tab (`/progress`) | ![10_progress](screenshots/10_progress.png) |
| 11 | **Muscle Timeline** | Progress → **Muscle Map** pill (`/timeline`) | ![11_muscle_timeline](screenshots/11_muscle_timeline.png) |
| 12 | **Medals** | Progress → **Medals** pill (`/awards`) | ![12_medals](screenshots/12_medals.png) |
| 13 | **Exercises Library** | Bottom Bar → **Library** tab (`/library`) | ![13_library](screenshots/13_library.png) |
| 14 | **Exercise Detail** | Library → Tap exercise (`/exercise/[id]`) | ![14_exercise_detail](screenshots/14_exercise_detail.png) |
