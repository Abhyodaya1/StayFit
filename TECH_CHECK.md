# Crew — Technical Check & Architecture (`TECH_CHECK.md`)

## 1. Prototype & Production Stack Alignment
- **Investor Prototype (Current Build):** React 18 + Vite + Tailwind CSS + Lucide Icons, mobile-first (`430px` glass viewport + optional desktop investor showcase frame), 100% client-side with `localStorage` offline persistence and rich sample data.
- **Production Mobile Target:** Flutter (Dart) + `drift` (SQLite) for 60fps Android-first performance across budget Indian devices, with `BackdropFilter` capped at 3–4 active layers per viewport.

## 2. Dataset & Licensing Check
- **Exercise Catalog (`hasaneyldrm/exercises-dataset`):** MIT-licensed JSON structure (`id`, `name`, `category`, `body_part`, `equipment`, `target`, `secondary_muscles`, `instructions.en`, `instructions.hi`, `image`, `gif_url`). Media carries `© Gym visual` attribution.
- **UX Inspiration (`InlitX/GymMane`, GPL-3.0):** Used strictly as UX/ergonomic reference (1-tap set logging, waveform rest timer, offline My Places); all Crew code is written cleanly from scratch.

## 3. Integrations Check
- **Spotify:** Spotify App Remote SDK + Web API OAuth PKCE for full playback control & track/playlist URI sharing.
- **YouTube Music:** OS MediaSession / Notification Listener bridge for Play/Pause/Skip + `music.youtube.com` deep-link sharing to Crew.
- **Equipment Scan:** Vision LLM / YOLO equipment tagger returning canonical `exercises-dataset` equipment tags → deterministic local SQLite filter (never unvetted LLM routines).
- **Safety & Privacy (India DPDP Rules 2025):** 18+ age gate, on-device EXIF stripping, on-device ML Kit bystander face blur, and no live GPS exposure.
