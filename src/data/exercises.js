// Structured after https://github.com/hasaneyldrm/exercises-dataset
// Includes English (en) & Hindi (hi) instructions, equipment tags, common mistakes,
// easier regressions, and © Gym visual media attribution.

export const EXERCISES = [
  {
    id: 'ex-001',
    name: 'Dumbbell Bench Press',
    category: 'Chest',
    split: 'Push',
    body_part: 'chest',
    equipment: 'dumbbell',
    target: 'pectorals',
    secondary_muscles: ['triceps', 'anterior deltoid'],
    difficulty: 'Beginner',
    default_sets: 3,
    default_reps: 10,
    default_weight: 15,
    rest_sec: 75,
    instructions: {
      en: [
        'Sit on a flat bench with dumbbells resting on your thighs, then kick them up as you lie back.',
        'Keep your feet planted and tuck your elbows at roughly a 45-degree angle—not flared out to 90.',
        'Press the dumbbells up until arms are nearly locked, then lower slowly for 2 seconds.'
      ],
      hi: [
        'फ्लैट बेंच पर बैठें, डम्बल जांघों पर रखें और पीछे लेटते हुए उन्हें ऊपर उठाएं।',
        'दोनों पैर जमीन पर टिकाएं और कोहनियों को लगभग 45 डिग्री के कोण पर रखें।',
        'डम्बल को ऊपर प्रेस करें और 2 सेकंड में धीरे-धीरे नीचे लाएं।'
      ]
    },
    mistakes: [
      'Flaring elbows straight out to 90° (puts stress on shoulders).',
      'Bouncing weights off the bottom without controlling the eccentric.'
    ],
    easier_option: 'Incline Push-Up (hands on bench) or Floor Dumbbell Press',
    attribution: '© Gym visual — gymvisual.com'
  },
  {
    id: 'ex-002',
    name: 'Cable Chest Fly (Standing)',
    category: 'Chest',
    split: 'Push',
    body_part: 'chest',
    equipment: 'cable',
    target: 'pectorals',
    secondary_muscles: ['anterior deltoid', 'core'],
    difficulty: 'Beginner',
    default_sets: 3,
    default_reps: 12,
    default_weight: 12.5,
    rest_sec: 60,
    instructions: {
      en: [
        'Set both cable pulleys to shoulder height and take one step forward into a staggered stance.',
        'Keep a soft bend in your elbows and bring your hands together in a wide hugging arc.',
        'Pause for 1 second at the center squeeze, then return slowly.'
      ],
      hi: [
        'दोनों केबल पुली को कंधे की ऊंचाई पर सेट करें और एक कदम आगे बढ़ें।',
        'कोहनियों को हल्का मोड़कर हाथों को सामने एक बड़े आर्क में मिलाएं।',
        'बीच में 1 सेकंड रुकें और धीरे-धीरे वापस जाएं।'
      ]
    },
    mistakes: [
      'Turning the fly into a press by bending elbows too deeply.',
      'Letting weights slam back behind your shoulders.'
    ],
    easier_option: 'Pec Deck Machine Fly (seated with back support)',
    attribution: '© Gym visual — gymvisual.com'
  },
  {
    id: 'ex-003',
    name: 'Pec Deck Machine Fly',
    category: 'Chest',
    split: 'Push',
    body_part: 'chest',
    equipment: 'leverage machine',
    target: 'pectorals',
    secondary_muscles: ['anterior deltoid'],
    difficulty: 'Beginner',
    default_sets: 3,
    default_reps: 12,
    default_weight: 30,
    rest_sec: 60,
    instructions: {
      en: [
        'Adjust seat height so handles align with mid-chest.',
        'Keep shoulder blades pinned to the pad and bring handles together smoothly.',
        'Control the return until you feel a gentle stretch across the chest.'
      ],
      hi: [
        'सीट की ऊंचाई सेट करें ताकि हैंडल छाती के बीच की सीध में हों।',
        'कंधों को पैड से चिपकाकर हैंडल को सामने मिलाएं।',
        'धीरे-धीरे वापस लाएं जब तक छाती में हल्का खिंचाव महसूस हो।'
      ]
    },
    mistakes: [
      'Shrugging shoulders up toward your ears during the squeeze.',
      'Setting the arms too far back, straining the front shoulder.'
    ],
    easier_option: 'Light Band Chest Fly',
    attribution: '© Gym visual — gymvisual.com'
  },
  {
    id: 'ex-004',
    name: 'Lat Pulldown (Wide Grip)',
    category: 'Back',
    split: 'Pull',
    body_part: 'back',
    equipment: 'cable',
    target: 'latissimus dorsi',
    secondary_muscles: ['biceps', 'rhomboids'],
    difficulty: 'Beginner',
    default_sets: 3,
    default_reps: 10,
    default_weight: 45,
    rest_sec: 75,
    instructions: {
      en: [
        'Lock your knees snugly under the thigh pad and grip the bar slightly wider than shoulders.',
        'Lean back slightly (~10°) and pull the bar toward your upper collarbone by driving elbows down.',
        'Reach full arm extension at the top without letting your shoulders round forward.'
      ],
      hi: [
        'थाई पैड के नीचे घुटनों को सेट करें और कंधों से थोड़ा चौड़ा बार पकड़ें।',
        'हल्का सा पीछे झुकें और कोहनियों को नीचे लाते हुए बार को कॉलरबोन तक खींचें।',
        'ऊपर जाते समय हाथों को पूरा सीधा करें।'
      ]
    },
    mistakes: [
      'Swinging your torso back like a rowing machine to move heavier weight.',
      'Pulling the bar behind the neck (unnecessary shoulder strain).'
    ],
    easier_option: 'Assisted Pull-Up Machine or Resistance Band Pulldown',
    attribution: '© Gym visual — gymvisual.com'
  },
  {
    id: 'ex-005',
    name: 'One-Arm Dumbbell Row',
    category: 'Back',
    split: 'Pull',
    body_part: 'back',
    equipment: 'dumbbell',
    target: 'lats & mid-back',
    secondary_muscles: ['biceps', 'rear deltoid'],
    difficulty: 'Beginner',
    default_sets: 3,
    default_reps: 10,
    default_weight: 17.5,
    rest_sec: 60,
    instructions: {
      en: [
        'Place one hand and knee on a flat bench with your back flat like a tabletop.',
        'Pull the dumbbell toward your hip pocket—not straight up to your chest.',
        'Lower with control until your shoulder blade stretches gently.'
      ],
      hi: [
        'एक हाथ और एक घुटना बेंच पर रखें और पीठ को बिल्कुल सीधा रखें।',
        'डम्बल को अपनी हिप पॉकेट की तरफ खींचें, न कि सीने की तरफ।',
        'नियंत्रण के साथ धीरे नीचे लाएं।'
      ]
    },
    mistakes: [
      'Twisting your torso open to heave the dumbbell up.',
      'Rounding the lower back.'
    ],
    easier_option: 'Seated Cable Row (Chest-Supported or Neutral Grip)',
    attribution: '© Gym visual — gymvisual.com'
  },
  {
    id: 'ex-006',
    name: 'Conventional Barbell Deadlift',
    category: 'Back',
    split: 'Pull',
    body_part: 'back',
    equipment: 'barbell',
    target: 'posterior chain',
    secondary_muscles: ['glutes', 'hamstrings', 'erector spinae'],
    difficulty: 'Intermediate',
    default_sets: 3,
    default_reps: 5,
    default_weight: 100,
    rest_sec: 120,
    instructions: {
      en: [
        'Stand with midfoot under the barbell, feet hip-width apart.',
        'Hinge hips back, grip bar just outside knees, brace your core, and pull slack out of the bar.',
        'Push the floor away with your legs and stand tall without hyperextending your lower back.'
      ],
      hi: [
        'पैरों को हिप-चौड़ाई पर रखें और बारबेल को पैर के बीचों-बीच लाएं।',
        'हिप्स को पीछे झुकाएं, घुटनों के बाहर से बार पकड़ें और कोर को टाइट करें।',
        'पैरों से जमीन को धक्का देते हुए सीधे खड़े हों।'
      ]
    },
    mistakes: [
      'Squatting too low or letting the bar drift away from your shins.',
      'Jerking the bar off the floor before bracing your core.'
    ],
    easier_option: 'Dumbbell Romanian Deadlift (RDL) or Kettlebell Deadlift',
    attribution: '© Gym visual — gymvisual.com'
  },
  {
    id: 'ex-007',
    name: 'Goblet Squat (Dumbbell)',
    category: 'Legs',
    split: 'Legs',
    body_part: 'legs',
    equipment: 'dumbbell',
    target: 'quadriceps',
    secondary_muscles: ['glutes', 'core'],
    difficulty: 'Beginner',
    default_sets: 3,
    default_reps: 12,
    default_weight: 16,
    rest_sec: 75,
    instructions: {
      en: [
        'Hold one dumbbell vertically against your upper chest with both palms.',
        'Set feet shoulder-width apart, toes slightly angled out.',
        'Sit down between your knees until thighs are parallel, then drive through mid-foot.'
      ],
      hi: [
        'एक डम्बल को दोनों हाथों से सीने के ऊपरी हिस्से के पास सीधा पकड़ें।',
        'पैरों को कंधों की चौड़ाई पर रखें और पंजों को हल्का बाहर मोड़ें।',
        'घुटनों के बीच नीचे बैठें और फिर एड़ी-पंजे से ऊपर उठें।'
      ]
    },
    mistakes: [
      'Heels lifting off the floor at the bottom.',
      'Knees caving inward as you stand up.'
    ],
    easier_option: 'Box Squat (touching a bench behind you) or Bodyweight Squat',
    attribution: '© Gym visual — gymvisual.com'
  },
  {
    id: 'ex-008',
    name: '45° Leg Press Machine',
    category: 'Legs',
    split: 'Legs',
    body_part: 'legs',
    equipment: 'leverage machine',
    target: 'quadriceps',
    secondary_muscles: ['glutes', 'hamstrings'],
    difficulty: 'Beginner',
    default_sets: 3,
    default_reps: 12,
    default_weight: 80,
    rest_sec: 90,
    instructions: {
      en: [
        'Place feet shoulder-width apart in the middle of the sled.',
        'Unlock the safety handles and lower the sled until knees reach ~90 degrees.',
        'Press back up without locking your knees completely straight.'
      ],
      hi: [
        'पैरों को स्लेड के बीच में कंधों की चौड़ाई पर रखें।',
        'सेफ्टी लॉक हटाएं और घुटनों के 90 डिग्री मुड़ने तक नीचे लाएं।',
        'घुटनों को पूरा लॉक किए बिना वापस ऊपर प्रेस करें।'
      ]
    },
    mistakes: [
      'Letting your lower back curl off the pad at the bottom.',
      'Snapping knees into full lockout at the top.'
    ],
    easier_option: 'Bodyweight Split Squat holding a rack for balance',
    attribution: '© Gym visual — gymvisual.com'
  },
  {
    id: 'ex-009',
    name: 'Dumbbell Lateral Raise',
    category: 'Shoulders',
    split: 'Push',
    body_part: 'shoulders',
    equipment: 'dumbbell',
    target: 'lateral deltoid',
    secondary_muscles: ['traps'],
    difficulty: 'Beginner',
    default_sets: 3,
    default_reps: 15,
    default_weight: 7.5,
    rest_sec: 45,
    instructions: {
      en: [
        'Stand tall with light dumbbells at your sides and a slight bend in elbows.',
        'Raise arms out to the sides until parallel with the floor—lead with elbows, not wrists.',
        'Lower slowly for 2 seconds without swinging.'
      ],
      hi: [
        'सीधे खड़े हों, हाथों में हल्के डम्बल लें और कोहनियां हल्की मोड़ें।',
        'कोहनियों को ऊपर उठाते हुए हाथों को कंधे की ऊंचाई तक ले जाएं।',
        'बिना झटका दिए 2 सेकंड में धीरे नीचे लाएं।'
      ]
    },
    mistakes: [
      'Using heavy weights and swinging your hips.',
      'Raising hands higher than your shoulders.'
    ],
    easier_option: 'Seated Dumbbell Lateral Raise (removes momentum)',
    attribution: '© Gym visual — gymvisual.com'
  },
  {
    id: 'ex-010',
    name: 'Cable Tricep Rope Pushdown',
    category: 'Arms',
    split: 'Push',
    body_part: 'arms',
    equipment: 'cable',
    target: 'triceps',
    secondary_muscles: ['forearms'],
    difficulty: 'Beginner',
    default_sets: 3,
    default_reps: 12,
    default_weight: 17.5,
    rest_sec: 45,
    instructions: {
      en: [
        'Attach rope to high pulley, pin elbows tight to your ribcage.',
        'Push the rope down and spread the ends apart at the bottom.',
        'Keep upper arms completely still as you return to 90 degrees.'
      ],
      hi: [
        'रोप को ऊपरी पुली पर लगाएं और कोहनियों को शरीर से सटाकर रखें।',
        'रोप को नीचे खींचें और नीचे ले जाकर दोनों सिरों को थोड़ा बाहर खोलें।',
        'ऊपरी बांह को स्थिर रखते हुए वापस ऊपर लाएं।'
      ]
    },
    mistakes: [
      'Letting elbows drift forward and backward during the rep.',
      'Leaning torso over the rope to push more weight.'
    ],
    easier_option: 'Bench Dip (knees bent) or Band Pushdown',
    attribution: '© Gym visual — gymvisual.com'
  },
  {
    id: 'ex-011',
    name: 'Incline Dumbbell Curl',
    category: 'Arms',
    split: 'Pull',
    body_part: 'arms',
    equipment: 'dumbbell',
    target: 'biceps',
    secondary_muscles: ['brachialis'],
    difficulty: 'Beginner',
    default_sets: 3,
    default_reps: 12,
    default_weight: 10,
    rest_sec: 45,
    instructions: {
      en: [
        'Set bench to 45° and let your arms hang straight down.',
        'Curl dumbbells up while keeping elbows pointed at the floor.',
        'Squeeze at the top and lower all the way down for a full stretch.'
      ],
      hi: [
        'बेंच को 45° पर सेट करें और हाथों को सीधा नीचे लटकने दें।',
        'कोहनियों को नीचे की तरफ रखते हुए डम्बल को ऊपर कर्ल करें।',
        'पूरा खिंचाव पाने के लिए धीरे-धीरे नीचे लाएं।'
      ]
    },
    mistakes: [
      'Swinging elbows forward to finish the curl.',
      'Cutting the bottom range of motion short.'
    ],
    easier_option: 'Standing Alternating Dumbbell Curl',
    attribution: '© Gym visual — gymvisual.com'
  },
  {
    id: 'ex-012',
    name: 'Dead Bug Core Hold',
    category: 'Core',
    split: 'Full Body',
    body_part: 'core',
    equipment: 'body weight',
    target: 'transverse abdominis',
    secondary_muscles: ['hip flexors'],
    difficulty: 'Beginner',
    default_sets: 3,
    default_reps: 10,
    default_weight: 0,
    rest_sec: 45,
    instructions: {
      en: [
        'Lie on your back, press your lower back flat into the floor, knees at 90°.',
        'Slowly extend opposite arm and leg without letting your lower back arch.',
        'Exhale as you return to center and switch sides.'
      ],
      hi: [
        'पीठ के बल लेटें, कमर के निचले हिस्से को फर्श से चिपकाएं और घुटने 90° मोड़ें।',
        'विपरीत हाथ और पैर को धीरे-धीरे सीधा करें बिना कमर को ऊपर उठाए।',
        'सांस छोड़ते हुए वापस आएं और दूसरी तरफ दोहराएं।'
      ]
    },
    mistakes: [
      'Letting a gap form under your lower back.',
      'Rushing the movement instead of breathing steadily.'
    ],
    easier_option: 'Bent-Knee Heel Taps',
    attribution: '© Gym visual — gymvisual.com'
  },
  {
    id: 'ex-013',
    name: 'Incline Push-Up (Bodyweight Fallback)',
    category: 'Chest',
    split: 'Push',
    body_part: 'chest',
    equipment: 'body weight',
    target: 'pectorals',
    secondary_muscles: ['triceps', 'core'],
    difficulty: 'Beginner',
    default_sets: 3,
    default_reps: 12,
    default_weight: 0,
    rest_sec: 60,
    instructions: {
      en: [
        'Place hands slightly wider than shoulder-width on a sturdy bench or wall.',
        'Keep your body in a straight plank line from head to heels.',
        'Lower chest toward the bench edge, then press back up smoothly.'
      ],
      hi: [
        'मजबूत बेंच या दीवार पर कंधों से थोड़ा चौड़ा हाथ रखें।',
        'सिर से एड़ी तक शरीर को एक सीधी लाइन में रखें।',
        'छाती को बेंच के किनारे तक लाएं और फिर ऊपर पुश करें।'
      ]
    },
    mistakes: [
      'Sagging hips toward the floor.',
      'Looking straight down or craning your neck.'
    ],
    easier_option: 'Wall Push-Up',
    attribution: '© Gym visual — gymvisual.com'
  }
];

export const BODY_PART_OPTIONS = [
  { id: 'chest', label: 'Chest', side: 'front' },
  { id: 'shoulders', label: 'Shoulders', side: 'front' },
  { id: 'arms', label: 'Arms', side: 'front' },
  { id: 'core', label: 'Core', side: 'front' },
  { id: 'legs', label: 'Legs', side: 'front' },
  { id: 'back', label: 'Back', side: 'back' }
];
