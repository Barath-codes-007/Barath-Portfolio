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
    title: 'CALYX — Deterministic Math IDE',
    description:
      'Zero-backend 5-workspace TypeScript mathematical workstation featuring a topological multi-line dependency solver, DFS cycle detection, Plotly graphing, and IndexedDB persistence.',
    tags: ['TypeScript', 'React 18', 'mathjs', 'Plotly'],
    githubUrl: 'https://github.com/Barath-codes-007/calyx',
  },
  {
    id: 'sys-02',
    sysCode: '#SYS-02',
    category: 'systems',
    categoryBadge: 'Hardware & GATT',
    title: 'NOVA — Multi-Transport PC Bridge',
    description:
      'Phone-to-PC programmable macro deck, relative trackpad, and presentation controller with automatic failover across LAN WebSockets, WinRT Bluetooth GATT, and cloud relay (165 tests).',
    tags: ['FastAPI', 'WebSockets', 'WinRT GATT', 'PWA'],
    githubUrl: 'https://github.com/Barath-codes-007/NOVA',
  },
  {
    id: 'sys-03',
    sysCode: '#SYS-03',
    category: 'ai',
    categoryBadge: 'AI & Voice',
    title: 'VoxBoard AI — Smartboard Studio',
    description:
      'Multi-page interactive whiteboard and lecture studio combining live Web Speech dictation, IndexedDB audio crash recovery, safe math equation parsing, and audio-synced graph replay.',
    tags: ['React 18', 'FastAPI', 'Web Speech', 'IndexedDB'],
    githubUrl: 'https://github.com/Barath-codes-007/VoxBoard-AI-Premium',
  },
  {
    id: 'sys-04',
    sysCode: '#SYS-04',
    category: 'systems',
    categoryBadge: 'Android / GPS',
    title: 'GeoAlarm — Offline GPS Geofencing',
    description:
      'Privacy-first Android proximity alarm built with Jetpack Compose, Room, and MapLibre OSM. Uses battery-adaptive GPS polling and a noise-tolerant arrival state machine.',
    tags: ['Kotlin', 'Compose', 'MapLibre', 'Room'],
    githubUrl: 'https://github.com/Barath-codes-007/GeoAlarm',
  },
  {
    id: 'sys-05',
    sysCode: '#SYS-05',
    category: 'interactive',
    categoryBadge: '3D WebGL',
    title: 'RubiksCube-Pro — 2×2–5×5 Solver',
    description:
      'Interactive 3D WebGL Rubik’s Cube built with Three.js physical clearcoat materials, keyboard layer notation (R/L/U/D/F/B), move-reversal auto-solver, TPS telemetry, and Web Audio SFX.',
    tags: ['Three.js', 'WebGL', 'Web Audio', 'JavaScript'],
    githubUrl: 'https://github.com/Barath-codes-007/RubiksCube-Pro',
  },
  {
    id: 'sys-06',
    sysCode: '#SYS-06',
    category: 'systems',
    categoryBadge: 'Numerical Engine',
    title: 'Pi-Generator — Chudnovsky π Engine',
    description:
      'High-precision π digit generator powered by the Chudnovsky series and gmpy2 arbitrary-precision arithmetic, supporting thousands of digits with TXT/PDF export and clipboard actions.',
    tags: ['Python', 'Flask', 'gmpy2', 'Chudnovsky'],
    githubUrl: 'https://github.com/Barath-codes-007/Pi-Generator',
    demoUrl: 'https://barath-codes-007.github.io/Pi-Generator/',
  },
];

export const ARCHIVE_PROJECTS: MatrixProject[] = [
  {
    id: 'arc-01',
    sysCode: '#ARC-01',
    category: 'interactive',
    categoryBadge: 'Physics Canvas',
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
    title: 'MAZE HUNTER — 60Hz Ghost AI',
    description:
      'Arcade-accurate browser maze engine featuring 4 distinct Ghost AI targeting personalities, 5 validated mazes, 4 modes, and zero external runtime dependencies.',
    tags: ['JavaScript', 'Canvas 2D', 'Pathfinding'],
    githubUrl: 'https://github.com/Barath-codes-007/MAZE-HUNTER',
  },
  {
    id: 'arc-03',
    sysCode: '#ARC-03',
    category: 'interactive',
    categoryBadge: '240Hz Physics',
    title: 'Atari Breakout Arcade Evolved',
    description:
      '240Hz fixed-timestep substepped physics breakout engine built with TypeScript and Phaser 3, featuring an authentic CRT mode and evolved campaign.',
    tags: ['TypeScript', 'Phaser 3', '240Hz Physics'],
    githubUrl: 'https://github.com/Barath-codes-007/ATARI-BREAKOUT-ARCADE',
  },
  {
    id: 'arc-04',
    sysCode: '#ARC-04',
    category: 'interactive',
    categoryBadge: 'Procedural Audio',
    title: 'Project Velocity — 8-World Runner',
    description:
      'Multi-stage endless runner built in HTML5 Canvas and Web Audio API with 8 procedural worlds, 3 playable characters, and synthesized soundtrack.',
    tags: ['Canvas 2D', 'Web Audio', 'Zero Deps'],
    githubUrl: 'https://github.com/Barath-codes-007/project-velocity',
  },
  {
    id: 'arc-05',
    sysCode: '#ARC-05',
    category: 'systems',
    categoryBadge: 'Web Scraper',
    title: 'Book Price Tracker',
    description:
      'Flask and SQLite web tracker monitoring book prices across sources with sorting, favorites, price-history charts, and drop alerts.',
    tags: ['Python', 'Flask', 'SQLite', 'Charts'],
    githubUrl: 'https://github.com/Barath-codes-007/Book-Price-Tracker',
    demoUrl: 'https://book-price-tracker-t8wx.onrender.com',
  },
  {
    id: 'arc-06',
    sysCode: '#ARC-06',
    category: 'interactive',
    categoryBadge: 'Canvas Shooter',
    title: 'Cosmic Strike — 2D Space Combat',
    description:
      'Browser-based 2D space shooter featuring enemy wave orchestration, boss encounters, power-ups, weapon upgrades, and collision physics.',
    tags: ['JavaScript', 'HTML5 Canvas', 'Game Loop'],
    githubUrl: 'https://github.com/Barath-codes-007/Cosmic-Strike',
    demoUrl: 'https://barath-codes-007.github.io/Cosmic-Strike/',
  },
];
