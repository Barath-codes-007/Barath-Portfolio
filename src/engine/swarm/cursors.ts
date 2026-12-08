import type { AgentSpecialty, BlueprintTask, CursorAgent, CursorTool, SwarmActionType } from './types';

export const AGENT_COLORS = [
  '#F24E1E',
  '#A259FF',
  '#1ABCFE',
  '#0ACF83',
  '#FF7262',
  '#FFC700',
  '#9747FF',
  '#E8467C',
  '#14AE5C',
  '#0D99FF',
  '#FF8A00',
  '#00B5CE',
];

const DESKTOP_ROSTER: AgentSpecialty[] = [
  'nav',
  'typo',
  'layout',
  'comp',
  'proj',
  'design',
  'link',
  'act',
  'typo',
  'proj',
  'comp',
  'layout',
];

const MOBILE_ROSTER: AgentSpecialty[] = [
  'nav',
  'typo',
  'layout',
  'comp',
  'proj',
  'design',
  'link',
  'act',
];

const SPECIALTY_BADGE: Record<AgentSpecialty, string> = {
  typo: 'TYPO',
  layout: 'LAYOUT',
  comp: 'COMP',
  nav: 'NAV',
  proj: 'PROJ',
  design: 'DESIGN',
  link: 'LINK',
  act: 'ACT',
};

export function doesSpecialtyMatchAction(
  specialty: AgentSpecialty,
  action: SwarmActionType,
): boolean {
  switch (specialty) {
    case 'typo':
      return action === 'type';
    case 'layout':
      return action === 'align' || action === 'resize';
    case 'comp':
      return action === 'resize' || action === 'draw';
    case 'nav':
      return action === 'click' || action === 'type' || action === 'drag';
    case 'proj':
      return action === 'drag' || action === 'resize';
    case 'design':
      return action === 'drag' || action === 'align';
    case 'link':
      return action === 'connect' || action === 'draw';
    case 'act':
      return action === 'click';
  }
}

export function scoreTaskForAgent(
  agent: CursorAgent,
  task: BlueprintTask,
  allAgents: CursorAgent[],
): number {
  const dist = Math.hypot(task.vpX - agent.x, task.vpY - agent.y);

  // Strong primary team role ownership
  let bonus = 0;
  if (task.teamRole === agent.specialty) {
    bonus += 720;
  } else if (doesSpecialtyMatchAction(agent.specialty, task.action)) {
    bonus += 220;
  }

  // Reserve specialized tasks if a dedicated idle specialist is available nearby
  if (
    task.teamRole !== agent.specialty &&
    (task.teamRole === 'nav' || task.teamRole === 'link' || task.teamRole === 'act')
  ) {
    const dedicatedIdle = allAgents.some(
      (other) =>
        other.id !== agent.id &&
        other.specialty === task.teamRole &&
        other.mode !== 'build' &&
        other.mode !== 'travel',
    );
    if (dedicatedIdle) {
      bonus -= 550;
    }
  }

  // Participation balancing: agents with fewer completed tasks pick up work eagerly
  const participationPull = Math.max(0, 14 - agent.tasksCompleted) * 18;

  return task.vpY * 0.35 + dist - bonus - participationPull;
}

export function clampViewportX(x: number, vw: number): number {
  return Math.min(Math.max(8, x), Math.max(8, vw - 22));
}

export function clampViewportY(y: number, vh: number): number {
  return Math.min(Math.max(8, y), Math.max(8, vh - 24));
}

export function createCursorAgents(count: number, vw: number, vh: number): CursorAgent[] {
  const cx = vw * 0.5;
  const cy = vh * 0.5;
  const roster = count <= 8 ? MOBILE_ROSTER : DESKTOP_ROSTER;
  const agents: CursorAgent[] = [];

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const radius = Math.min(Math.min(vw, vh) * 0.24, 92 + (i % 3) * 30);
    const ix = clampViewportX(cx + Math.cos(angle) * radius, vw);
    const iy = clampViewportY(cy + Math.sin(angle) * radius, vh);
    const specialty = roster[i % roster.length];
    const staggerDelay = (i % 4) * 0.08 + Math.floor(i / 4) * 0.06;
    const speedFactor = Number((0.86 + ((i * 5) % 9) * 0.04).toFixed(2));

    agents.push({
      id: i,
      label: SPECIALTY_BADGE[specialty],
      specialty,
      color: AGENT_COLORS[i % AGENT_COLORS.length],
      x: ix,
      y: iy,
      initialX: ix,
      initialY: iy,
      targetX: ix,
      targetY: iy,
      vx: -Math.sin(angle) * 85,
      vy: Math.cos(angle) * 85,
      speedFactor,
      tool: 'arrow',
      rotation: 0,
      press: 0,
      mode: 'intro',
      staggerRemaining: staggerDelay,
      pauseRemaining: 0,
      taskId: null,
      tasksCompleted: 0,
    });
  }

  return agents;
}

export function stepStageAgent(
  agent: CursorAgent,
  allAgents: CursorAgent[],
  targetX: number,
  targetY: number,
  dt: number,
  vw = 1280,
  vh = 720,
): void {
  // Spread idle/staging agents gently along an organized workspace formation
  const slotAngle = ((agent.id * 137.5) % 360) * (Math.PI / 180);
  const slotRadius = 56 + (agent.id % 3) * 36;
  const goalX = clampViewportX(targetX + Math.cos(slotAngle) * slotRadius, vw);
  const goalY = clampViewportY(targetY + Math.sin(slotAngle) * (slotRadius * 0.55), vh);

  let ax = (goalX - agent.x) * 4.2 - agent.vx * 2.4;
  let ay = (goalY - agent.y) * 4.2 - agent.vy * 2.4;

  for (const other of allAgents) {
    if (other.id === agent.id) continue;
    const ox = agent.x - other.x;
    const oy = agent.y - other.y;
    const od = Math.hypot(ox, oy);
    if (od > 0.1 && od < 64) {
      const repulse = ((64 - od) / 64) * 260;
      ax += (ox / od) * repulse;
      ay += (oy / od) * repulse;
    }
  }

  agent.vx = (agent.vx + ax * dt) * 0.9;
  agent.vy = (agent.vy + ay * dt) * 0.9;

  const speed = Math.hypot(agent.vx, agent.vy);
  const maxSpeed = 240 * agent.speedFactor;
  if (speed > maxSpeed) {
    agent.vx = (agent.vx / speed) * maxSpeed;
    agent.vy = (agent.vy / speed) * maxSpeed;
  }

  agent.x = clampViewportX(agent.x + agent.vx * dt, vw);
  agent.y = clampViewportY(agent.y + agent.vy * dt, vh);
  agent.targetX = goalX;
  agent.targetY = goalY;
  agent.tool = 'arrow';
  agent.rotation = Math.max(-14, Math.min(14, agent.vx * 0.05));
}

export function stepFlockAgent(
  agent: CursorAgent,
  allAgents: CursorAgent[],
  targetX: number,
  targetY: number,
  pointerActive: boolean,
  dt: number,
  vw = 1280,
  vh = 720,
  ringRadius = 125,
): void {
  const dx = targetX - agent.x;
  const dy = targetY - agent.y;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = dx / dist;
  const ny = dy / dist;

  const ringError = dist - ringRadius;
  let ax = nx * ringError * 2.1 - ny * 105;
  let ay = ny * ringError * 2.1 + nx * 105;

  if (pointerActive && dist < 56) {
    const push = ((56 - dist) / 56) * 840;
    ax -= nx * push;
    ay -= ny * push;
  }

  for (const other of allAgents) {
    if (other.id === agent.id) continue;
    const ox = agent.x - other.x;
    const oy = agent.y - other.y;
    const od = Math.hypot(ox, oy);
    if (od > 0.1 && od < 78) {
      const repulse = ((78 - od) / 78) * 320;
      ax += (ox / od) * repulse + (other.vx - agent.vx) * 0.35;
      ay += (oy / od) * repulse + (other.vy - agent.vy) * 0.35;
    }
  }

  agent.vx = (agent.vx + ax * dt) * 0.94;
  agent.vy = (agent.vy + ay * dt) * 0.94;

  const speed = Math.hypot(agent.vx, agent.vy);
  const maxSpeed = 300;
  if (speed > maxSpeed) {
    agent.vx = (agent.vx / speed) * maxSpeed;
    agent.vy = (agent.vy / speed) * maxSpeed;
  }

  agent.x = clampViewportX(agent.x + agent.vx * dt, vw);
  agent.y = clampViewportY(agent.y + agent.vy * dt, vh);
  agent.targetX = targetX;
  agent.targetY = targetY;
  agent.tool = 'arrow';
  agent.rotation = Math.atan2(agent.vy, agent.vx) * (180 / Math.PI) + 128;
}

export function renderCursorGlyph(tool: CursorTool, color: string): {
  viewBox: string;
  hotspotX: number;
  hotspotY: number;
  paths: Array<{ d: string; fill: string; stroke: string; strokeWidth: number }>;
} {
  switch (tool) {
    case 'cross':
      return {
        viewBox: '0 0 24 24',
        hotspotX: 12,
        hotspotY: 12,
        paths: [
          { d: 'M12 3V21M3 12H21', fill: 'none', stroke: '#ffffff', strokeWidth: 3.6 },
          { d: 'M12 3V21M3 12H21', fill: 'none', stroke: color, strokeWidth: 1.6 },
        ],
      };
    case 'ibeam':
      return {
        viewBox: '0 0 24 24',
        hotspotX: 12,
        hotspotY: 12,
        paths: [
          {
            d: 'M8 5H16M8 19H16M12 5V19',
            fill: 'none',
            stroke: '#ffffff',
            strokeWidth: 3.4,
          },
          {
            d: 'M8 5H16M8 19H16M12 5V19',
            fill: 'none',
            stroke: color,
            strokeWidth: 1.6,
          },
        ],
      };
    case 'pen':
      return {
        viewBox: '0 0 24 24',
        hotspotX: 3,
        hotspotY: 3,
        paths: [
          {
            d: 'M3 3L11 19L13.5 13.5L19 11L3 3Z',
            fill: color,
            stroke: '#ffffff',
            strokeWidth: 1.5,
          },
        ],
      };
    case 'ew':
      return {
        viewBox: '0 0 24 24',
        hotspotX: 12,
        hotspotY: 12,
        paths: [
          {
            d: 'M3 12L8 7.5V10.5H16V7.5L21 12L16 16.5V13.5H8V16.5L3 12Z',
            fill: color,
            stroke: '#ffffff',
            strokeWidth: 1.3,
          },
        ],
      };
    case 'ns':
      return {
        viewBox: '0 0 24 24',
        hotspotX: 12,
        hotspotY: 12,
        paths: [
          {
            d: 'M12 3L16.5 8H13.5V16H16.5L12 21L7.5 16H10.5V8H7.5L12 3Z',
            fill: color,
            stroke: '#ffffff',
            strokeWidth: 1.3,
          },
        ],
      };
    case 'dup':
      return {
        viewBox: '0 0 24 24',
        hotspotX: 4,
        hotspotY: 3,
        paths: [
          {
            d: 'M8 7L19 13.5L13.5 15L11 20L8 7Z',
            fill: '#ffffff',
            stroke: '#050505',
            strokeWidth: 1.2,
          },
          {
            d: 'M3.5 3L15.5 10L10 11.6L7.2 17L3.5 3Z',
            fill: color,
            stroke: '#ffffff',
            strokeWidth: 1.4,
          },
        ],
      };
    case 'arrow':
    default:
      return {
        viewBox: '0 0 24 24',
        hotspotX: 4,
        hotspotY: 3,
        paths: [
          {
            d: 'M4 3L17.5 10.6L11.2 12.4L8.1 18.6L4 3Z',
            fill: color,
            stroke: '#ffffff',
            strokeWidth: 1.5,
          },
        ],
      };
  }
}
