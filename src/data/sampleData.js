export const CREW_MEMBERS = [
  {
    id: 'u-you',
    name: 'You (Arjun)',
    initials: 'AR',
    gradient: 'from-[#2DD4BF] to-[#0EA5E9]',
    sessionsThisWeek: 2,
    weeklyGoal: 3,
    status: 'On Track',
    levelTag: '🔥 Locked In',
    elo: 940,
    listeningTo: {
      platform: 'Spotify',
      track: 'Naatu Naatu (Gym Edit)',
      artist: 'MM Keeravani • 148 BPM'
    },
    needsRescue: false
  },
  {
    id: 'u-riya',
    name: 'Riya',
    initials: 'RY',
    gradient: 'from-[#A78BFA] to-[#EC4899]',
    sessionsThisWeek: 3,
    weeklyGoal: 3,
    status: 'Flame Lit',
    levelTag: '🔥 Locked In',
    elo: 1020,
    listeningTo: {
      platform: 'YouTube Music',
      track: 'Till I Collapse',
      artist: 'Eminem • Heavy Mix'
    },
    needsRescue: false
  },
  {
    id: 'u-kabir',
    name: 'Kabir',
    initials: 'KB',
    gradient: 'from-[#FDBA74] to-[#FB7185]',
    sessionsThisWeek: 1,
    weeklyGoal: 3,
    status: 'Needs Rescue',
    levelTag: '🌱 Newbie',
    elo: 810,
    listeningTo: null,
    needsRescue: true,
    rescueNote: '18h left to keep the Crew Flame alive!'
  },
  {
    id: 'u-zara',
    name: 'Zara',
    initials: 'ZR',
    gradient: 'from-[#38BDF8] to-[#818CF8]',
    sessionsThisWeek: 2,
    weeklyGoal: 3,
    status: 'Protect Mode',
    levelTag: '🌱 Newbie',
    elo: 855,
    listeningTo: {
      platform: 'Spotify',
      track: 'Blinding Lights',
      artist: 'The Weeknd • Cardio'
    },
    needsRescue: false
  },
  {
    id: 'u-dev',
    name: 'Dev',
    initials: 'DV',
    gradient: 'from-[#34D399] to-[#2DD4BF]',
    sessionsThisWeek: 3,
    weeklyGoal: 3,
    status: 'Flame Lit',
    levelTag: '👑 Gym OG',
    elo: 1560,
    listeningTo: {
      platform: 'Spotify',
      track: 'Can’t Hold Us',
      artist: 'Macklemore • PR Mix'
    },
    needsRescue: false
  }
];

export const CREW_JAMS_QUEUE = [
  {
    id: 'jam-1',
    platform: 'Spotify',
    track: 'Naatu Naatu (Bass Boosted)',
    artist: 'MM Keeravani',
    playlist: 'Desi Heavy Lifts',
    bpm: 148,
    durationSec: 214,
    sharedBy: 'You'
  },
  {
    id: 'jam-2',
    platform: 'YouTube Music',
    track: 'Till I Collapse',
    artist: 'Eminem, Nate Dogg',
    playlist: 'PR Mode 2026',
    bpm: 171,
    durationSec: 297,
    sharedBy: 'Riya'
  },
  {
    id: 'jam-3',
    platform: 'Spotify',
    track: 'Believer (Gym Remix)',
    artist: 'Imagine Dragons',
    playlist: 'Crew Warmup',
    bpm: 125,
    durationSec: 204,
    sharedBy: 'Dev'
  },
  {
    id: 'jam-4',
    platform: 'YouTube Music',
    track: 'Apna Time Aayega',
    artist: 'Ranveer Singh, Dub Sharma',
    playlist: 'Andheri Iron Beats',
    bpm: 138,
    durationSec: 172,
    sharedBy: 'Kabir'
  }
];

export const READINESS_MODES = {
  protect: {
    id: 'protect',
    label: 'Protect',
    badge: 'Low Battery',
    color: '#7DD3FC',
    subtitle: 'Calm 15-min flow • Crew Shield Active • 0 ELO penalty',
    durationMin: 15,
    setsMultiplier: 0.67,
    message: 'Showing up for 10 mins keeps your rhythm alive. No heavy grinders today.'
  },
  maintain: {
    id: 'maintain',
    label: 'Maintain',
    badge: 'Steady',
    color: '#2DD4BF',
    subtitle: '30-min A/B/C rotation • 1-tap machine swaps ready',
    durationMin: 30,
    setsMultiplier: 1,
    message: 'Smooth, consistent reps. Lock in your 3x/week Crew Flame.'
  },
  progress: {
    id: 'progress',
    label: 'Progress',
    badge: 'Ready to Push',
    color: '#A78BFA',
    subtitle: '45-min PR chase • +2.5 kg progression cues unlocked',
    durationMin: 45,
    setsMultiplier: 1,
    message: 'Green light! Aim for +1 rep or +2.5 kg on your main compound lift.'
  }
};

export const MY_PLACES = [
  {
    id: 'place-local-gym',
    name: 'IronPulse Local Gym (Andheri)',
    tag: 'Primary Gym',
    equipment: ['dumbbell', 'barbell', 'cable', 'leverage machine', 'body weight']
  },
  {
    id: 'place-hostel',
    name: 'Hostel Room Kit',
    tag: 'Home / Travel',
    equipment: ['dumbbell', 'body weight']
  },
  {
    id: 'place-park',
    name: 'Shivaji Park Outdoor',
    tag: 'Zero-Gear',
    equipment: ['body weight']
  }
];

export const SCAN_SNAPSHOT_PRESETS = [
  {
    id: 'snap-chest-bay',
    title: 'Snapshot 1: Chest & Cable Corner',
    gymZone: 'Free Weights + Cable Tower',
    detectedEquipment: [
      { tag: 'dumbbell', label: 'Dumbbells (2.5–30 kg)', confidence: '98%' },
      { tag: 'cable', label: 'Dual Cable Crossover', confidence: '96%' },
      { tag: 'leverage machine', label: 'Pec Deck Fly Machine', confidence: '93%' }
    ],
    recommendedSplit: 'Push (Chest & Shoulders)',
    tip: 'Bench & cables are free right now—great for a zero-wait 30-min Push session.'
  },
  {
    id: 'snap-pull-bay',
    title: 'Snapshot 2: Back & Pull Station',
    gymZone: 'Pulley & Deadlift Platform',
    detectedEquipment: [
      { tag: 'cable', label: 'Lat Pulldown Tower', confidence: '97%' },
      { tag: 'barbell', label: 'Olympic Barbell & Plates', confidence: '95%' },
      { tag: 'dumbbell', label: 'Dumbbell Row Rack', confidence: '94%' }
    ],
    recommendedSplit: 'Pull (Back & Biceps)',
    tip: 'Barbell + Lat Pulldown detected. Start with Lat Pulldown if deadlift platform is busy.'
  },
  {
    id: 'snap-leg-bay',
    title: 'Snapshot 3: Leg & Core Zone',
    gymZone: 'Lower Body Machine Row',
    detectedEquipment: [
      { tag: 'leverage machine', label: '45° Leg Press Sled', confidence: '96%' },
      { tag: 'dumbbell', label: 'Goblet Squat Dumbbells', confidence: '95%' },
      { tag: 'body weight', label: 'Floor Mat Area', confidence: '99%' }
    ],
    recommendedSplit: 'Legs & Core',
    tip: 'Leg Press + Goblet Squat pair cleanly for a beginner-friendly 3-move leg day.'
  }
];

export const WEEKLY_ROUTINE_TEMPLATES = {
  3: [
    { day: 'Mon', split: 'Push', title: 'Chest, Shoulders & Triceps', duration: '30 min', status: 'done' },
    { day: 'Tue', split: 'Rest', title: 'Planned Rest (+10 pts)', duration: 'Recovery', status: 'rest' },
    { day: 'Wed', split: 'Pull', title: 'Back & Biceps', duration: '30 min', status: 'done' },
    { day: 'Thu', split: 'Rest', title: 'Active Walk / Mobility', duration: '15 min', status: 'blank' },
    { day: 'Fri', split: 'Legs', title: 'Quads, Glutes & Core', duration: '35 min', status: 'today' },
    { day: 'Sat', split: 'Optional', title: 'Crew Rescue / Co-op Session', duration: '25 min', status: 'blank' },
    { day: 'Sun', split: 'Rest', title: 'Weekly Chess ELO Tally', duration: 'Reset', status: 'blank' }
  ],
  4: [
    { day: 'Mon', split: 'Push', title: 'Chest & Front Delts', duration: '35 min', status: 'done' },
    { day: 'Tue', split: 'Pull', title: 'Lats, Mid-Back & Biceps', duration: '35 min', status: 'done' },
    { day: 'Wed', split: 'Rest', title: 'Planned Rest (+10 pts)', duration: 'Recovery', status: 'rest' },
    { day: 'Thu', split: 'Legs', title: 'Squats & Leg Press', duration: '40 min', status: 'today' },
    { day: 'Fri', split: 'Full Body', title: 'Shoulders, Arms & Core', duration: '30 min', status: 'blank' },
    { day: 'Sat', split: 'Rest', title: 'Crew Walk / Stretch', duration: '20 min', status: 'blank' },
    { day: 'Sun', split: 'Rest', title: 'Weekly Chess ELO Tally', duration: 'Reset', status: 'blank' }
  ]
};

export const GEAR_POKEDEX = [
  { id: 'g-1', name: 'Dumbbell Rack', equipment: 'dumbbell', unlocked: true, mastery: 'Lv. 4', howTo: 'Keep wrists stacked; control the lowering phase for 2 seconds.' },
  { id: 'g-2', name: 'Dual Cable Tower', equipment: 'cable', unlocked: true, mastery: 'Lv. 3', howTo: 'Adjust pin height first; step out for constant tension.' },
  { id: 'g-3', name: 'Lat Pulldown', equipment: 'cable', unlocked: true, mastery: 'Lv. 3', howTo: 'Lock knees under pad and pull elbows toward pockets.' },
  { id: 'g-4', name: 'Pec Deck Fly', equipment: 'leverage machine', unlocked: true, mastery: 'Lv. 2', howTo: 'Align handles with mid-chest and keep shoulders down.' },
  { id: 'g-5', name: '45° Leg Press', equipment: 'leverage machine', unlocked: true, mastery: 'Lv. 2', howTo: 'Don’t lock knees at top; keep lower back glued to pad.' },
  { id: 'g-6', name: 'Olympic Barbell', equipment: 'barbell', unlocked: false, mastery: 'Locked', howTo: 'Scan or log 1 barbell session to unlock this badge.' },
  { id: 'g-7', name: 'Smith Machine', equipment: 'smith machine', unlocked: false, mastery: 'Locked', howTo: 'Twist bar hooks safely before racking.' },
  { id: 'g-8', name: 'Kettlebell Bay', equipment: 'kettlebell', unlocked: false, mastery: 'Locked', howTo: 'Hinge at hips—never round your lower back.' }
];

export const CHESS_STAGES = [
  {
    id: 'rookie',
    name: 'Rookie',
    icon: '🌱',
    range: '600 – 899',
    floor: 600,
    color: '#7DD3FC',
    levels: ['Rookie I (600+)', 'Rookie II (700+)', 'Rookie III (800+)'],
    perk: 'Beginner Shield: 0 ELO loss for first 4 weeks'
  },
  {
    id: 'challenger',
    name: 'Challenger',
    icon: '🛡️',
    range: '900 – 1199',
    floor: 900,
    color: '#2DD4BF',
    levels: ['Challenger I (900+)', 'Challenger II (1000+)', 'Challenger III (1100+)'],
    perk: 'Unlocks Rescue Mission 2x Crew Bonus'
  },
  {
    id: 'momentum',
    name: 'Momentum',
    icon: '🔥',
    range: '1200 – 1499',
    floor: 1200,
    color: '#FDBA74',
    levels: ['Momentum I (1200+)', 'Momentum II (1300+)', 'Momentum III (1400+)'],
    perk: 'Unlocks Co-op Crew Boss Captaincy'
  },
  {
    id: 'titan',
    name: 'Titan',
    icon: '⚡',
    range: '1500 – 1799',
    floor: 1500,
    color: '#A78BFA',
    levels: ['Titan I (1500+)', 'Titan II (1600+)', 'Titan III (1700+)'],
    perk: 'Unlocks Custom Glass Aura Borders'
  },
  {
    id: 'gym-og',
    name: 'Gym OG',
    icon: '👑',
    range: '1800+',
    floor: 1800,
    color: '#FB7185',
    levels: ['Gym OG I (1800+)', 'Gym OG II (2000+)', 'Gym OG III (2200+)'],
    perk: 'Good Spotter Mentor Halo & Local Legend'
  }
];

export const LEAGUE_STANDINGS = [
  { rank: 1, name: 'Dev', tag: '👑 Gym OG', elo: 1560, weeklyDelta: '+30', workouts: 4, isYou: false },
  { rank: 2, name: 'Ananya', tag: '🔥 Locked In', elo: 1140, weeklyDelta: '+40', workouts: 3, isYou: false },
  { rank: 3, name: 'Riya', tag: '🔥 Locked In', elo: 1020, weeklyDelta: '+30', workouts: 3, isYou: false },
  { rank: 4, name: 'You (Arjun)', tag: '🔥 Locked In', elo: 940, weeklyDelta: '+30', workouts: 2, isYou: true },
  { rank: 5, name: 'Zara', tag: '🌱 Newbie', elo: 855, weeklyDelta: '+10', workouts: 2, isYou: false },
  { rank: 6, name: 'Kabir', tag: '🌱 Newbie', elo: 810, weeklyDelta: '0', workouts: 1, isYou: false },
  { rank: 7, name: 'Rohan M.', tag: '🌱 Newbie', elo: 790, weeklyDelta: '+20', workouts: 2, isYou: false }
];

// 10 weeks x 7 days positive-only heatmap: 0 = blank frosted glass (NEVER red), 1 = rest/light, 2 = workout, 3 = PR/Crew session
export const HEATMAP_WEEKS = [
  [2, 0, 2, 1, 0, 2, 0],
  [2, 1, 0, 2, 0, 3, 0],
  [0, 2, 2, 1, 0, 2, 0],
  [3, 0, 2, 0, 2, 1, 0],
  [2, 1, 2, 0, 3, 0, 0],
  [2, 0, 1, 2, 0, 2, 0],
  [3, 0, 2, 1, 2, 0, 0],
  [2, 2, 0, 1, 2, 0, 0],
  [3, 1, 2, 0, 3, 0, 0],
  [2, 1, 2, 0, 0, 0, 0] // current week
];

export const PR_CURVES = {
  Deadlift: [
    { week: 'W1', value: 110 },
    { week: 'W2', value: 120 },
    { week: 'W3', value: 130 },
    { week: 'W4', value: 140 },
    { week: 'W5', value: 150 },
    { week: 'W6', value: 160 },
    { week: 'W7', value: 170 }
  ],
  'Bench Press': [
    { week: 'W1', value: 45 },
    { week: 'W2', value: 50 },
    { week: 'W3', value: 52.5 },
    { week: 'W4', value: 57.5 },
    { week: 'W5', value: 62.5 },
    { week: 'W6', value: 67.5 },
    { week: 'W7', value: 72.5 }
  ],
  'Lat Pulldown': [
    { week: 'W1', value: 40 },
    { week: 'W2', value: 42.5 },
    { week: 'W3', value: 47.5 },
    { week: 'W4', value: 50 },
    { week: 'W5', value: 55 },
    { week: 'W6', value: 60 },
    { week: 'W7', value: 65 }
  ],
  'Body Weight': [
    { week: 'W1', value: 68.4 },
    { week: 'W2', value: 68.7 },
    { week: 'W3', value: 69.0 },
    { week: 'W4', value: 69.2 },
    { week: 'W5', value: 69.6 },
    { week: 'W6', value: 69.9 },
    { week: 'W7', value: 70.1 }
  ]
};

export const INITIAL_TRENDS_POSTS = [
  {
    id: 'post-1',
    author: 'Riya',
    initials: 'RY',
    badge: '🔥 Locked In',
    audience: 'Crew',
    timeAgo: '24m ago',
    type: 'milestone',
    title: '4-Week Crew Flame Unlocked!',
    subtitle: '3/3 sessions this week • IronPulse Andheri',
    metric: '+30 Chess ELO',
    caption: 'Almost skipped today because of rain, but Zara cheered me on. 25 min Pull day done!',
    musicTag: 'YouTube Music • Till I Collapse',
    exifStripped: true,
    faceBlurred: true,
    reactions: { fire: 5, clap: 4, muscle: 3 },
    userReacted: []
  },
  {
    id: 'post-2',
    author: 'You (Arjun)',
    initials: 'AR',
    badge: '🔥 Locked In',
    audience: 'Everyone',
    timeAgo: '2h ago',
    type: 'pr',
    title: 'New PR: 170 kg Deadlift',
    subtitle: 'Conventional Barbell Deadlift • +10 kg over last month',
    metric: '170 kg × 3',
    caption: 'Started at 110 kg 7 weeks ago. Zero-ego progression actually works.',
    musicTag: 'Spotify • Naatu Naatu (Gym Edit)',
    exifStripped: true,
    faceBlurred: true,
    reactions: { fire: 12, clap: 9, muscle: 7 },
    userReacted: ['fire']
  },
  {
    id: 'post-3',
    author: 'Kabir',
    initials: 'KB',
    badge: '🌱 Newbie',
    audience: 'My Gym',
    timeAgo: 'Yesterday',
    type: 'first_win',
    title: 'First Time Using Cable Fly!',
    subtitle: 'Unlocked via Equipment Scan • 20 min Push',
    metric: 'First Win +10',
    caption: 'Used the camera scan on the cable tower so I didn’t look lost. Felt super smooth.',
    musicTag: null,
    exifStripped: true,
    faceBlurred: true,
    reactions: { fire: 8, clap: 11, muscle: 4 },
    userReacted: ['clap']
  }
];

export const GYM_POOL_MEMBERS = [
  {
    id: 'gp-1',
    name: 'Devansh K.',
    initials: 'DK',
    gym: 'IronPulse Andheri West',
    stage: '👑 Gym OG (1840 ELO)',
    levelTag: '👑 Gym OG',
    gender: 'Male',
    happyToHelp: true,
    goodSpotterCount: 14,
    specialties: ['Barbell Squat', 'Deadlift Form', 'Cable Setup']
  },
  {
    id: 'gp-2',
    name: 'Meera S.',
    initials: 'MS',
    gym: 'IronPulse Andheri West',
    stage: '⚡ Titan II (1620 ELO)',
    levelTag: '🔥 Locked In',
    gender: 'Female',
    happyToHelp: true,
    goodSpotterCount: 9,
    specialties: ['Dumbbell Press', 'Leg Press', 'Beginner Confidence']
  },
  {
    id: 'gp-3',
    name: 'Siddharth R.',
    initials: 'SR',
    gym: 'IronPulse Andheri West',
    stage: '🔥 Momentum I (1240 ELO)',
    levelTag: '🔥 Locked In',
    gender: 'Male',
    happyToHelp: true,
    goodSpotterCount: 5,
    specialties: ['Lat Pulldown', '3-Day Push/Pull/Legs']
  },
  {
    id: 'gp-4',
    name: 'Tanya V.',
    initials: 'TV',
    gym: 'IronPulse Andheri West',
    stage: '🌱 Rookie III (830 ELO)',
    levelTag: '🌱 Newbie',
    gender: 'Female',
    happyToHelp: false,
    goodSpotterCount: 0,
    specialties: ['Looking for 7 PM Push buddy']
  }
];

export const COOP_CREW_BOSS = {
  name: 'The Iron Monolith (Week 10 Boss)',
  targetKg: 12000,
  currentKg: 9450,
  reward: '+50 Crew Points & Aurora Glass Badge',
  timeLeft: '2d 6h left'
};
