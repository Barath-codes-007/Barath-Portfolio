import type { CursorAgent, CursorTool } from './types';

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

export function createCursorAgents(count: number, vw: number, vh: number): CursorAgent[] {
  const cx = vw * 0.5;
  const cy = vh * 0.5;
  const agents: CursorAgent[] = [];

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const radius = 90 + (i % 3) * 34;
    agents.push({
      id: i,
      color: AGENT_COLORS[i % AGENT_COLORS.length],
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
      vx: -Math.sin(angle) * 90,
      vy: Math.cos(angle) * 90,
      tool: 'arrow',
      rotation: 0,
      press: 0,
      mode: 'flock',
      taskId: null,
    });
  }

  return agents;
}

export function stepFlockAgent(
  agent: CursorAgent,
  allAgents: CursorAgent[],
  targetX: number,
  targetY: number,
  pointerActive: boolean,
  dt: number,
): void {
  const dx = targetX - agent.x;
  const dy = targetY - agent.y;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = dx / dist;
  const ny = dy / dist;

  // Radial ring attraction around R=125px + tangential swirl
  const ringError = dist - 125;
  let ax = nx * ringError * 2.1 - ny * 115;
  let ay = ny * ringError * 2.1 + nx * 115;

  // Pointer repulsion inside 48px radius
  if (pointerActive && dist < 56) {
    const push = ((56 - dist) / 56) * 900;
    ax -= nx * push;
    ay -= ny * push;
  }

  // Neighbor separation & velocity alignment within 85px
  for (const other of allAgents) {
    if (other.id === agent.id) continue;
    const ox = agent.x - other.x;
    const oy = agent.y - other.y;
    const od = Math.hypot(ox, oy);
    if (od > 0.1 && od < 75) {
      const repulse = ((75 - od) / 75) * 320;
      ax += (ox / od) * repulse + (other.vx - agent.vx) * 0.35;
      ay += (oy / od) * repulse + (other.vy - agent.vy) * 0.35;
    }
  }

  agent.vx = (agent.vx + ax * dt) * 0.94;
  agent.vy = (agent.vy + ay * dt) * 0.94;

  const speed = Math.hypot(agent.vx, agent.vy);
  const maxSpeed = 340;
  if (speed > maxSpeed) {
    agent.vx = (agent.vx / speed) * maxSpeed;
    agent.vy = (agent.vy / speed) * maxSpeed;
  }

  agent.x += agent.vx * dt;
  agent.y += agent.vy * dt;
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
