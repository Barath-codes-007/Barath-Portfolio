import type { AgentSpecialty, BlueprintRole, BlueprintTask, SwarmActionType } from './types';

const GROUP_PREFIXES = ['hud-', 'principle-', 'skill-', 'flagship-', 'matrix-sys-'];

function getNamedGroupKey(id: string): string | null {
  for (const prefix of GROUP_PREFIXES) {
    if (id.startsWith(prefix)) return prefix;
  }
  return null;
}

export function isElementFixed(el: HTMLElement): boolean {
  let cur: HTMLElement | null = el;
  while (cur && cur !== document.documentElement) {
    const pos = window.getComputedStyle(cur).position;
    if (pos === 'fixed') return true;
    cur = cur.parentElement;
  }
  return false;
}

export function measureTaskRect(
  task: BlueprintTask,
  appliedOffset?: { dx: number; dy: number },
): boolean {
  const targetEl = task.isVirtual ? (task.connectToElement ?? task.element) : task.element;
  const rect = targetEl.getBoundingClientRect();
  task.vpX = rect.left - (appliedOffset?.dx ?? 0);
  task.vpY = rect.top - (appliedOffset?.dy ?? 0);
  task.width = rect.width;
  task.height = rect.height;
  return rect.width >= 2 && rect.height >= 2;
}

interface RawTarget {
  id: string;
  element: HTMLElement;
  role: BlueprintRole;
  action: SwarmActionType;
  teamRole: AgentSpecialty;
  groupKey: string | null;
  explicitParentId?: string;
  allowEarlyChildren?: boolean;
  guideAxis?: 'x' | 'y';
  isVirtual?: boolean;
  connectFromElement?: HTMLElement;
  connectToElement?: HTMLElement;
}

function choosePrimaryAction(id: string, role: BlueprintRole): SwarmActionType {
  if (id === 'hero-wordmark') return 'draw';
  if (id === 'hero-name') return 'align';
  if (
    id === 'about-header' ||
    id === 'skills-header' ||
    id === 'flagships-header' ||
    id === 'matrix-header' ||
    id === 'contact-eyebrow'
  ) {
    return 'align';
  }
  if (id.startsWith('divider-')) return 'align';
  if (id === 'flagship-ledger' || id === 'matrix-sys-01') return 'align';
  if (id === 'hero-role' || id === 'hero-cta-primary' || id === 'hero-cta-secondary') {
    return 'click';
  }
  if (role === 'line') return 'draw';
  if (role === 'text') return 'type';
  if (role === 'group') return 'drag';
  if (role === 'media' || role === 'box') return 'resize';
  return 'resize';
}

function choosePrimaryTeamRole(id: string, action: SwarmActionType): AgentSpecialty {
  if (id === 'nav-dock') return 'nav';
  if (id === 'hero-wordmark') return 'link';
  if (id === 'hero-role' || id === 'hero-cta-primary' || id === 'hero-cta-secondary') {
    return 'act';
  }
  if (
    id.startsWith('flagship-ledger') ||
    id.startsWith('flagship-echolink') ||
    id.startsWith('flagship-airwheel') ||
    id.startsWith('matrix-sys-')
  ) {
    return 'proj';
  }
  if (action === 'connect') return 'link';
  if (action === 'click') return 'act';
  if (action === 'align') return 'layout';
  if (action === 'type') return 'typo';
  if (action === 'drag') return 'design';
  if (action === 'draw') return 'link';
  return 'comp';
}

const EARLY_CHILD_CONTAINERS = new Set([
  'nav-dock',
  'hud-1',
  'hud-2',
  'hud-3',
  'about-card',
  'principle-01',
  'principle-02',
  'principle-03',
  'skills-stack',
  'skill-01',
  'skill-02',
  'skill-03',
  'skill-04',
  'flagship-primary',
  'flagship-explorer',
  'flagship-ledger',
  'flagship-echolink',
  'flagship-airwheel',
  'matrix-sys-01',
  'matrix-sys-02',
  'matrix-sys-03',
  'matrix-sys-04',
  'matrix-sys-05',
  'matrix-sys-06',
  'matrix-sys-07',
  'matrix-sys-08',
  'matrix-sys-09',
  'matrix-sys-10',
  'matrix-sys-11',
  'matrix-sys-12',
  'contact-card',
]);

export function compileSwarmBlueprint(): BlueprintTask[] {
  const scrollY = window.scrollY || window.pageYOffset || 0;
  const scrollX = window.scrollX || window.pageXOffset || 0;

  const seenElements = new Set<HTMLElement>();
  const elementToId = new Map<HTMLElement, string>();
  const rawTargets: RawTarget[] = [];

  const registerTarget = (
    id: string,
    element: HTMLElement | null,
    role: BlueprintRole,
    action: SwarmActionType,
    teamRole: AgentSpecialty,
    groupKey: string | null = null,
    explicitParentId?: string,
    guideAxis?: 'x' | 'y',
  ) => {
    if (!element || seenElements.has(element)) return;
    const rect = element.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    seenElements.add(element);
    elementToId.set(element, id);
    rawTargets.push({
      id,
      element,
      role,
      action,
      teamRole,
      groupKey,
      explicitParentId,
      allowEarlyChildren: EARLY_CHILD_CONTAINERS.has(id),
      guideAxis,
    });
  };

  // 1. Register primary [data-swarm-id] landmark elements
  const primaryNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-swarm-id]'));
  for (const el of primaryNodes) {
    const id = el.getAttribute('data-swarm-id');
    if (!id) continue;
    const roleAttr = (el.getAttribute('data-swarm-role') || 'box') as BlueprintRole;
    const action = choosePrimaryAction(id, roleAttr);
    const teamRole = choosePrimaryTeamRole(id, action);
    const guideAxis: 'x' | 'y' | undefined =
      id === 'hero-name' ||
      id === 'about-header' ||
      id === 'skills-header' ||
      id === 'flagships-header' ||
      id === 'matrix-header'
        ? 'x'
        : id === 'flagship-ledger' ||
            id === 'matrix-sys-01' ||
            id === 'contact-eyebrow' ||
            id.startsWith('divider-')
          ? 'y'
          : undefined;
    registerTarget(
      id,
      el,
      roleAttr,
      action,
      teamRole,
      roleAttr === 'group' ? getNamedGroupKey(id) : null,
      undefined,
      guideAxis,
    );
  }

  // 2. Register granular sub-elements with explicit team role ownership
  const expandContainer = (
    containerId: string,
    specs: Array<{
      selector: string;
      suffix: string;
      role: BlueprintRole;
      action: SwarmActionType | ((idx: number) => SwarmActionType);
      teamRole: AgentSpecialty | ((idx: number) => AgentSpecialty);
      group?: string;
      maxMatches?: number;
    }>,
  ) => {
    const container = document.querySelector<HTMLElement>(`[data-swarm-id="${containerId}"]`);
    if (!container) return;
    for (const spec of specs) {
      const allMatches = Array.from(container.querySelectorAll<HTMLElement>(spec.selector));
      const matches = spec.maxMatches ? allMatches.slice(0, spec.maxMatches) : allMatches;
      matches.forEach((el, idx) => {
        const act = typeof spec.action === 'function' ? spec.action(idx) : spec.action;
        const roleOwner =
          typeof spec.teamRole === 'function' ? spec.teamRole(idx) : spec.teamRole;
        registerTarget(
          `${containerId}__${spec.suffix}-${idx}`,
          el,
          spec.role,
          act,
          roleOwner,
          spec.group ?? null,
          containerId,
        );
      });
    }
  };

  expandContainer('nav-dock', [
    { selector: '.nav-brand', suffix: 'brand', role: 'text', action: 'type', teamRole: 'nav' },
    {
      selector: '.nav-link',
      suffix: 'link',
      role: 'group',
      action: (i) => (i === 0 ? 'click' : 'drag'),
      teamRole: 'nav',
      group: 'nav-link',
    },
    { selector: '.dock-status', suffix: 'status', role: 'text', action: 'type', teamRole: 'nav' },
    { selector: '.dock-rebuild-btn', suffix: 'rebuild', role: 'box', action: 'click', teamRole: 'nav' },
    { selector: '.dock-cta', suffix: 'cta', role: 'box', action: 'click', teamRole: 'nav' },
    { selector: '.dock-menu-btn', suffix: 'menu', role: 'box', action: 'click', teamRole: 'nav' },
  ]);

  expandContainer('hero-stats', [
    {
      selector: '.hero-stat-box',
      suffix: 'stat',
      role: 'group',
      action: (i) => (i === 0 ? 'click' : 'drag'),
      teamRole: (i) => (i === 0 ? 'act' : 'design'),
      group: 'hero-stat',
    },
  ]);

  expandContainer('hero-centerpiece', [
    { selector: '.cutout-status-badge', suffix: 'status', role: 'box', action: 'draw', teamRole: 'link' },
  ]);

  expandContainer('hero-tags', [
    {
      selector: '.hero-tech-pill',
      suffix: 'pill',
      role: 'group',
      action: (i) => (i === 0 ? 'click' : 'drag'),
      teamRole: (i) => (i === 0 ? 'act' : 'design'),
      group: 'hero-pill',
    },
  ]);

  for (const hudId of ['hud-1', 'hud-2', 'hud-3']) {
    expandContainer(hudId, [
      { selector: '.hud-card-top', suffix: 'top', role: 'box', action: 'draw', teamRole: 'link' },
      { selector: '.hud-title', suffix: 'title', role: 'text', action: 'type', teamRole: 'typo' },
      { selector: '.hud-desc', suffix: 'desc', role: 'text', action: 'type', teamRole: 'typo' },
    ]);
  }

  for (const headerId of ['about-header', 'skills-header', 'flagships-header', 'matrix-header']) {
    expandContainer(headerId, [
      { selector: '.section-eyebrow', suffix: 'eyebrow', role: 'text', action: 'type', teamRole: 'typo' },
      { selector: '.section-title, .skills-band-title', suffix: 'title', role: 'text', action: 'type', teamRole: 'typo' },
      { selector: '.section-subtitle', suffix: 'subtitle', role: 'text', action: 'type', teamRole: 'typo' },
    ]);
  }

  expandContainer('about-card', [
    { selector: '.about-paragraph', suffix: 'para', role: 'text', action: 'type', teamRole: 'typo' },
  ]);

  for (const pId of ['principle-01', 'principle-02', 'principle-03']) {
    expandContainer(pId, [
      { selector: '.principle-num', suffix: 'num', role: 'box', action: 'draw', teamRole: 'link' },
      { selector: '.principle-title', suffix: 'title', role: 'text', action: 'type', teamRole: 'typo' },
      { selector: '.principle-desc', suffix: 'desc', role: 'text', action: 'type', teamRole: 'typo' },
    ]);
  }

  for (let i = 1; i <= 4; i++) {
    const skillId = `skill-0${i}`;
    expandContainer(skillId, [
      { selector: '.skill-card-top', suffix: 'top', role: 'box', action: 'draw', teamRole: 'link' },
      { selector: '.skill-title', suffix: 'title', role: 'text', action: 'type', teamRole: 'typo' },
      { selector: '.skill-desc', suffix: 'desc', role: 'text', action: 'type', teamRole: 'typo' },
      {
        selector: '.skill-tags .tech-tag',
        suffix: 'tag',
        role: 'group',
        action: (idx) => (idx === 0 ? 'click' : 'drag'),
        teamRole: (idx) => (idx === 0 ? 'act' : 'design'),
        group: `${skillId}-tag`,
        maxMatches: 2,
      },
    ]);
  }

  expandContainer('flagship-primary', [
    { selector: '.flagship-top-row', suffix: 'top', role: 'box', action: 'draw', teamRole: 'link' },
    { selector: '.flagship-primary-title', suffix: 'title', role: 'text', action: 'type', teamRole: 'typo' },
    { selector: '.flagship-primary-desc', suffix: 'desc', role: 'text', action: 'type', teamRole: 'typo' },
  ]);

  expandContainer('flagship-metrics', [
    {
      selector: '.flagship-metric-box',
      suffix: 'metric',
      role: 'group',
      action: (i) => (i === 0 ? 'click' : 'drag'),
      teamRole: (i) => (i === 0 ? 'act' : 'design'),
      group: 'flagship-metric',
    },
  ]);

  expandContainer('flagship-explorer', [
    { selector: '.arch-explorer-header', suffix: 'head', role: 'text', action: 'type', teamRole: 'typo' },
    {
      selector: '.arch-tab-btn',
      suffix: 'tab',
      role: 'group',
      action: (i) => (i === 0 ? 'click' : 'drag'),
      teamRole: (i) => (i === 0 ? 'act' : 'design'),
      group: 'arch-tab',
    },
    { selector: '.arch-panel-eyebrow', suffix: 'eyebrow', role: 'text', action: 'type', teamRole: 'typo' },
    { selector: '.arch-panel-title', suffix: 'title', role: 'text', action: 'type', teamRole: 'typo' },
    { selector: '.arch-panel-desc', suffix: 'desc', role: 'text', action: 'type', teamRole: 'typo' },
    { selector: '.arch-panel .spec-list li', suffix: 'spec', role: 'text', action: 'type', teamRole: 'typo' },
    {
      selector: '.arch-panel-tags .tech-tag',
      suffix: 'tag',
      role: 'group',
      action: (i) => (i === 0 ? 'click' : 'drag'),
      teamRole: (i) => (i === 0 ? 'act' : 'design'),
      group: 'arch-tag',
    },
  ]);

  for (const subId of ['flagship-ledger', 'flagship-echolink', 'flagship-airwheel']) {
    expandContainer(subId, [
      { selector: '.subcard-head', suffix: 'head', role: 'box', action: 'draw', teamRole: 'link' },
      { selector: '.subcard-title', suffix: 'title', role: 'text', action: 'type', teamRole: 'typo' },
      { selector: '.subcard-desc', suffix: 'desc', role: 'text', action: 'type', teamRole: 'typo' },
      { selector: '.spec-list li', suffix: 'spec', role: 'text', action: 'type', teamRole: 'typo' },
      {
        selector: '.subcard-footer .tech-tag',
        suffix: 'tag',
        role: 'group',
        action: (i) => (i === 0 ? 'click' : 'drag'),
        teamRole: (i) => (i === 0 ? 'act' : 'design'),
        group: `${subId}-tag`,
        maxMatches: 2,
      },
    ]);
  }

  expandContainer('matrix-filters', [
    {
      selector: '.filter-pill',
      suffix: 'pill',
      role: 'group',
      action: (i) => (i === 0 ? 'click' : 'drag'),
      teamRole: (i) => (i === 0 ? 'act' : 'design'),
      group: 'matrix-filter',
    },
  ]);

  for (let i = 1; i <= 12; i++) {
    const sysId = `matrix-sys-${String(i).padStart(2, '0')}`;
    expandContainer(sysId, [
      { selector: '.bento-card-top', suffix: 'top', role: 'box', action: 'draw', teamRole: 'proj' },
      { selector: '.bento-title', suffix: 'title', role: 'text', action: 'type', teamRole: 'typo' },
      { selector: '.bento-desc', suffix: 'desc', role: 'text', action: 'type', teamRole: 'typo' },
      {
        selector: '.bento-footer .tech-tag',
        suffix: 'tag',
        role: 'group',
        action: (idx) => (idx === 0 ? 'click' : 'drag'),
        teamRole: (idx) => (idx === 0 ? 'act' : 'design'),
        group: `${sysId}-tag`,
        maxMatches: 2,
      },
    ]);
  }

  const archiveBtn = document.querySelector<HTMLElement>('.archive-toggle-btn');
  registerTarget('matrix-archive-btn', archiveBtn, 'box', 'click', 'act');

  expandContainer('contact-email-box', [
    { selector: '.email-address-text', suffix: 'addr', role: 'text', action: 'type', teamRole: 'typo' },
    { selector: '.copy-btn', suffix: 'btn', role: 'box', action: 'click', teamRole: 'act' },
  ]);

  expandContainer('contact-card', [
    {
      selector: '.social-pill',
      suffix: 'social',
      role: 'group',
      action: (i) => (i === 0 ? 'click' : 'drag'),
      teamRole: (i) => (i === 0 ? 'act' : 'design'),
      group: 'contact-social',
    },
    { selector: '.footer-meta p', suffix: 'colophon', role: 'text', action: 'type', teamRole: 'typo' },
  ]);

  // 3. Architectural CONNECT tasks linking related real DOM components across every section
  const byId = new Map(rawTargets.map((t) => [t.id, t]));
  const connectorPairs: Array<{ id: string; fromId: string; toId: string }> = [
    { id: 'connect-hero-brand', fromId: 'nav-dock', toId: 'hero-name' },
    { id: 'connect-hero-emblem', fromId: 'hero-name', toId: 'hero-centerpiece' },
    { id: 'connect-hero-hud', fromId: 'hero-centerpiece', toId: 'hud-1' },
    { id: 'connect-about-principles', fromId: 'principle-01', toId: 'principle-03' },
    { id: 'connect-about-skills', fromId: 'about-card', toId: 'skill-02' },
    { id: 'connect-flagship-arch', fromId: 'flagship-metrics', toId: 'flagship-explorer' },
    { id: 'connect-flagship-cards', fromId: 'flagship-explorer', toId: 'flagship-echolink' },
    { id: 'connect-matrix-grid', fromId: 'matrix-filters', toId: 'matrix-sys-02' },
    { id: 'connect-matrix-rows', fromId: 'matrix-sys-05', toId: 'matrix-sys-11' },
    { id: 'connect-matrix-archive', fromId: 'matrix-sys-11', toId: 'matrix-archive-btn' },
    { id: 'connect-contact-social', fromId: 'contact-email-box', toId: 'contact-card__social-0' },
  ];

  for (const pair of connectorPairs) {
    const fromTarget = byId.get(pair.fromId);
    const toTarget = byId.get(pair.toId);
    if (!fromTarget || !toTarget) continue;
    rawTargets.push({
      id: pair.id,
      element: toTarget.element,
      role: 'line',
      action: 'connect',
      teamRole: 'link',
      groupKey: null,
      explicitParentId: pair.toId,
      isVirtual: true,
      connectFromElement: fromTarget.element,
      connectToElement: toTarget.element,
    });
  }

  // 4. Resolve parent hierarchy & initial geometry
  const raw = rawTargets.map((target) => {
    const measureEl = target.isVirtual
      ? (target.connectToElement ?? target.element)
      : target.element;
    const rect = measureEl.getBoundingClientRect();
    const fixed = isElementFixed(measureEl);
    let parentId: string | null = target.explicitParentId ?? null;
    if (!parentId && !target.isVirtual) {
      let cur = target.element.parentElement;
      while (cur && cur !== document.body) {
        const found = elementToId.get(cur);
        if (found && found !== target.id) {
          parentId = found;
          break;
        }
        cur = cur.parentElement;
      }
    }
    const charCount =
      target.action === 'type' ? (target.element.textContent ?? '').trim().length : undefined;

    return {
      ...target,
      parentId,
      isFixed: fixed,
      charCount,
      vpX: rect.left,
      vpY: rect.top,
      width: rect.width,
      height: rect.height,
      docX: Math.round(rect.left + (fixed ? 0 : scrollX)),
      docY: Math.round(rect.top + (fixed ? 0 : scrollY)),
    };
  });

  const parentIdsWithChildren = new Set<string>();
  for (const item of raw) {
    if (item.parentId && !item.isVirtual) parentIdsWithChildren.add(item.parentId);
  }

  raw.sort((a, b) => {
    if (a.isFixed !== b.isFixed) return a.isFixed ? -1 : 1;
    const dy = a.docY - b.docY;
    if (Math.abs(dy) > 14) return dy;
    return a.docX - b.docX;
  });

  const groupMasters = new Map<
    string,
    { id: string; docX: number; docY: number; width: number; height: number }
  >();
  const tasks: BlueprintTask[] = [];

  for (const item of raw) {
    let groupMasterId: string | undefined;
    let spacingLabel: string | undefined;

    if (item.role === 'group' && item.groupKey) {
      const master = groupMasters.get(item.groupKey);
      if (!master) {
        groupMasters.set(item.groupKey, {
          id: item.id,
          docX: item.docX,
          docY: item.docY,
          width: item.width,
          height: item.height,
        });
      } else {
        groupMasterId = master.id;
        const gapY = Math.max(0, item.docY - (master.docY + master.height));
        const gapX = Math.max(0, item.docX - (master.docX + master.width));
        const gap = gapY > 4 ? gapY : gapX;
        if (gap > 2 && gap < 260) {
          spacingLabel = `${Math.round(gap)}px`;
        }
      }
    }

    const isContainer = parentIdsWithChildren.has(item.id);
    // Medium-speed choreography timings:
    // Typing: ~42ms/char (capped cleanly for multi-sentence descriptions)
    // Placement / alignment / draw: 480-950ms
    const typeDuration = Math.min(
      1.45,
      Math.max(0.42, (item.charCount ?? Math.round(item.width * 0.08)) * 0.042),
    );
    const durationByAction: Record<SwarmActionType, number> = {
      type: isContainer ? 0.5 : typeDuration,
      draw: item.id === 'hero-wordmark' ? 1.0 : 0.6,
      drag: 0.54,
      align: 0.54,
      resize: isContainer ? 0.5 : item.role === 'media' ? 0.74 : 0.58,
      click: 0.4,
      connect: 0.74,
    };

    const dragOffset =
      item.action === 'drag'
        ? {
            dx: (item.docX % 2 === 0 ? -1 : 1) * 28,
            dy: 16,
          }
        : item.action === 'align'
          ? {
              dx: item.guideAxis === 'x' ? 20 : 0,
              dy: item.guideAxis === 'y' ? 14 : 0,
            }
          : undefined;

    tasks.push({
      id: item.id,
      element: item.element,
      parentId: item.parentId,
      allowEarlyChildren: item.allowEarlyChildren,
      isFixed: item.isFixed,
      isVirtual: item.isVirtual,
      action: item.action,
      role: item.role,
      teamRole: item.teamRole,
      charCount: item.charCount,
      vpX: item.vpX,
      vpY: item.vpY,
      width: item.width,
      height: item.height,
      docX: item.docX,
      docY: item.docY,
      groupMasterId,
      spacingLabel,
      guideAxis: item.guideAxis,
      dragOffset,
      connectFromElement: item.connectFromElement,
      connectToElement: item.connectToElement,
      duration: durationByAction[item.action],
      progress: 0,
      state: 'pending',
      assignedAgentId: null,
    });
  }

  return tasks;
}
