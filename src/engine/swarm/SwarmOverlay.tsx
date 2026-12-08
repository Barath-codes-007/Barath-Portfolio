import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { PROFILE } from '../../data/profile';
import { SwarmAudio } from './audio';
import { compileSwarmBlueprint, measureTaskRect } from './blueprint';
import {
  clampViewportX,
  clampViewportY,
  createCursorAgents,
  renderCursorGlyph,
  scoreTaskForAgent,
  stepFlockAgent,
  stepStageAgent,
} from './cursors';
import {
  beginTypingSession,
  restoreTypingSession,
  type TypingSession,
  updateTypingSession,
} from './textTyper';
import type { BlueprintTask, ClickRipple, CursorAgent, SwarmPhase } from './types';
import './SwarmOverlay.css';

interface SwarmOverlayProps {
  onFinish: () => void;
}

interface OverlayRenderSnapshot {
  phase: SwarmPhase;
  agents: CursorAgent[];
  buildingTasks: BlueprintTask[];
  ripples: ClickRipple[];
  taskById: Map<string, BlueprintTask>;
  completedCount: number;
  totalCount: number;
  elapsedSec: number;
  scrollY: number;
  vw: number;
  vh: number;
}

function isTaskEligibleInViewport(
  task: BlueprintTask,
  vw: number,
  vh: number,
  atBottom: boolean,
  taskById: Map<string, BlueprintTask>,
): boolean {
  if (task.state !== 'pending') return false;
  if (task.parentId) {
    const parent = taskById.get(task.parentId);
    if (parent && parent.state !== 'done') {
      const parentReadyEarly =
        parent.allowEarlyChildren && parent.state === 'building' && parent.progress >= 0.4;
      if (!parentReadyEarly) return false;
    }
  }

  if (task.vpX + task.width < 4 || task.vpX > vw - 4) return false;
  if (atBottom) return true;
  if (task.vpY >= vh - 32 || task.vpY + task.height <= 4) return false;

  const visTop = Math.max(0, task.vpY);
  const visBot = Math.min(vh, task.vpY + task.height);
  const visibleH = Math.max(0, visBot - visTop);

  if (task.height <= vh * 0.45) {
    return task.vpY + task.height <= vh - 8 || visibleH / task.height >= 0.78;
  }

  return task.vpY <= vh * 0.8;
}

function getActionEntryPoint(
  task: BlueprintTask,
  vw: number,
  vh: number,
): { x: number; y: number } {
  if (task.action === 'click') {
    return {
      x: clampViewportX(task.vpX + task.width * 0.5, vw),
      y: clampViewportY(task.vpY + task.height * 0.5, vh),
    };
  }
  if (task.action === 'connect' && task.connectFromElement) {
    const r = task.connectFromElement.getBoundingClientRect();
    return {
      x: clampViewportX(r.left + r.width * 0.5, vw),
      y: clampViewportY(r.top + r.height * 0.5, vh),
    };
  }
  if (task.action === 'drag' && task.dragOffset) {
    return {
      x: clampViewportX(task.vpX + task.dragOffset.dx, vw),
      y: clampViewportY(task.vpY + task.dragOffset.dy, vh),
    };
  }
  return {
    x: clampViewportX(task.vpX, vw),
    y: clampViewportY(task.vpY, vh),
  };
}

export function SwarmOverlay({ onFinish }: SwarmOverlayProps) {
  const [phase, setPhase] = useState<SwarmPhase>('intro');
  const [touring, setTouring] = useState(true);
  const [speed, setSpeed] = useState<1 | 2 | 3>(1);
  const [soundOn, setSoundOn] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [agentCount, setAgentCount] = useState(12);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [replayNonce, setReplayNonce] = useState(0);
  const [snapshot, setSnapshot] = useState<OverlayRenderSnapshot | null>(null);

  const audioRef = useRef<SwarmAudio | null>(null);
  const touringRef = useRef(touring);
  const speedRef = useRef(speed);
  const phaseRef = useRef<SwarmPhase>('intro');
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    touringRef.current = touring;
  }, [touring]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new SwarmAudio();
    }
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let rafId: number | null = null;
    let exitTimerId: number | null = null;
    let tasks: BlueprintTask[] = [];
    let taskById = new Map<string, BlueprintTask>();
    let agents: CursorAgent[] = [];
    const typingSessions = new Map<string, TypingSession>();
    const appliedTransforms = new Map<string, { el: HTMLElement; dx: number; dy: number }>();
    const clickedFlags = new Set<string>();
    const ripples: ClickRipple[] = [];

    let startTime = 0;
    let buildStartTime = 0;
    let finishedElapsedSec = 0;
    let lastTs = 0;
    let pointerActive = false;
    let mouseX = window.innerWidth * 0.5;
    let mouseY = window.innerHeight * 0.5;
    let scrollGlide: {
      fromY: number;
      toY: number;
      elapsed: number;
      duration: number;
    } | null = null;

    const prevScrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'auto';
    document.documentElement.classList.remove('has-custom-cursor');
    document.body.classList.add('is-swarm-building');
    phaseRef.current = 'intro';

    const isMobile = window.innerWidth <= 768;
    const targetAgentCount = isMobile ? 8 : 12;
    setAgentCount(targetAgentCount);
    setPhase('intro');

    const cleanupDomEffects = () => {
      for (const session of typingSessions.values()) {
        restoreTypingSession(session);
      }
      typingSessions.clear();

      for (const entry of appliedTransforms.values()) {
        entry.el.style.transform = '';
      }
      appliedTransforms.clear();

      const wordmarkText = document.querySelector<SVGTextElement>('.hero-wordmark-svg text');
      if (wordmarkText) {
        wordmarkText.style.strokeDasharray = '';
        wordmarkText.style.strokeDashoffset = '';
        wordmarkText.style.fillOpacity = '';
      }

      for (const t of tasks) {
        if (!t.isVirtual) {
          t.element.removeAttribute('data-swarm-state');
          t.element.style.clipPath = '';
          t.element.style.transform = '';
        }
      }
      const leftover = document.querySelectorAll<HTMLElement>('[data-swarm-state]');
      for (const el of leftover) {
        el.removeAttribute('data-swarm-state');
        el.style.clipPath = '';
        el.style.transform = '';
      }
    };

    const pointerMoveHandler = (e: PointerEvent) => {
      pointerActive = true;
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const interruptTour = () => {
      scrollGlide = null;
      if (touringRef.current) {
        setTouring(false);
      }
    };

    const triggerExit = (immediate = false) => {
      if (phaseRef.current === 'exiting') return;
      phaseRef.current = 'exiting';
      setPhase('exiting');
      cleanupDomEffects();

      if (!immediate) {
        const cx = window.innerWidth * 0.5;
        const cy = window.innerHeight * 0.5;
        for (const agent of agents) {
          agent.mode = 'disperse';
          const angle = Math.atan2(agent.y - cy, agent.x - cx);
          agent.vx = Math.cos(angle) * 1400;
          agent.vy = Math.sin(angle) * 1400;
        }
      }

      if (exitTimerId !== null) {
        window.clearTimeout(exitTimerId);
      }
      exitTimerId = window.setTimeout(
        () => {
          if (!cancelled) onFinishRef.current();
        },
        immediate ? 240 : 620,
      );
    };

    const keyDownHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        triggerExit(true);
        return;
      }
      if (
        (e.key === 'm' || e.key === 'M') &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey
      ) {
        const unmuted = audioRef.current?.unlockAndToggle() ?? false;
        setSoundOn(unmuted);
        return;
      }
      if (
        ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)
      ) {
        interruptTour();
      }
    };

    const onControlEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ action: string }>).detail;
      if (detail.action === 'go-live') triggerExit(false);
      if (detail.action === 'close') triggerExit(true);
    };

    const syncViewportLayout = () => {
      for (const task of tasks) {
        const applied = appliedTransforms.get(task.id);
        measureTaskRect(task, applied);
      }
    };

    window.addEventListener('barath-swarm-control', onControlEvent);
    window.addEventListener('pointermove', pointerMoveHandler, { passive: true });
    window.addEventListener('wheel', interruptTour, { passive: true });
    window.addEventListener('touchstart', interruptTour, { passive: true });
    window.addEventListener('keydown', keyDownHandler);
    window.addEventListener('resize', syncViewportLayout, { passive: true });
    window.visualViewport?.addEventListener('resize', syncViewportLayout);

    const boot = async () => {
      if (document.fonts && document.fonts.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => window.setTimeout(resolve, 1200)),
        ]);
      }
      if (cancelled) return;

      window.scrollTo({ top: 0, behavior: 'auto' });
      await new Promise<void>((resolve) => {
        window.requestAnimationFrame(() => resolve());
      });
      if (cancelled) return;

      tasks = compileSwarmBlueprint();
      taskById = new Map(tasks.map((t) => [t.id, t]));
      for (const task of tasks) {
        if (!task.isVirtual) {
          task.element.setAttribute('data-swarm-state', 'hidden');
        }
      }
      setTotalCount(tasks.length);
      setCompletedCount(0);
      setElapsedSec(0);

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      agents = createCursorAgents(targetAgentCount, vw, vh);
      phaseRef.current = 'intro';
      setPhase('intro');
      startTime = performance.now();
      lastTs = startTime;

      const completeTask = (task: BlueprintTask, agent: CursorAgent) => {
        const activeTyping = typingSessions.get(task.id);
        if (activeTyping) {
          restoreTypingSession(activeTyping);
          typingSessions.delete(task.id);
        }

        if (appliedTransforms.has(task.id)) {
          const entry = appliedTransforms.get(task.id);
          if (entry) entry.el.style.transform = '';
          appliedTransforms.delete(task.id);
        }

        if (task.id === 'hero-wordmark') {
          const textEl = task.element.querySelector<SVGTextElement>('text');
          if (textEl) {
            textEl.style.strokeDasharray = '';
            textEl.style.strokeDashoffset = '';
            textEl.style.fillOpacity = '';
          }
        }

        if (!task.isVirtual) {
          task.element.setAttribute('data-swarm-state', 'revealed');
          task.element.style.clipPath = '';
          task.element.style.transform = '';
        }

        task.state = 'done';
        task.progress = 1;

        const doneCount = tasks.filter((t) => t.state === 'done').length;
        setCompletedCount(doneCount);
        audioRef.current?.playBoxComplete(doneCount);

        agent.tasksCompleted += 1;
        agent.mode = 'pause';
        agent.pauseRemaining =
          0.25 + ((agent.id * 43 + agent.tasksCompleted * 29) % 21) * 0.01;
        agent.tool = 'arrow';
        agent.taskId = null;
      };

      const step = (now: number) => {
        if (cancelled) return;
        const rawDt = Math.min((now - lastTs) / 1000, 0.05);
        lastTs = now;
        const tempo = speedRef.current;
        const dt = rawDt * tempo;

        const curVw = window.innerWidth;
        const curVh = window.innerHeight;
        const scrollY = window.scrollY || window.pageYOffset || 0;
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - curVh);
        const atBottom = scrollY >= maxScroll - 2;
        const totalElapsed = (now - startTime) / 1000;

        // Advance active click ripples
        for (let i = ripples.length - 1; i >= 0; i--) {
          ripples[i].progress += rawDt * 2.6;
          if (ripples[i].progress >= 1) {
            ripples.splice(i, 1);
          }
        }

        if (phaseRef.current === 'intro') {
          const targetX = pointerActive ? mouseX : curVw * 0.5;
          const targetY = pointerActive ? mouseY : curVh * 0.5;
          for (const agent of agents) {
            stepFlockAgent(agent, agents, targetX, targetY, pointerActive, rawDt, curVw, curVh);
          }

          if (totalElapsed >= 1.0) {
            phaseRef.current = 'building';
            setPhase('building');
            buildStartTime = now;
            for (const agent of agents) {
              agent.mode = agent.staggerRemaining > 0 ? 'stagger' : 'staging';
            }
          }
        } else if (phaseRef.current === 'building') {
          // 1. Read-phase: update live viewport coordinates before mutations
          for (const task of tasks) {
            if (task.state !== 'done' || task.role === 'group') {
              const applied = appliedTransforms.get(task.id);
              const valid = measureTaskRect(task, applied);
              if (!valid && task.state !== 'done') {
                const owner =
                  task.assignedAgentId !== null ? agents[task.assignedAgentId] : undefined;
                if (owner && owner.taskId === task.id) {
                  completeTask(task, owner);
                } else {
                  if (!task.isVirtual) {
                    task.element.setAttribute('data-swarm-state', 'revealed');
                  }
                  task.state = 'done';
                  task.progress = 1;
                }
              }
            }
          }

          const eligiblePending = tasks.filter((t) =>
            isTaskEligibleInViewport(t, curVw, curVh, atBottom, taskById),
          );

          // 2. Step each independent cursor controller
          for (const agent of agents) {
            if (agent.press > 0) {
              agent.press = Math.max(0, agent.press - rawDt * 6);
            }

            if (agent.mode === 'stagger') {
              agent.staggerRemaining -= dt;
              const targetX = pointerActive ? mouseX : curVw * 0.5;
              const targetY = pointerActive ? mouseY : curVh * 0.5;
              stepFlockAgent(agent, agents, targetX, targetY, pointerActive, rawDt, curVw, curVh);
              if (agent.staggerRemaining <= 0) {
                agent.staggerRemaining = 0;
                agent.mode = 'staging';
              } else {
                continue;
              }
            }

            if (agent.mode === 'pause') {
              agent.pauseRemaining -= dt;
              agent.rotation *= 0.85;
              if (agent.pauseRemaining <= 0) {
                agent.pauseRemaining = 0;
                agent.mode = 'staging';
              } else {
                continue;
              }
            }

            if (agent.mode === 'staging' || (agent.mode !== 'disperse' && !agent.taskId)) {
              if (eligiblePending.length > 0) {
                let bestIdx = 0;
                let bestScore = Infinity;
                for (let i = 0; i < eligiblePending.length; i++) {
                  const cand = eligiblePending[i];
                  const score = scoreTaskForAgent(agent, cand, agents);
                  if (score < bestScore) {
                    bestScore = score;
                    bestIdx = i;
                  }
                }
                const nextTask = eligiblePending.splice(bestIdx, 1)[0];
                nextTask.state = 'traveling';
                nextTask.assignedAgentId = agent.id;
                agent.taskId = nextTask.id;
                agent.mode = 'travel';

                const entry = getActionEntryPoint(nextTask, curVw, curVh);
                const dist = Math.hypot(entry.x - agent.x, entry.y - agent.y);
                const baseTravel = Math.min(1.08, Math.max(0.68, 0.62 + dist * 0.0007));
                const duration = baseTravel / agent.speedFactor;
                agent.targetX = entry.x;
                agent.targetY = entry.y;
                agent.travel = {
                  fromX: agent.x,
                  fromY: agent.y,
                  elapsed: 0,
                  duration,
                  bend: (agent.id % 2 === 0 ? 1 : -1) * Math.min(52, dist * 0.16),
                };
              } else {
                const nextFrontier = tasks.find((t) => t.state === 'pending');
                const anchorX = nextFrontier
                  ? clampViewportX(
                      nextFrontier.vpX + Math.min(nextFrontier.width * 0.45, curVw * 0.35),
                      curVw,
                    )
                  : curVw * 0.5;
                const anchorY = nextFrontier
                  ? clampViewportY(
                      Math.min(curVh * 0.78, Math.max(curVh * 0.22, nextFrontier.vpY)),
                      curVh,
                    )
                  : curVh * 0.5;
                stepStageAgent(agent, agents, anchorX, anchorY, rawDt, curVw, curVh);
              }
            }

            if (agent.mode === 'travel' && agent.travel && agent.taskId) {
              const task = taskById.get(agent.taskId);
              if (!task || task.state === 'done') {
                agent.mode = 'staging';
                agent.taskId = null;
                agent.travel = undefined;
                continue;
              }
              agent.travel.elapsed += dt;
              const u = Math.min(1, agent.travel.elapsed / agent.travel.duration);
              const eased = 1 - Math.pow(1 - u, 3);
              const entry = getActionEntryPoint(task, curVw, curVh);
              agent.targetX = entry.x;
              agent.targetY = entry.y;

              const dx = entry.x - agent.travel.fromX;
              const dy = entry.y - agent.travel.fromY;
              const len = Math.hypot(dx, dy) || 1;
              const perpX = -dy / len;
              const perpY = dx / len;
              const arc = Math.sin(Math.PI * eased) * agent.travel.bend;

              agent.x = clampViewportX(agent.travel.fromX + dx * eased + perpX * arc, curVw);
              agent.y = clampViewportY(agent.travel.fromY + dy * eased + perpY * arc, curVh);
              agent.rotation = 0;

              if (u >= 1) {
                agent.mode = 'build';
                task.state = 'building';
                agent.press = 1;
                agent.travel = undefined;

                if (task.action === 'type') {
                  agent.tool = 'ibeam';
                  if (!typingSessions.has(task.id)) {
                    const session = beginTypingSession(task.element);
                    typingSessions.set(task.id, session);
                    task.element.setAttribute('data-swarm-state', 'revealed');
                    updateTypingSession(session, 0);
                  }
                } else if (task.action === 'draw' || task.action === 'connect') {
                  agent.tool = 'pen';
                } else if (task.action === 'align') {
                  agent.tool = task.guideAxis === 'y' ? 'ns' : 'ew';
                } else if (task.action === 'drag') {
                  agent.tool = task.groupMasterId ? 'dup' : 'arrow';
                } else if (task.action === 'click') {
                  agent.tool = 'arrow';
                } else {
                  agent.tool = 'cross';
                }
              }
            } else if (agent.mode === 'build' && agent.taskId) {
              const task = taskById.get(agent.taskId);
              if (!task) {
                agent.mode = 'staging';
                agent.taskId = null;
                continue;
              }

              task.progress = Math.min(1, task.progress + dt / task.duration);
              const p = task.progress;
              const eased = 1 - Math.pow(1 - p, 3);

              if (task.action === 'type') {
                agent.tool = 'ibeam';
                const session = typingSessions.get(task.id);
                if (session && session.totalChars > 0) {
                  const caret = updateTypingSession(session, p);
                  task.caretX = caret.caretX;
                  task.caretY = caret.caretY;
                  task.caretH = caret.caretH;
                  agent.x = clampViewportX(caret.caretX + 8, curVw);
                  agent.y = clampViewportY(caret.caretY + caret.caretH * 0.5, curVh);
                  if (caret.typedNewChar) {
                    audioRef.current?.playTick();
                  }
                } else {
                  agent.x = clampViewportX(task.vpX + task.width * p, curVw);
                  agent.y = clampViewportY(task.vpY + task.height * 0.5, curVh);
                }
              } else if (task.action === 'draw') {
                agent.tool = 'pen';
                if (task.id === 'hero-wordmark') {
                  task.element.setAttribute('data-swarm-state', 'revealed');
                  const textEl = task.element.querySelector<SVGTextElement>('text');
                  if (textEl) {
                    textEl.style.strokeDasharray = '3200';
                    textEl.style.strokeDashoffset = `${((1 - eased) * 3200).toFixed(1)}`;
                    textEl.style.fillOpacity = `${Math.max(0, (p - 0.55) / 0.45).toFixed(2)}`;
                  }
                } else if (p >= 0.72) {
                  task.element.setAttribute('data-swarm-state', 'revealed');
                }
                agent.x = clampViewportX(task.vpX + task.width * eased, curVw);
                agent.y = clampViewportY(
                  task.vpY + task.height * 0.5 + Math.sin(p * Math.PI * 3) * Math.min(8, task.height * 0.2),
                  curVh,
                );
              } else if (task.action === 'drag') {
                agent.tool = task.groupMasterId ? 'dup' : 'arrow';
                task.element.setAttribute('data-swarm-state', 'revealed');
                const off = task.dragOffset ?? { dx: 24, dy: 14 };
                const curDx = off.dx * (1 - eased);
                const curDy = off.dy * (1 - eased);
                const curScale = 0.96 + 0.04 * eased;
                task.element.style.transform = `translate3d(${curDx.toFixed(1)}px, ${curDy.toFixed(
                  1,
                )}px, 0) scale(${curScale.toFixed(3)})`;
                appliedTransforms.set(task.id, { el: task.element, dx: curDx, dy: curDy });
                agent.x = clampViewportX(task.vpX + curDx + Math.min(18, task.width * 0.2), curVw);
                agent.y = clampViewportY(task.vpY + curDy + Math.min(14, task.height * 0.25), curVh);
              } else if (task.action === 'align') {
                agent.tool = task.guideAxis === 'y' ? 'ns' : 'ew';
                task.element.setAttribute('data-swarm-state', 'revealed');
                const off = task.dragOffset ?? { dx: 18, dy: 0 };
                const snapP = Math.min(1, p * 1.25);
                const snapEased = 1 - Math.pow(1 - snapP, 3);
                const curDx = off.dx * (1 - snapEased);
                const curDy = off.dy * (1 - snapEased);
                task.element.style.transform = `translate3d(${curDx.toFixed(1)}px, ${curDy.toFixed(
                  1,
                )}px, 0)`;
                appliedTransforms.set(task.id, { el: task.element, dx: curDx, dy: curDy });
                agent.x = clampViewportX(
                  task.guideAxis === 'x' ? task.vpX : task.vpX + task.width * eased,
                  curVw,
                );
                agent.y = clampViewportY(
                  task.guideAxis === 'y' ? task.vpY : task.vpY + task.height * eased,
                  curVh,
                );
              } else if (task.action === 'click') {
                agent.tool = 'arrow';
                const cx = clampViewportX(task.vpX + task.width * 0.5, curVw);
                const cy = clampViewportY(task.vpY + task.height * 0.5, curVh);
                agent.x = cx;
                agent.y = cy;
                if (p >= 0.22 && !clickedFlags.has(task.id)) {
                  clickedFlags.add(task.id);
                  agent.press = 1;
                  ripples.push({
                    id: `${task.id}-${now}`,
                    x: cx,
                    y: cy,
                    color: agent.color,
                    progress: 0,
                  });
                  task.element.setAttribute('data-swarm-state', 'revealed');
                }
                const pulseScale =
                  p >= 0.22 && p <= 0.58
                    ? 1 - Math.sin(((p - 0.22) / 0.36) * Math.PI) * 0.04
                    : 1;
                task.element.style.transform = `scale(${pulseScale.toFixed(3)})`;
              } else if (task.action === 'connect') {
                agent.tool = 'pen';
                const fromR = task.connectFromElement?.getBoundingClientRect();
                const toR = task.connectToElement?.getBoundingClientRect();
                if (fromR && toR) {
                  const sx = fromR.left + fromR.width * 0.5;
                  const sy = fromR.top + fromR.height * 0.5;
                  const tx = toR.left + toR.width * 0.5;
                  const ty = toR.top + toR.height * 0.5;
                  agent.x = clampViewportX(sx + (tx - sx) * eased, curVw);
                  agent.y = clampViewportY(sy + (ty - sy) * eased, curVh);
                }
              } else {
                // 'resize'
                agent.tool = 'cross';
                const drawStartY = Math.max(6, task.vpY);
                const drawEndY = Math.min(curVh - 24, task.vpY + task.height);
                const effectiveEndY = Math.max(drawStartY, drawEndY);
                agent.x = clampViewportX(task.vpX + task.width * p, curVw);
                agent.y = clampViewportY(drawStartY + (effectiveEndY - drawStartY) * p, curVh);
                if (p >= 0.74) {
                  task.element.setAttribute('data-swarm-state', 'revealed');
                }
              }

              agent.targetX = agent.x;
              agent.targetY = agent.y;

              if (p >= 1) {
                completeTask(task, agent);
              }
            }
          }

          // 3. Coordinated Auto-Touring section glide (500–800ms smooth transitions)
          const remaining = tasks.filter((t) => t.state !== 'done');
          if (touringRef.current && remaining.length > 0 && scrollY < maxScroll) {
            if (scrollGlide) {
              scrollGlide.elapsed += dt;
              const u = Math.min(1, scrollGlide.elapsed / scrollGlide.duration);
              const eased = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
              const nextTop =
                scrollGlide.fromY + (scrollGlide.toY - scrollGlide.fromY) * eased;
              window.scrollTo({
                top: nextTop,
                behavior: 'auto',
              });
              syncViewportLayout();
              if (u >= 1) {
                scrollGlide = null;
              }
            } else {
              // Wait until every currently eligible task and its active parent/child wave finish
              // before smoothly gliding down to the next section band.
              const activeInFlight = tasks.filter(
                (t) => t.state === 'traveling' || t.state === 'building',
              ).length;
              const pendingNowEligible = tasks.filter((t) =>
                isTaskEligibleInViewport(t, curVw, curVh, false, taskById),
              ).length;

              if (pendingNowEligible === 0 && activeInFlight === 0) {
                const stepSize = Math.max(260, Math.round(curVh * 0.52));
                const targetY = Math.min(maxScroll, scrollY + stepSize);
                if (targetY > scrollY + 2) {
                  scrollGlide = {
                    fromY: scrollY,
                    toY: targetY,
                    elapsed: 0,
                    duration: 0.62,
                  };
                }
              }
            }
          } else {
            scrollGlide = null;
          }

          if (remaining.length === 0) {
            phaseRef.current = 'complete';
            setPhase('complete');
            finishedElapsedSec = Number(((now - buildStartTime) / 1000).toFixed(1));
            setElapsedSec(finishedElapsedSec);
            setCompletedCount(tasks.length);
            for (const agent of agents) {
              agent.mode = 'complete';
              agent.tool = 'arrow';
              agent.taskId = null;
            }
            audioRef.current?.playFinale();
          }
        } else if (phaseRef.current === 'complete') {
          const idleX = pointerActive
            ? mouseX
            : curVw * (0.5 + 0.26 * Math.sin(totalElapsed * 0.55));
          const idleY = pointerActive
            ? mouseY
            : curVh * (0.5 + 0.22 * Math.sin(totalElapsed * 0.8 + 1));
          for (const agent of agents) {
            stepFlockAgent(agent, agents, idleX, idleY, pointerActive, rawDt, curVw, curVh);
          }
        } else if (phaseRef.current === 'exiting') {
          for (const agent of agents) {
            agent.x += agent.vx * rawDt;
            agent.y += agent.vy * rawDt;
          }
        }

        const doneCount = tasks.filter((t) => t.state === 'done').length;
        setSnapshot({
          phase: phaseRef.current,
          agents: agents.map((a) => ({ ...a })),
          buildingTasks: tasks.filter((t) => t.state === 'building').map((t) => ({ ...t })),
          ripples: ripples.map((r) => ({ ...r })),
          taskById,
          completedCount: doneCount,
          totalCount: tasks.length,
          elapsedSec: finishedElapsedSec,
          scrollY: window.scrollY || window.pageYOffset || 0,
          vw: curVw,
          vh: curVh,
        });

        rafId = window.requestAnimationFrame(step);
      };

      rafId = window.requestAnimationFrame(step);
    };

    void boot();

    return () => {
      cancelled = true;
      document.body.classList.remove('is-swarm-building');
      document.documentElement.style.scrollBehavior = prevScrollBehavior;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (exitTimerId !== null) window.clearTimeout(exitTimerId);
      cleanupDomEffects();
      window.removeEventListener('barath-swarm-control', onControlEvent);
      window.removeEventListener('pointermove', pointerMoveHandler);
      window.removeEventListener('wheel', interruptTour);
      window.removeEventListener('touchstart', interruptTour);
      window.removeEventListener('keydown', keyDownHandler);
      window.removeEventListener('resize', syncViewportLayout);
      window.visualViewport?.removeEventListener('resize', syncViewportLayout);
    };
  }, [replayNonce]);

  const progressPct =
    totalCount > 0 ? Math.min(100, Math.round((completedCount / totalCount) * 100)) : 0;

  const cycleSpeed = () => {
    setSpeed((prev) => (prev === 1 ? 2 : prev === 2 ? 3 : 1));
  };

  const handleToggleSound = () => {
    const unmuted = audioRef.current?.unlockAndToggle() ?? false;
    setSoundOn(unmuted);
  };

  const handleReplay = () => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setTouring(true);
    setReplayNonce((n) => n + 1);
  };

  const dispatchControl = (action: 'go-live' | 'close') => {
    window.dispatchEvent(new CustomEvent('barath-swarm-control', { detail: { action } }));
  };

  const showRulers = phase === 'building';

  return (
    <div
      className={`swarm-overlay swarm-phase--${phase}`}
      role="region"
      aria-label="Interactive page construction sequence"
    >
      {/* Solid #050505 Intro Backdrop */}
      <div className={`swarm-intro-backdrop ${phase !== 'intro' ? 'is-gone' : ''}`}>
        <div className="swarm-intro-monogram" aria-hidden="true">
          <span>{PROFILE.monogram}</span>
        </div>
      </div>

      {/* Architectural 20px Rulers during construction */}
      {showRulers && snapshot && (
        <>
          <div className="swarm-ruler-top" aria-hidden="true">
            {Array.from({ length: Math.ceil(snapshot.vw / 100) }).map((_, idx) => (
              <span
                key={idx}
                className="ruler-tick-x"
                style={{ left: `${idx * 100}px` }}
              >
                {idx * 100}
              </span>
            ))}
          </div>
          <div className="swarm-ruler-left" aria-hidden="true">
            {Array.from({ length: Math.ceil(snapshot.vh / 100) }).map((_, idx) => (
              <span
                key={idx}
                className="ruler-tick-y"
                style={{ top: `${idx * 100}px` }}
              >
                {Math.round(snapshot.scrollY + idx * 100)}
              </span>
            ))}
          </div>
        </>
      )}

      {/* Vector Blueprint Overlay (Viewport-aligned SVG) */}
      {snapshot && (
        <svg
          className="swarm-svg-overlay"
          viewBox={`0 0 ${snapshot.vw} ${snapshot.vh}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {/* Click Ripples */}
          {snapshot.ripples.map((r) => (
            <circle
              key={r.id}
              cx={r.x}
              cy={r.y}
              r={4 + r.progress * 20}
              fill="none"
              stroke={r.color}
              strokeWidth="1.6"
              strokeOpacity={(1 - r.progress).toFixed(2)}
            />
          ))}

          {snapshot.buildingTasks.map((task) => {
            const vpX = task.vpX;
            const vpY = task.vpY;
            const p = task.progress;
            const eased = 1 - Math.pow(1 - p, 3);

            // 1. CONNECT: Animated architectural path between two real DOM nodes
            if (task.action === 'connect' && task.connectFromElement && task.connectToElement) {
              const fromR = task.connectFromElement.getBoundingClientRect();
              const toR = task.connectToElement.getBoundingClientRect();
              const x1 = fromR.left + fromR.width * 0.5;
              const y1 = fromR.top + fromR.height * 0.5;
              const x2 = toR.left + toR.width * 0.5;
              const y2 = toR.top + toR.height * 0.5;
              const cx = x1 + (x2 - x1) * eased;
              const cy = y1 + (y2 - y1) * eased;
              return (
                <g key={task.id}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={cx}
                    y2={cy}
                    stroke="#ef4444"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                    strokeOpacity="0.85"
                  />
                  <circle cx={x1} cy={y1} r="4" fill="#ef4444" stroke="#ffffff" strokeWidth="1.2" />
                  <circle cx={cx} cy={cy} r="4" fill="#ffffff" stroke="#ef4444" strokeWidth="1.5" />
                </g>
              );
            }

            // 2. DRAW: Vector stroke & anchor points
            if (task.action === 'draw') {
              const x2 = vpX + task.width * eased;
              const yMid = vpY + task.height * 0.5;
              return (
                <g key={task.id}>
                  <rect
                    x={vpX}
                    y={vpY}
                    width={Math.max(8, task.width * eased)}
                    height={task.height}
                    fill="none"
                    stroke="#0D99FF"
                    strokeWidth="1.1"
                    strokeOpacity="0.55"
                  />
                  <line
                    x1={vpX}
                    y1={yMid}
                    x2={x2}
                    y2={yMid}
                    stroke="#0D99FF"
                    strokeWidth="1.5"
                  />
                  <circle cx={vpX} cy={yMid} r="3.5" fill="#ffffff" stroke="#0D99FF" strokeWidth="1.5" />
                  <circle cx={x2} cy={yMid} r="3.5" fill="#ffffff" stroke="#0D99FF" strokeWidth="1.5" />
                </g>
              );
            }

            // 3. TYPE: Text selection box + real live Range caret
            if (task.action === 'type') {
              const boxW = Math.max(24, task.width);
              const caretX = task.caretX ?? vpX + task.width * Math.min(1, p);
              const caretY = task.caretY ?? vpY;
              const caretH = task.caretH ?? Math.min(34, task.height);
              return (
                <g key={task.id}>
                  <rect
                    x={vpX - 2}
                    y={vpY - 2}
                    width={boxW + 4}
                    height={task.height + 4}
                    fill="none"
                    stroke="#0D99FF"
                    strokeWidth="1"
                    strokeOpacity="0.72"
                  />
                  <line
                    x1={caretX}
                    y1={caretY}
                    x2={caretX}
                    y2={caretY + caretH}
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                </g>
              );
            }

            // 4. ALIGN: Full-viewport crimson ruler snap guide + highlight box
            if (task.action === 'align') {
              const axis = task.guideAxis ?? 'x';
              const snapGlow = p > 0.72 ? 1 : 0.6;
              return (
                <g key={task.id}>
                  {axis === 'x' ? (
                    <line
                      x1={vpX}
                      y1="20"
                      x2={vpX}
                      y2={snapshot.vh}
                      stroke="#F24822"
                      strokeWidth="1.2"
                      strokeOpacity={snapGlow}
                    />
                  ) : (
                    <line
                      x1="20"
                      y1={vpY}
                      x2={snapshot.vw}
                      y2={vpY}
                      stroke="#F24822"
                      strokeWidth="1.2"
                      strokeOpacity={snapGlow}
                    />
                  )}
                  <rect
                    x={vpX}
                    y={vpY}
                    width={task.width}
                    height={task.height}
                    fill="none"
                    stroke="#F24822"
                    strokeWidth="1.3"
                    strokeOpacity={snapGlow}
                  />
                </g>
              );
            }

            // 5. CLICK: Control focus outline
            if (task.action === 'click') {
              return (
                <g key={task.id}>
                  <rect
                    x={vpX - 2}
                    y={vpY - 2}
                    width={task.width + 4}
                    height={task.height + 4}
                    rx="4"
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="1.4"
                    strokeOpacity={(1 - p * 0.4).toFixed(2)}
                  />
                </g>
              );
            }

            // 6. DRAG / 7. RESIZE: Bounding box, corner handles, Alt+drag link & W x H pill
            const isDrag = task.action === 'drag';
            const groupMaster = task.groupMasterId
              ? snapshot.taskById.get(task.groupMasterId)
              : undefined;
            const strokeColor = isDrag || groupMaster ? '#F24822' : '#0D99FF';

            const curW = isDrag
              ? task.width
              : Math.max(8, task.width * Math.min(1, p * 1.15));
            const curH = isDrag
              ? task.height
              : Math.max(8, task.height * Math.min(1, p * 1.15));
            const showSkeleton = !isDrag && p < 0.74;

            const badgeX = Math.min(
              Math.max(8, vpX + curW * 0.5 - 32),
              Math.max(8, snapshot.vw - 72),
            );
            const badgeY = Math.min(
              Math.max(22, vpY + curH + 6),
              Math.max(22, snapshot.vh - 24),
            );

            return (
              <g key={task.id}>
                <line
                  x1={vpX}
                  y1="20"
                  x2={vpX}
                  y2={vpY}
                  stroke={strokeColor}
                  strokeWidth="1"
                  strokeDasharray="3 3"
                  strokeOpacity="0.35"
                />
                <line
                  x1="20"
                  y1={vpY}
                  x2={vpX}
                  y2={vpY}
                  stroke={strokeColor}
                  strokeWidth="1"
                  strokeDasharray="3 3"
                  strokeOpacity="0.35"
                />

                {groupMaster && (
                  <>
                    <line
                      x1={groupMaster.vpX}
                      y1={groupMaster.vpY}
                      x2={vpX}
                      y2={vpY}
                      stroke="#F24822"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                      strokeOpacity="0.65"
                    />
                    {task.spacingLabel && (
                      <g
                        transform={`translate(${Math.min(snapshot.vw - 44, vpX + 8)}, ${Math.max(24, vpY - 14)})`}
                      >
                        <rect width="38" height="16" rx="3" fill="#F24822" />
                        <text
                          x="19"
                          y="11"
                          textAnchor="middle"
                          fill="#ffffff"
                          fontFamily="'JetBrains Mono', monospace"
                          fontSize="9"
                          fontWeight="700"
                        >
                          {task.spacingLabel}
                        </text>
                      </g>
                    )}
                  </>
                )}

                {showSkeleton && (
                  <rect
                    x={vpX}
                    y={vpY}
                    width={curW}
                    height={curH}
                    fill="#26282e"
                    fillOpacity="0.88"
                  />
                )}

                <rect
                  x={vpX}
                  y={vpY}
                  width={curW}
                  height={curH}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="1.2"
                  strokeDasharray={isDrag ? '4 3' : undefined}
                />

                {[
                  [vpX, vpY],
                  [vpX + curW, vpY],
                  [vpX, vpY + curH],
                  [vpX + curW, vpY + curH],
                ].map(([hx, hy], idx) => (
                  <rect
                    key={idx}
                    x={hx - 3.5}
                    y={hy - 3.5}
                    width="7"
                    height="7"
                    fill="#ffffff"
                    stroke={strokeColor}
                    strokeWidth="1"
                  />
                ))}

                <g transform={`translate(${badgeX}, ${badgeY})`}>
                  <rect width="64" height="17" rx="3" fill={strokeColor} />
                  <text
                    x="32"
                    y="12"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize="9.5"
                    fontWeight="700"
                  >
                    {Math.round(curW)} × {Math.round(curH)}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      )}

      {/* GPU-Accelerated Multi-Agent Cursor Pool */}
      {snapshot && (
        <div className="swarm-cursors-layer" aria-hidden="true">
          {snapshot.agents.map((agent) => {
            const glyph = renderCursorGlyph(agent.tool, agent.color);
            const scale = 1 - agent.press * 0.14;
            return (
              <div
                key={agent.id}
                className="swarm-cursor-node"
                data-agent-id={agent.id}
                data-agent-mode={agent.mode}
                data-agent-tool={agent.tool}
                data-agent-specialty={agent.specialty}
                data-agent-tasks-completed={agent.tasksCompleted}
                style={{
                  transform: `translate3d(${agent.x - glyph.hotspotX}px, ${
                    agent.y - glyph.hotspotY
                  }px, 0)`,
                }}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox={glyph.viewBox}
                  className="swarm-cursor-svg"
                  style={{
                    transform: `rotate(${agent.rotation.toFixed(1)}deg) scale(${scale.toFixed(2)})`,
                  }}
                >
                  {glyph.paths.map((p, i) => (
                    <path
                      key={i}
                      d={p.d}
                      fill={p.fill}
                      stroke={p.stroke}
                      strokeWidth={p.strokeWidth}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ))}
                </svg>
                {(agent.mode === 'build' ||
                  agent.mode === 'travel' ||
                  agent.mode === 'pause') && (
                  <span
                    className={`swarm-cursor-tag ${agent.mode !== 'build' ? 'is-subtle' : ''}`}
                    style={{ backgroundColor: agent.color }}
                  >
                    {agent.label}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Responsive Bottom Control HUD */}
      <div className="swarm-hud" role="toolbar" aria-label="Construction sequence controls">
        <div className="swarm-hud-status">
          {phase === 'intro' && <span>Initializing blueprint…</span>}
          {phase === 'building' && (
            <span>
              <strong>{agentCount}</strong> agents · <strong>{completedCount}</strong> /{' '}
              {totalCount} layers
            </span>
          )}
          {(phase === 'complete' || phase === 'exiting') && (
            <span>
              Rebuilt by <strong>{agentCount}</strong> agents in{' '}
              <strong>{elapsedSec}s</strong>
            </span>
          )}
        </div>

        <div className="swarm-hud-progress" aria-hidden="true">
          <div
            className="swarm-hud-progress-fill"
            style={{ width: `${phase === 'complete' ? 100 : progressPct}%` }}
          />
        </div>

        <div className="swarm-hud-actions">
          {(phase === 'intro' || phase === 'building') && (
            <>
              <button
                type="button"
                className={`swarm-hud-btn ${touring ? 'is-on' : ''}`}
                onClick={() => setTouring((t) => !t)}
                aria-pressed={touring}
              >
                {touring ? 'Touring' : 'Tour'}
              </button>
              <button
                type="button"
                className="swarm-hud-btn"
                onClick={cycleSpeed}
                aria-label={`Build speed ${speed}x, click to cycle`}
              >
                {speed}×
              </button>
            </>
          )}

          <button
            type="button"
            className={`swarm-hud-btn swarm-hud-icon ${soundOn ? 'is-on' : ''}`}
            onClick={handleToggleSound}
            aria-label={soundOn ? 'Mute construction sound (M)' : 'Enable construction sound (M)'}
            title="Toggle sound (M)"
          >
            {soundOn ? (
              <Volume2 size={14} strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <VolumeX size={14} strokeWidth={2.2} aria-hidden="true" />
            )}
          </button>

          {phase === 'complete' && (
            <>
              <button
                type="button"
                className="swarm-hud-btn swarm-hud-golive"
                onClick={() => dispatchControl('go-live')}
              >
                Go live
              </button>
              <button
                type="button"
                className="swarm-hud-btn"
                onClick={handleReplay}
              >
                Replay
              </button>
            </>
          )}

          <button
            type="button"
            className="swarm-hud-btn swarm-hud-icon"
            onClick={() => dispatchControl('close')}
            aria-label="Skip construction and view live site (Escape)"
            title="Skip (Esc)"
          >
            <X size={14} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
