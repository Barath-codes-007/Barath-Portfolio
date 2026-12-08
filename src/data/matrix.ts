import type { ProjectMaturity } from './flagships';

export type MatrixCategory = 'all' | 'ai' | 'systems' | 'interactive';

export interface MatrixFilterOption {
  id: MatrixCategory;
  label: string;
}

export interface MatrixProject {
  id: string;
  sysCode: string;
  category: Exclude<MatrixCategory, 'all'>;
  categoryBadge: string;
  status: ProjectMaturity;
  title: string;
  description: string;
  tags: string[];
  githubUrl: string;
  demoUrl?: string;
}

export const MATRIX_FILTERS: MatrixFilterOption[] = [
  { id: 'all', label: 'All Systems' },
  { id: 'ai', label: 'AI & Vision' },
  { id: 'systems', label: 'Systems & Tools' },
  { id: 'interactive', label: 'Interactive & WebGL' },
];

export const MATRIX_PROJECTS: MatrixProject[] = [
  {
    id: 'sys-01',
    sysCode: '#SYS-01',
    category: 'systems',
    categoryBadge: 'Math Workbench',
    status: 'Completed',
    title: 'CALYX — Deterministic Math IDE',
    description:
      'Zero-backend 5-workspace TypeScript mathematical workstation featuring a topological multi-line dependency solver, DFS cycle detection, Plotly graphing, and IndexedDB persistence.',
    tags: ['TypeScript', 'React 18', 'mathjs', 'Plotly'],
    githubUrl: 'https://github.com/Barath-codes-007/calyx',
    demoUrl: 'https://barath-codes-007.github.io/calyx/',
  },
  {
    id: 'sys-02',
    sysCode: '#SYS-02',
    category: 'systems',
    categoryBadge: 'Hardware & GATT',
    status: 'Completed',
    title: 'NOVA — Multi-Transport PC Bridge',
    description:
      'Phone-to-PC programmable macro deck, relative trackpad, and presentation controller with automatic failover across LAN WebSockets, WinRT Bluetooth GATT, and Render demo relay mode (133 host tests).',
    tags: ['FastAPI', 'WebSockets', 'WinRT GATT', 'Render Relay'],
    githubUrl: 'https://github.com/Barath-codes-007/NOVA',
  },
  {
    id: 'sys-03',
    sysCode: '#SYS-03',
    category: 'ai',
    categoryBadge: 'AI & Voice',
    status: 'Completed',
    title: 'VoxBoard AI — Smartboard Studio',
    description:
      'Multi-page interactive whiteboard and lecture studio combining live Web Speech dictation, IndexedDB audio crash recovery, safe math equation parsing, and audio-synced graph replay.',
    tags: ['React 18', 'FastAPI', 'Web Speech', 'IndexedDB'],
    githubUrl: 'https://github.com/Barath-codes-007/VoxBoard-AI-Premium',
    demoUrl: 'https://voxboard-ai-premium-frontend.onrender.com',
  },
  {
    id: 'sys-04',
    sysCode: '#SYS-04',
    category: 'systems',
    categoryBadge: 'Android / GPS',
    status: 'Completed',
    title: 'GeoAlarm — Offline GPS Geofencing',
    description:
      'Privacy-first Android proximity alarm built with Jetpack Compose, Room, and MapLibre OSM. Uses battery-adaptive GPS polling and a noise-tolerant arrival state machine.',
    tags: ['Kotlin', 'Compose', 'MapLibre', 'Room'],
    githubUrl: 'https://github.com/Barath-codes-007/GeoAlarm',
    demoUrl: 'https://barath-codes-007.github.io/GeoAlarm/',
  },
  {
    id: 'sys-05',
    sysCode: '#SYS-05',
    category: 'interactive',
    categoryBadge: '3D WebGL',
    status: 'Completed',
    title: 'RubiksCube-Pro — 2×2–5×5 Solver',
    description:
      'Interactive 3D WebGL Rubik’s Cube built with Three.js layer animations, keyboard notation (R/L/U/D/F/B), move-reversal auto-solver, TPS telemetry, and Web Audio SFX.',
    tags: ['Three.js', 'WebGL', 'Web Audio', 'JavaScript'],
    githubUrl: 'https://github.com/Barath-codes-007/RubiksCube-Pro',
    demoUrl: 'https://barath-codes-007.github.io/RubiksCube-Pro/',
  },
  {
    id: 'sys-06',
    sysCode: '#SYS-06',
    category: 'systems',
    categoryBadge: 'Numerical Engine',
    status: 'Completed',
    title: 'Pi-Generator — Chudnovsky π Engine',
    description:
      'High-precision π digit generator powered by the Chudnovsky series and gmpy2 arbitrary-precision arithmetic, supporting thousands of digits with TXT/PDF export and clipboard actions.',
    tags: ['Python', 'Flask', 'gmpy2', 'Chudnovsky'],
    githubUrl: 'https://github.com/Barath-codes-007/Pi-Generator',
    demoUrl: 'https://barath-codes-007.github.io/Pi-Generator/',
  },
  {
    id: 'sys-07',
    sysCode: '#SYS-07',
    category: 'interactive',
    categoryBadge: 'Studio Web',
    status: 'Completed',
    title: 'Guru Color Lab — Bilingual Studio Site',
    description:
      'Bilingual (English / Tamil) photography studio and film-lab web application built with React, Vite, Tailwind CSS, Framer Motion, scrolling filmstrip Hero, and EmailJS booking delivery.',
    tags: ['React', 'Vite', 'Tailwind CSS', 'Framer Motion'],
    githubUrl: 'https://github.com/Barath-codes-007/guru-color-lab',
  },
  {
    id: 'sys-08',
    sysCode: '#SYS-08',
    category: 'interactive',
    categoryBadge: 'Swarm Engine',
    status: 'Completed',
    title: 'Barath Portfolio — Swarm UI & Flask CMS',
    description:
      'Personal engineering showcase built with React 18, TypeScript, HTML5 Canvas, and a multi-agent Construction Swarm Engine, preserving the original Flask + SQLAlchemy CMS in legacy-flask.',
    tags: ['React 18', 'TypeScript', 'Canvas 2D', 'Flask'],
    githubUrl: 'https://github.com/Barath-codes-007/Barath-Portfolio',
    demoUrl: 'https://barath-codes-007.github.io/Barath-Portfolio/',
  },
  {
    id: 'sys-09',
    sysCode: '#SYS-09',
    category: 'systems',
    categoryBadge: 'Finance v1',
    status: 'v1 Edition',
    title: 'Ledger — Expense & Budget Tracker',
    description:
      'First-generation Flask and SQLite personal finance tracker with Werkzeug auth, monthly budgets, savings goals, Chart.js spending visualizations, and CSV/Excel/PDF exports.',
    tags: ['Python', 'Flask', 'SQLite', 'Chart.js'],
    githubUrl: 'https://github.com/Barath-codes-007/Ledger',
    demoUrl: 'https://ledger-5.onrender.com',
  },
  {
    id: 'sys-10',
    sysCode: '#SYS-10',
    category: 'systems',
    categoryBadge: 'Ephemeral Comms',
    status: 'v1 Edition',
    title: 'EchoLink Messenger — Zero-Account Rooms',
    description:
      'First-generation temporary room-code messenger enabling two users to connect, chat, and share audio files in real time with no accounts and zero database persistence.',
    tags: ['Node.js', 'WebSockets', 'Room Codes', 'Audio'],
    githubUrl: 'https://github.com/Barath-codes-007/EchoLink-Messenger',
    demoUrl: 'https://echolink-messenger.onrender.com',
  },
  {
    id: 'sys-11',
    sysCode: '#SYS-11',
    category: 'systems',
    categoryBadge: 'Web Tracker',
    status: 'Prototype',
    title: 'Book Price Tracker',
    description:
      'Flask and SQLite web tracker monitoring book prices across sources with search, sorting, favorites, price-history charts, and dark mode.',
    tags: ['Python', 'Flask', 'SQLite', 'Charts'],
    githubUrl: 'https://github.com/Barath-codes-007/Book-Price-Tracker',
    demoUrl: 'https://book-price-tracker-t8wx.onrender.com',
  },
  {
    id: 'sys-12',
    sysCode: '#SYS-12',
    category: 'interactive',
    categoryBadge: 'Canvas Shooter',
    status: 'Completed',
    title: 'Cosmic Strike — VOID RUNNER',
    description:
      'Browser-based 2D space shooter built with plain HTML5 Canvas and Web Audio synthesis, featuring enemy waves, bosses, power-ups, and weapon upgrades.',
    tags: ['JavaScript', 'HTML5 Canvas', 'Web Audio'],
    githubUrl: 'https://github.com/Barath-codes-007/Cosmic-Strike',
    demoUrl: 'https://barath-codes-007.github.io/Cosmic-Strike/',
  },
];

export const ARCHIVE_PROJECTS: MatrixProject[] = [
  {
    id: 'arc-01',
    sysCode: '#ARC-01',
    category: 'interactive',
    categoryBadge: 'Physics Canvas',
    status: 'Experiment',
    title: 'Interactive Code Curtain',
    description:
      'Verlet particle-link physics curtain rendered in HTML5 Canvas with pointer impulse forces and procedural string-pluck audio synthesis.',
    tags: ['HTML5 Canvas', 'Verlet Physics', 'Web Audio'],
    githubUrl: 'https://github.com/Barath-codes-007/Interactive-Code-Curtain',
    demoUrl: 'https://barath-codes-007.github.io/Interactive-Code-Curtain/',
  },
  {
    id: 'arc-02',
    sysCode: '#ARC-02',
    category: 'interactive',
    categoryBadge: 'Arcade Engine',
    status: 'Completed',
    title: 'MAZE HUNTER — 60Hz Ghost AI',
    description:
      'Arcade-accurate browser maze engine featuring 4 distinct Ghost AI targeting personalities, 5 validated mazes, 4 modes, and zero external runtime dependencies.',
    tags: ['JavaScript', 'Canvas 2D', 'Pathfinding'],
    githubUrl: 'https://github.com/Barath-codes-007/MAZE-HUNTER',
    demoUrl: 'https://barath-codes-007.github.io/MAZE-HUNTER/',
  },
  {
    id: 'arc-03',
    sysCode: '#ARC-03',
    category: 'interactive',
    categoryBadge: '240Hz Physics',
    status: 'Completed',
    title: 'Atari Breakout Arcade Evolved',
    description:
      '240Hz fixed-timestep substepped physics breakout engine built with TypeScript and Phaser 3, featuring an authentic CRT mode and evolved campaign.',
    tags: ['TypeScript', 'Phaser 3', '240Hz Physics'],
    githubUrl: 'https://github.com/Barath-codes-007/ATARI-BREAKOUT-ARCADE',
    demoUrl: 'https://barath-codes-007.github.io/ATARI-BREAKOUT-ARCADE/',
  },
  {
    id: 'arc-04',
    sysCode: '#ARC-04',
    category: 'interactive',
    categoryBadge: 'Procedural Audio',
    status: 'Completed',
    title: 'Project Velocity — 8-World Runner',
    description:
      'Multi-stage endless runner built in HTML5 Canvas and Web Audio API with 8 procedural worlds, 3 playable characters, and synthesized soundtrack.',
    tags: ['Canvas 2D', 'Web Audio', 'Zero Deps'],
    githubUrl: 'https://github.com/Barath-codes-007/project-velocity',
    demoUrl: 'https://barath-codes-007.github.io/project-velocity/',
  },
  {
    id: 'arc-05',
    sysCode: '#ARC-05',
    category: 'interactive',
    categoryBadge: 'Retro TypeScript',
    status: 'Completed',
    title: 'Snake Classic — 1-Bit Arcade',
    description:
      'Retro arcade game inspired by Nokia 3310 Snake II built with original TypeScript source, 1-bit pixel sprites, Classic/Arcade modes, and Web Audio square-wave SFX.',
    tags: ['TypeScript', 'Canvas 2D', 'Web Audio'],
    githubUrl: 'https://github.com/Barath-codes-007/snake-classic',
    demoUrl: 'https://barath-codes-007.github.io/snake-classic/',
  },
];
