export interface HeroStat {
  value: string;
  label: string;
}

export interface TelemetryCard {
  id: string;
  index: string;
  tag: string;
  title: string;
  description: string;
}

export interface PrincipleItem {
  number: string;
  title: string;
  description: string;
}

export interface SkillPillar {
  id: string;
  code: string;
  title: string;
  summary: string;
  tools: string[];
}

export interface SocialLink {
  id: string;
  label: string;
  url: string;
  platform: 'github';
}

export const PROFILE = {
  brand: 'BARATH.',
  monogram: 'BR',
  fullName: 'Barath Raj',
  location: 'India',
  greeting: "Hello, I'm",
  heroName: 'BARATH.',
  rolePill: 'SOFTWARE ENGINEER • AI SYSTEMS BUILDER • ARCHITECT',
  availability: 'Available',
  heroSummaryParts: {
    prefix: 'Architecting ',
    strong1: 'resilient software systems',
    middle: ', real-time ',
    strong2: 'AI & vision pipelines',
    suffix: ', and interactive web engines from first principles — built in India.',
  },
  statusBadge: 'BARATH RAJ // INDIA LAB ACTIVE',
  email: 'barathcode007@gmail.com',
  githubUrl: 'https://github.com/Barath-codes-007',
  heroStats: [
    { value: '23', label: 'Public Repos' },
    { value: '4', label: 'Core Domains' },
    { value: '100%', label: 'First-Principles' },
  ] satisfies HeroStat[],
  telemetryCards: [
    {
      id: 'hud-1',
      index: '01.',
      tag: 'ARCHITECTURE',
      title: 'Civic & Financial Engines',
      description:
        '4-engine deterministic civic digital twin (CIVITRACE) & double-entry accounting (LEDGER Pro).',
    },
    {
      id: 'hud-2',
      index: '02.',
      tag: 'AI & VISION',
      title: 'Local CV & Voice Systems',
      description:
        'MediaPipe hand-tracking steering (AirWheel) & voice-synced lecture smartboard (VoxBoard AI).',
    },
    {
      id: 'hud-3',
      index: '03.',
      tag: 'REAL-TIME',
      title: 'WebRTC, GATT & Physics',
      description:
        'Mesh WebRTC calling (EchoLink Pro), WinRT Bluetooth/WS bridge (NOVA) & 240Hz engines.',
    },
  ] satisfies TelemetryCard[],
  heroStackTags: [
    'Python',
    'TypeScript',
    'FastAPI',
    'React',
    'SQLite',
    'WebRTC',
    'MediaPipe',
  ],
  about: {
    eyebrow: 'ENGINEER PROFILE',
    heading: 'Background & Philosophy',
    paragraphs: [
      {
        lead: 'I am ',
        strong1: 'Barath Raj (BARATH)',
        mid: ' — an independent software engineer, AI systems builder, and technology architect based in ',
        strong2: 'India',
        tail: '. My work focuses on end-to-end systems where backend invariants, real-time telemetry, and frontend craft operate as one coherent machine.',
      },
      {
        lead: 'Rather than assembling fragile wrappers, I build from ',
        strong1: 'first principles across the stack',
        mid: ': integer minor-unit financial ledgers, zero-ML deterministic digital twins, local MediaPipe computer-vision controllers, multi-transport Bluetooth/WebSocket bridges, and ',
        strong2: 'GPU/Canvas simulation engines',
        tail: '.',
      },
    ],
    quote:
      '"Software engineering is the discipline of making invariants hold under load — whether in a double-entry ledger, a real-time WebRTC mesh, or a 60fps interactive canvas."',
    principles: [
      {
        number: '01',
        title: 'Correctness Before Convenience',
        description:
          'Integer minor-unit accounting, SHA-256 verification gates, and explicit epistemic bounds before any state commit.',
      },
      {
        number: '02',
        title: 'Local-First & Sovereign Execution',
        description:
          'Offline SQLite WAL persistence, on-device MediaPipe CV inference, and zero mandatory cloud lock-in.',
      },
      {
        number: '03',
        title: 'Systems Thinking Across Layers',
        description:
          'Treating storage layout, network transport, physics timesteps, and interface responsiveness as one unified architecture.',
      },
    ] satisfies PrincipleItem[],
    skillsTitle: 'Verified Engineering Stack & Capabilities',
    skillsEyebrow: 'CAPABILITY MATRIX',
    techStack: [
      {
        id: 'skill-01',
        code: 'STACK // 01',
        title: 'Systems & Backends',
        summary:
          'Deterministic APIs, double-entry financial invariants, WAL persistence, and automated test suites.',
        tools: ['Python 3.12', 'FastAPI', 'Flask 3', 'SQLAlchemy', 'SQLite WAL', 'Pytest'],
      },
      {
        id: 'skill-02',
        code: 'STACK // 02',
        title: 'AI, Vision & Audio',
        summary:
          'Local webcam hand-tracking, voice transcription workflows, safe math parsing, and speech synthesis.',
        tools: ['MediaPipe', 'OpenCV', 'NumPy', 'Web Speech API', 'Vosk', 'PySide6'],
      },
      {
        id: 'skill-03',
        code: 'STACK // 03',
        title: 'Real-Time & Hardware',
        summary:
          'Low-latency peer voice/video, room signaling, BLE GATT failover, and Android geofencing.',
        tools: ['WebRTC', 'Socket.IO', 'WebSockets', 'WinRT GATT', 'Kotlin', 'MapLibre'],
      },
      {
        id: 'skill-04',
        code: 'STACK // 04',
        title: 'Frontend & Simulation',
        summary:
          'Type-safe interactive interfaces, 3D WebGL geometry, 240Hz physics loops, and procedural audio.',
        tools: ['TypeScript', 'React 18', 'Vite', 'Three.js', 'Phaser 3', 'Canvas 2D'],
      },
    ] satisfies SkillPillar[],
  },
  contact: {
    eyebrow: 'DIRECT CONNECT',
    heading: "Let's Architect Something Built to Last.",
    description:
      'Open to full-stack systems engineering, applied AI & computer-vision pipelines, real-time web architecture, and technical collaborations.',
    socials: [
      {
        id: 'social-github',
        label: 'github.com/Barath-codes-007',
        url: 'https://github.com/Barath-codes-007',
        platform: 'github',
      },
    ] satisfies SocialLink[],
    colophonLine1: '© 2026 Barath Raj (BARATH). Engineered with Noir & Crimson Op-Art.',
    colophonLine2: 'Built from first principles in India. Zero corporate fluff.',
  },
};
