import type { BlueprintRole, BlueprintTask } from './types';

const GROUP_PREFIXES = ['hud-', 'principle-', 'flagship-', 'matrix-sys-'];

function getGroupPrefix(id: string): string | null {
  for (const prefix of GROUP_PREFIXES) {
    if (id.startsWith(prefix)) return prefix;
  }
  return null;
}

export function compileSwarmBlueprint(): BlueprintTask[] {
  const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-swarm-id]'));
  const scrollY = window.scrollY || window.pageYOffset || 0;
  const scrollX = window.scrollX || window.pageXOffset || 0;

  const raw: Array<{
    id: string;
    element: HTMLElement;
    role: BlueprintRole;
    x: number;
    y: number;
    width: number;
    height: number;
  }> = [];

  for (const el of nodes) {
    const id = el.getAttribute('data-swarm-id');
    if (!id) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) continue;
    const roleAttr = (el.getAttribute('data-swarm-role') || 'box') as BlueprintRole;
    raw.push({
      id,
      element: el,
      role: roleAttr,
      x: Math.round(rect.left + scrollX),
      y: Math.round(rect.top + scrollY),
      width: Math.round(rect.width),
      height: Math.round(rect.height),
    });
  }

  // Sort top-to-bottom, left-to-right so frontier builds cleanly down the page
  raw.sort((a, b) => {
    const dy = a.y - b.y;
    if (Math.abs(dy) > 18) return dy;
    return a.x - b.x;
  });

  const groupMasters = new Map<string, { x: number; y: number; width: number; height: number }>();
  const tasks: BlueprintTask[] = [];

  for (const item of raw) {
    let groupOrigin: { x: number; y: number } | undefined;
    let spacingLabel: string | undefined;

    if (item.role === 'group') {
      const prefix = getGroupPrefix(item.id);
      if (prefix) {
        const master = groupMasters.get(prefix);
        if (!master) {
          groupMasters.set(prefix, {
            x: item.x,
            y: item.y,
            width: item.width,
            height: item.height,
          });
        } else {
          groupOrigin = { x: master.x, y: master.y };
          const gapY = Math.max(0, item.y - (master.y + master.height));
          const gapX = Math.max(0, item.x - (master.x + master.width));
          const gap = gapY > 4 ? gapY : gapX;
          if (gap > 2 && gap < 220) {
            spacingLabel = `${gap}px`;
          }
        }
      }
    }

    const durationByRole: Record<BlueprintRole, number> = {
      box: 0.34,
      media: 0.46,
      text: 0.42,
      line: 0.3,
      group: groupOrigin ? 0.36 : 0.4,
    };

    tasks.push({
      id: item.id,
      element: item.element,
      role: item.role,
      x: item.x,
      y: item.y,
      width: item.width,
      height: item.height,
      groupOrigin,
      spacingLabel,
      guideAxis:
        item.id.includes('header') || item.id === 'hero-name' ? 'y' : undefined,
      duration: durationByRole[item.role],
      progress: 0,
      state: 'pending',
      assignedAgentId: null,
    });
  }

  return tasks;
}
