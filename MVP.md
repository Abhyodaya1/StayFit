# Crew — MVP Feature Plan & Staged Build Roadmap

**Working Name:** Crew  
**Target User:** Gen Z gym beginners (18+), launching in India and expanding globally  
**Core Positioning:** A non-judgmental, offline-first **"gym buddy + beginner teacher"** wrapped in a tactile **Obsidian Aurora Glassmorphism** UI—turning showing up into a co-op game with 3–6 friends, pairing **Spotify & YouTube Music** gym jams, removing Day-1 equipment paralysis via **multi-photo equipment scans**, and celebrating progress in a dedicated **Trends / Wins** space.

---

## 1. Visual & Architectural Foundation (Stage 0)

- **Obsidian Aurora Glassmorphism:**
  - Deep Midnight Obsidian canvas (`#0A0D16` → `#111629`) with a 24px micro-dot topographic grid pattern and ambient aurora orbs (**Electric Mint-Teal `#2DD4BF`**, **Luminous Violet `#A78BFA`**, **Solar Coral `#FB7185`**).
  - Frosted glass cards (`backdrop-filter: blur(20px)`, `rgba(255,255,255,0.06–0.10)`), 1px fading luminous borders, and subtle 2–3% noise/grain texture.
  - **Zero-Red Progress Rule:** Completed sessions glow **Electric Mint-Teal (`#2DD4BF`)** and Crew Flames glow **Amber Peach (`#FDBA74`)**; missed days stay **blank frosted glass**—never red.
- **Offline-First Exercise Layer (`hasaneyldrm/exercises-dataset`):**
  - Bundled exercise catalog with **English (`en`) & Hindi (`hi`)** step-by-step instructions, body parts, target/secondary muscles, equipment tags, common mistakes, easier options, and `© Gym visual` attribution.
  - Active workout logging, rest timer (with screen-flash alert), My Places equipment profiles, and positive heatmaps run **100% offline**.

---

## 2. Staged MVP Rollout

### Stage 1: Friend Crews, Active Workout, Crew Jams & Crew-Only Trends
- **Invite-Only Friend Crews (3–6 Friends):** Pinned at the top of Home ahead of personal stats.
- **Weekly Crew Flame (3 Sessions/Week):** Counts weekly consistency rather than fragile daily streaks; survives if most of the crew hits the goal.
- **Small-Win Points (With Daily Cap):** Show up 10 min (`+10`) | Finish routine (`+20`) | Cheer a friend (`+5`) | Train with a friend (`+25`) | Planned rest day (`+10`). Extra training beyond the daily cap earns `0` extra points.
- **Rescue Missions & Comeback Rewards:** 1-tap cheers, Rescue Missions to save a friend's streak by training together, and celebratory Comeback Rewards.
- **Distraction-Free Active Workout Mode (GymMane-Inspired):** Zero social feed or notifications mid-session; 1 exercise at a time, 1-tap `-`/`+` reps & weight, 1-tap Swap, and waveform rest timer (`-15s`/`+15s` + screen flash).
- **Spotify & YouTube Music "Crew Jams":** In-app glass mini-player on Home and collapsed pill in Active Workout; 1-tap "Share Gym Jam with Crew" toggle.
- **Trends / Wins Tab (Crew-Only Launch):** Dedicated tab for auto-made Strava-style milestone cards, optional gym photos/clips (EXIF stripped), `🔥 👏 💪` reactions, and 1-tap Share PR Card.

### Stage 2: Multi-Snapshot Equipment Scan, Body Map & Adaptive Readiness
- **Multi-Snapshot Equipment Scan → Guided Routine:** Snap/upload multiple photos around the gym → confirm detected equipment chips → see "Equipment at Bay" + mapped exercises for today's Push/Pull/Legs/Chest day.
- **Interactive Anatomical Body Map + Time & Level:** Tap front/back muscle groups + `15 / 30 / 45 min` + Beginner/Intermediate → 3–4 vetted exercises with common mistakes, easier options, and bodyweight fallbacks.
- **My Places & Gear Unlocked ("Pokédex for the Gym"):** Offline gym/home kit profiles + collectible glass grid of unlocked machines.
- **Protect / Maintain / Progress & A/B/C Rotation:** 1-tap readiness pill adapts daily intensity; missed days push the next workout forward instead of skipping it.

### Stage 3: Progress Charts, 5-Stage Chess ELO, Gym Pool & Open Trends
- **Interactive Funky Progress Charts:** Positive-only consistency heatmap (zero red), exercise-wise PR curves (e.g., Deadlift `110 kg → 170 kg`), optional/hideable Body Weight & Volume trend, and Solo Mascot + Journal (Win/Note/Niggle).
- **5-Stage Chess-Style Ranked Leagues:** Weekly ELO starting at `800` across **🌱 Rookie (600–899)** → **🛡️ Challenger (900–1199)** → **🔥 Momentum (1200–1499)** → **⚡ Titan (1500–1799)** → **👑 Gym OG (1800+)** (3 levels per stage, league floor protection, 0 ELO loss on planned breaks).
- **Gym Pool Local Community & "Happy to Help":** Find people at the same gym/locality, level tags (`🌱 Newbie / 🔥 Locked In / 👑 Gym OG`), opt-in "Happy to help" with "Good Spotter" badge, Co-op Crew Bosses, and Open Trends (`Crew / My Gym / Everyone`) with face-blur & anti-comparison guardrails.
