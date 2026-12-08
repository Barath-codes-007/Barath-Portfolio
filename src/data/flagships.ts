export interface ArchitectureLayer {
  id: string;
  tabLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  specs: string[];
  tags: string[];
}

export interface FlagshipMetric {
  value: string;
  label: string;
}

export type ProjectMaturity = 'Completed' | 'v1 Edition' | 'Experiment' | 'Prototype';

export interface FlagshipSubcard {
  id: string;
  badge: string;
  status: ProjectMaturity;
  title: string;
  description: string;
  specs: string[];
  tags: string[];
  githubUrl?: string;
  demoUrl?: string;
}

export const PRIMARY_FLAGSHIP = {
  badge: 'CORE ARCHITECTURE',
  status: 'Completed' as ProjectMaturity,
  hardwareMeta: 'Mode: Zero-ML Deterministic • Seed 42 • SQLite WAL',
  title: 'CIVITRACE — Unified Civic Intelligence & Digital Twin',
  description:
    'A full-stack civic operations digital twin unifying repair verification, accessible pedestrian routing, Erlang-C queue modeling, and asset reliability over one shared SQLite entity graph and Leaflet planar spatial map.',
  metrics: [
    { value: '4', label: 'Domain Engines' },
    { value: '500', label: 'Tracked Assets' },
    { value: '1,000', label: 'Pedestrian Edges' },
    { value: '21', label: 'SQLite Tables' },
  ] satisfies FlagshipMetric[],
  explorerLabel: '6-LAYER DETERMINISTIC ENGINE STACK',
  explorerHint: 'Click or use arrow keys to inspect each operational module',
  layers: [
    {
      id: 'L1',
      tabLabel: 'L1: ProofFix',
      eyebrow: 'LAYER 01 // VERIFICATION ENGINE',
      title: 'PROOFFIX — 7-Stage Repair & SHA-256 Gate',
      description:
        'Enforces cryptographic and structural evidence verification across civic repair lifecycles (reported → verification → resolved/reopened), blocking duplicate or falsified submissions.',
      specs: [
        'SHA-256 exact collision check (-60 pt penalty when before == after hash)',
        'EXIF metadata inspection + ≥0.12 luminance & structural diff scoring',
        'Weighted priority formula across Severity, Criticality, Recurrence & Age',
      ],
      tags: ['Python 3.12', 'Pillow', 'SHA-256', 'FastAPI'],
    },
    {
      id: 'L2',
      tabLabel: 'L2: AccessPulse',
      eyebrow: 'LAYER 02 // ACCESSIBILITY GRAPH',
      title: 'ACCESSPULSE — Dijkstra Routing & Freshness Decay',
      description:
        'Computes accessible pedestrian routes across a 1,000-segment spatial graph tailored to wheelchair, low-vision, elderly, and stroller mobility profiles with strict epistemic safety guards.',
      specs: [
        'Weighted Dijkstra routing factoring slope, curb width, lighting & surface',
        'Exponential freshness decay blocking stale (<0.45) segments from safe status',
        'Bi-directional lock preventing obstacle clearance before PROOFFIX resolution',
      ],
      tags: ['Dijkstra Graph', 'Epistemic Guards', 'Leaflet CRS.Simple'],
    },
    {
      id: 'L3',
      tabLabel: 'L3: QueueLens',
      eyebrow: 'LAYER 03 // QUEUEING & DEMAND',
      title: 'QUEUELENS — Erlang-C M/M/c & Saturated Backlog',
      description:
        'Models municipal service centre wait times and counter utilization in real time, connecting physical infrastructure failures directly to downstream queue bottlenecks.',
      specs: [
        'Exact multi-server M/M/c Erlang-C wait model for utilization ρ < 0.95',
        'Transitions smoothly to Saturated Transient Backlog estimation for ρ ≥ 0.95',
        'Live counter-to-asset fault propagation & 0.5×–2.5× demand surge sweeps',
      ],
      tags: ['Erlang-C', 'M/M/c Math', 'Recharts', 'SQLite'],
    },
    {
      id: 'L4',
      tabLabel: 'L4: RepairIntel',
      eyebrow: 'LAYER 04 // ASSET RELIABILITY',
      title: 'REPAIRINTEL — MTBF & Cascade Footprint Registry',
      description:
        'Tracks 500 municipal assets (elevators, curb ramps, automatic doors, escalators) with deterministic Mean Time Between Failures and cross-domain failure cascade mapping.',
      specs: [
        'Deterministic MTBF (T_op / max(failures, 1)) & multi-penalty health score',
        'Maps each asset outage directly to affected counters & pedestrian segments',
        'Full inspection & maintenance CRUD across 5 districts & 30 public facilities',
      ],
      tags: ['SQLAlchemy 2.0', 'Alembic', 'MTBF Scoring'],
    },
    {
      id: 'L5',
      tabLabel: 'L5: Unified Layer',
      eyebrow: 'LAYER 05 // CORRELATION & EPISTEMICS',
      title: 'Unified Intelligence — Explainable Cross-Domain Graph',
      description:
        'Correlates co-located and canonical-ID-linked records across all four engines while strictly separating verified facts from simulated or estimated associations.',
      specs: [
        'Canonical shared anchors: LOC, FAC, AST, SEG, SVC, RPT, OBS & EVT',
        'Reports supporting evidence, recency spans, and explicit uncertainty notes',
        'Human-in-the-loop recommendation triage (acknowledge / execute / dismiss)',
      ],
      tags: ['Entity Graph', 'RBAC JWT', 'REST /api/v1'],
    },
    {
      id: 'L6',
      tabLabel: 'L6: City Sim Twin',
      eyebrow: 'LAYER 06 // DETERMINISTIC SIMULATION',
      title: 'Veridia Metro — Seed-42 Simulation & Guided Twin',
      description:
        'Provides a repeatable 15-minute-tick municipal simulation engine with 5 prebuilt ground-truth scenarios and 6 direct SQLite perturbation triggers for architectural stress-testing.',
      specs: [
        '14-page responsive React 18 + TypeScript control room with Ctrl+K search',
        'Deterministic seed=42 reset & step-by-step (+15m) state replay',
        'Verified with Pytest + HTTPX backend suite and Vitest + tsc frontend checks',
      ],
      tags: ['React 18', 'TypeScript', 'Vite', 'Pytest'],
    },
  ] satisfies ArchitectureLayer[],
};

export const FLAGSHIP_SUBCARDS: FlagshipSubcard[] = [
  {
    id: 'flagship-ledger',
    badge: 'FINTECH // SYSTEMS',
    status: 'Completed',
    title: 'LEDGER Pro — Double-Entry Finance Platform',
    description:
      'Personal finance intelligence platform built on integer minor-unit (paise) Decimal accounting, genuine debit == credit journal verification, and strict per-user isolation.',
    specs: [
      'Double-entry journal_entries & 30-day cash-flow estimation',
      'Web Speech API conversational voice entry + rule-based Copilot',
      'Paginated /api/v1/* REST API, Docker & 117 automated tests',
    ],
    tags: ['Python', 'Flask 3', 'SQLite WAL', 'Chart.js'],
    githubUrl: 'https://github.com/Barath-codes-007/ledger-pro',
    demoUrl: 'https://eco-ledger-j5i9.onrender.com/',
  },
  {
    id: 'flagship-echolink',
    badge: 'REAL-TIME // COMMS',
    status: 'Completed',
    title: 'EchoLink Messenger Pro — WebRTC & Sockets',
    description:
      'Full-featured real-time chat, voice, and video communication platform supporting temporary and permanent rooms, threads, polls, and live peer calling.',
    specs: [
      '1:1 & mesh WebRTC voice/video calls, screen share, PiP & getStats()',
      'Rotating 30-day httpOnly refresh tokens + bcrypt + XSS sanitization',
      'Voice-note waveform recording, scheduled sends & OSM live location',
    ],
    tags: ['Node.js', 'Socket.IO', 'WebRTC', 'SQLite'],
    githubUrl: 'https://github.com/Barath-codes-007/EchoLink-Messenger-Pro',
    demoUrl: 'https://echolink-messenger-pro-2.onrender.com',
  },
  {
    id: 'flagship-airwheel',
    badge: 'AI / CV // DESKTOP',
    status: 'Completed',
    title: 'AirWheel — Computer-Vision Steering System',
    description:
      'Local camera-based virtual steering controller transforming webcam hand landmarks into smooth analog steering, pedals, and gesture controls with zero cloud dependency.',
    specs: [
      'MediaPipe HandLandmarker geometry + 0–100 calibration quality score',
      'EMA smoothing, deadzone, response curves & F12 emergency-stop FSM',
      'Transparent PySide6 HUD overlay, vgamepad backend & 93 unit tests',
    ],
    tags: ['Python', 'MediaPipe', 'OpenCV', 'PySide6'],
    githubUrl: 'https://github.com/Barath-codes-007/AirWheel',
  },
];
