import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { PROFILE } from '../../data/profile';
import { SwarmAudio } from './audio';
import { compileSwarmBlueprint } from './blueprint';
import { createCursorAgents, renderCursorGlyph, stepFlockAgent } from './cursors';
import type { BlueprintTask, CursorAgent, SwarmPhase } from './types';
import './SwarmOverlay.css';

interface SwarmOverlayProps {
  onFinish: () => void;
}

interface OverlayRenderSnapshot {
  phase: SwarmPhase;
  agents: CursorAgent[];
  activeTasks: BlueprintTask[];
  completedCount: number;
  totalCount: number;
  elapsedSec: number;
  scrollY: number;
  vw: number;
  vh: number;
}

export function SwarmOverlay({ onFinish }: SwarmOverlayProps) {
  const [phase, setPhase] = useState<SwarmPhase>('intro');
  const [touring, setTouring] = useState(true);
  const [speed, setSpeed] = useState<1 | 2 | 3>(1);
  const [soundOn, setSoundOn] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [agentCount, setAgentCount] = useState(14);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [replayNonce, setReplayNonce] = useState(0);
  const [snapshot, setSnapshot] = useState<OverlayRenderSnapshot | null>(null);

  const audioRef = useRef<SwarmAudio | null>(null);
  const touringRef = useRef(touring);
  const speedRef = useRef(speed);
  const phaseRef = useRef<SwarmPhase>('intro');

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

  const restoreAllDomNodes = (tasks: BlueprintTask[]) => {
    for (const t of tasks) {
      t.element.removeAttribute('data-swarm-state');
      t.element.style.clipPath = '';
    }
  };

  useEffect(() => {
    let cancelled = false;
    let rafId: number | null = null;
    let tasks: BlueprintTask[] = [];
    document.body.classList.add('is-swarm-building');
    let agents: CursorAgent[] = [];
    let startTime = 0;
    let buildStartTime = 0;
    let lastTs = 0;
    let pointerActive = false;
    let mouseX = window.innerWidth * 0.5;
    let mouseY = window.innerHeight * 0.5;

    const isMobile = window.innerWidth <= 768;
    const targetAgentCount = isMobile ? 10 : 18;
    setAgentCount(targetAgentCount);

    const pointerMoveHandler = (e: PointerEvent) => {
      pointerActive = true;
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const interruptTour = () => {
      if (touringRef.current) {
        setTouring(false);
      }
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

    const triggerExit = (immediate = false) => {
      if (phaseRef.current === 'exiting') return;
      phaseRef.current = 'exiting';
      setPhase('exiting');
      restoreAllDomNodes(tasks);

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

      window.setTimeout(
        () => {
          if (!cancelled) onFinish();
        },
        immediate ? 240 : 680,
      );
    };

    // Expose exit action via custom event for HUD buttons
    const onControlEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ action: string }>).detail;
      if (detail.action === 'go-live') triggerExit(false);
      if (detail.action === 'close') triggerExit(true);
    };
    window.addEventListener('barath-swarm-control', onControlEvent);
    window.addEventListener('pointermove', pointerMoveHandler, { passive: true });
    window.addEventListener('wheel', interruptTour, { passive: true });
    window.addEventListener('touchstart', interruptTour, { passive: true });
    window.addEventListener('keydown', keyDownHandler);

    const boot = async () => {
      // Wait for fonts (capped at 1200ms) and visible tab
      if (document.fonts && document.fonts.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => window.setTimeout(resolve, 1200)),
        ]);
      }
      if (cancelled) return;

      window.scrollTo({ top: 0, behavior: 'auto' });
      tasks = compileSwarmBlueprint();
      for (const task of tasks) {
        task.element.setAttribute('data-swarm-state', 'hidden');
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

      const step = (now: number) => {
        if (cancelled) return;
        const rawDt = Math.min((now - lastTs) / 1000, 0.05);
        lastTs = now;
        const tempo = speedRef.current;
        const dt = rawDt * tempo;

        const curVw = window.innerWidth;
        const curVh = window.innerHeight;
        const scrollY = window.scrollY || window.pageYOffset || 0;
        const totalElapsed = (now - startTime) / 1000;

        if (phaseRef.current === 'intro') {
          const targetX = pointerActive ? mouseX : curVw * 0.5;
          const targetY = pointerActive ? mouseY : curVh * 0.5;
          for (const agent of agents) {
            stepFlockAgent(agent, agents, targetX, targetY, pointerActive, rawDt);
          }

          if (totalElapsed >= 1.15) {
            phaseRef.current = 'building';
            setPhase('building');
            buildStartTime = now;
          }
        } else if (phaseRef.current === 'building') {
          const viewBot = scrollY + curVh + 90;

          // Assign idle agents to any pending task up to the current scroll frontier
          const visiblePending = tasks.filter(
            (t) => t.state === 'pending' && t.y <= viewBot,
          );

          for (const agent of agents) {
            if (agent.press > 0) {
              agent.press = Math.max(0, agent.press - rawDt * 6);
            }

            if (agent.mode === 'flock' || !agent.taskId) {
              const nextTask = visiblePending.shift();
              if (nextTask) {
                nextTask.state = 'active';
                nextTask.assignedAgentId = agent.id;
                agent.taskId = nextTask.id;
                agent.mode = 'travel';
                const destX = nextTask.x;
                const destY = nextTask.y - scrollY;
                const dist = Math.hypot(destX - agent.x, destY - agent.y);
                const duration = Math.min(0.45, Math.max(0.14, 0.12 + Math.sqrt(dist) * 0.015));
                agent.travel = {
                  fromX: agent.x,
                  fromY: agent.y,
                  toX: destX,
                  toY: destY,
                  elapsed: 0,
                  duration,
                  bend: (agent.id % 2 === 0 ? 1 : -1) * Math.min(48, dist * 0.16),
                };
              } else {
                // Flock gently while waiting for scroll frontier
                const idleX = pointerActive
                  ? mouseX
                  : curVw * (0.5 + 0.22 * Math.sin(totalElapsed * 0.7));
                const idleY = pointerActive
                  ? mouseY
                  : curVh * (0.45 + 0.18 * Math.cos(totalElapsed * 0.9));
                stepFlockAgent(agent, agents, idleX, idleY, pointerActive, rawDt);
              }
            }

            if (agent.mode === 'travel' && agent.travel && agent.taskId) {
              const task = tasks.find((t) => t.id === agent.taskId);
              if (!task) {
                agent.mode = 'flock';
                agent.taskId = null;
                continue;
              }
              agent.travel.elapsed += dt;
              const u = Math.min(1, agent.travel.elapsed / agent.travel.duration);
              const eased = 1 - Math.pow(1 - u, 3);
              const curDestX = task.x;
              const curDestY = task.y - scrollY;
              const dx = curDestX - agent.travel.fromX;
              const dy = curDestY - agent.travel.fromY;
              const len = Math.hypot(dx, dy) || 1;
              const perpX = -dy / len;
              const perpY = dx / len;
              const arc = Math.sin(Math.PI * eased) * agent.travel.bend;

              agent.x = agent.travel.fromX + dx * eased + perpX * arc;
              agent.y = agent.travel.fromY + dy * eased + perpY * arc;
              agent.rotation = 0;

              if (u >= 1) {
                agent.mode = 'build';
                agent.press = 1;
                agent.travel = undefined;
                if (task.role === 'text') agent.tool = 'ibeam';
                else if (task.role === 'line') agent.tool = 'pen';
                else if (task.groupOrigin) agent.tool = 'dup';
                else agent.tool = 'cross';
              }
            } else if (agent.mode === 'build' && agent.taskId) {
              const task = tasks.find((t) => t.id === agent.taskId);
              if (!task) {
                agent.mode = 'flock';
                agent.taskId = null;
                continue;
              }

              task.progress = Math.min(1, task.progress + dt / task.duration);
              const p = task.progress;
              const vpY = task.y - scrollY;

              if (task.role === 'text') {
                agent.tool = 'ibeam';
                agent.x = task.x + task.width * Math.min(1, p * 1.04);
                agent.y = vpY + task.height * 0.5;
                task.element.setAttribute('data-swarm-state', 'revealed');
                task.element.style.clipPath = `inset(0 ${((1 - p) * 100).toFixed(1)}% 0 0)`;
                if (Math.random() < 0.35) audioRef.current?.playTick();
              } else if (task.role === 'line') {
                agent.tool = 'pen';
                agent.x = task.x + task.width * p;
                agent.y = vpY + task.height * 0.5;
                if (p >= 0.78) {
                  task.element.setAttribute('data-swarm-state', 'revealed');
                }
              } else {
                agent.tool = task.groupOrigin ? 'dup' : 'cross';
                agent.x = task.x + task.width * p;
                agent.y = vpY + task.height * p;
                if (p >= 0.74) {
                  task.element.setAttribute('data-swarm-state', 'revealed');
                }
              }

              if (p >= 1) {
                task.state = 'done';
                task.element.setAttribute('data-swarm-state', 'revealed');
                task.element.style.clipPath = '';
                const doneCount = tasks.filter((t) => t.state === 'done').length;
                setCompletedCount(doneCount);
                audioRef.current?.playBoxComplete(doneCount);

                agent.mode = 'flock';
                agent.tool = 'arrow';
                agent.taskId = null;
              }
            }
          }

          // Smooth Touring auto-scroll down the document
          const remaining = tasks.filter((t) => t.state !== 'done');
          if (touringRef.current && remaining.length > 0) {
            const visibleWork = remaining.filter(
              (t) => t.y >= scrollY - 60 && t.y <= scrollY + curVh * 0.88,
            );
            const maxScroll = Math.max(0, document.documentElement.scrollHeight - curVh);
            if (visibleWork.length <= 2 && scrollY < maxScroll) {
              const rate = visibleWork.length === 0 ? 520 : 300;
              const scrollDelta = rawDt * rate * tempo;
              window.scrollTo({
                top: Math.min(maxScroll, scrollY + scrollDelta),
                behavior: 'auto',
              });
            }
          }

          if (remaining.length === 0) {
            phaseRef.current = 'complete';
            setPhase('complete');
            const totalSec = Number(((now - buildStartTime) / 1000).toFixed(1));
            setElapsedSec(totalSec);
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
            stepFlockAgent(agent, agents, idleX, idleY, pointerActive, rawDt);
          }
        } else if (phaseRef.current === 'exiting') {
          for (const agent of agents) {
            agent.x += agent.vx * rawDt;
            agent.y += agent.vy * rawDt;
          }
        }

        setSnapshot({
          phase: phaseRef.current,
          agents: agents.map((a) => ({ ...a })),
          activeTasks: tasks.filter((t) => t.state === 'active').map((t) => ({ ...t })),
          completedCount: tasks.filter((t) => t.state === 'done').length,
          totalCount: tasks.length,
          elapsedSec,
          scrollY,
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
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      restoreAllDomNodes(tasks);
      window.removeEventListener('barath-swarm-control', onControlEvent);
      window.removeEventListener('pointermove', pointerMoveHandler);
      window.removeEventListener('wheel', interruptTour);
      window.removeEventListener('touchstart', interruptTour);
      window.removeEventListener('keydown', keyDownHandler);
    };
  }, [replayNonce, onFinish]);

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

      {/* Vector Blueprint Overlay (Wireframes, Bounding Boxes, Handles, Guides, Pen Anchors) */}
      {snapshot && (
        <svg
          className="swarm-svg-overlay"
          viewBox={`0 0 ${snapshot.vw} ${snapshot.vh}`}
          aria-hidden="true"
        >
          {snapshot.activeTasks.map((task) => {
            const vpY = task.y - snapshot.scrollY;
            const p = task.progress;
            const isDup = Boolean(task.groupOrigin);
            const strokeColor = isDup ? '#F24822' : '#0D99FF';

            if (task.role === 'line') {
              const x2 = task.x + task.width * p;
              const yMid = vpY + task.height * 0.5;
              return (
                <g key={task.id}>
                  <line
                    x1={task.x}
                    y1={yMid}
                    x2={x2}
                    y2={yMid}
                    stroke="#0D99FF"
                    strokeWidth="1.5"
                  />
                  <circle cx={task.x} cy={yMid} r="3.5" fill="#ffffff" stroke="#0D99FF" strokeWidth="1.5" />
                  <circle cx={x2} cy={yMid} r="3.5" fill="#ffffff" stroke="#0D99FF" strokeWidth="1.5" />
                </g>
              );
            }

            if (task.role === 'text') {
              const boxW = Math.max(24, task.width);
              const caretX = task.x + task.width * Math.min(1, p * 1.04);
              return (
                <g key={task.id}>
                  {task.guideAxis === 'y' && (
                    <line
                      x1="0"
                      y1={vpY}
                      x2={snapshot.vw}
                      y2={vpY}
                      stroke="#F24822"
                      strokeWidth="1"
                      strokeOpacity="0.6"
                    />
                  )}
                  <rect
                    x={task.x - 2}
                    y={vpY - 2}
                    width={boxW + 4}
                    height={task.height + 4}
                    fill="none"
                    stroke="#0D99FF"
                    strokeWidth="1"
                    strokeOpacity="0.7"
                  />
                  <line
                    x1={caretX}
                    y1={vpY}
                    x2={caretX}
                    y2={vpY + task.height}
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                </g>
              );
            }

            const curW = Math.max(8, task.width * Math.min(1, p * 1.15));
            const curH = Math.max(8, task.height * Math.min(1, p * 1.15));
            const showSkeleton = p < 0.74;

            return (
              <g key={task.id}>
                {/* Dashed ruler projection lines */}
                <line
                  x1={task.x}
                  y1="20"
                  x2={task.x}
                  y2={vpY}
                  stroke={strokeColor}
                  strokeWidth="1"
                  strokeDasharray="3 3"
                  strokeOpacity="0.35"
                />
                <line
                  x1="20"
                  y1={vpY}
                  x2={task.x}
                  y2={vpY}
                  stroke={strokeColor}
                  strokeWidth="1"
                  strokeDasharray="3 3"
                  strokeOpacity="0.35"
                />

                {/* Alt+drag origin link for duplicate groups */}
                {task.groupOrigin && (
                  <>
                    <line
                      x1={task.groupOrigin.x}
                      y1={task.groupOrigin.y - snapshot.scrollY}
                      x2={task.x}
                      y2={vpY}
                      stroke="#F24822"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                      strokeOpacity="0.6"
                    />
                    {task.spacingLabel && (
                      <g
                        transform={`translate(${task.x + 8}, ${Math.max(24, vpY - 14)})`}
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
                    x={task.x}
                    y={vpY}
                    width={curW}
                    height={curH}
                    fill="#26282e"
                    fillOpacity="0.88"
                  />
                )}

                <rect
                  x={task.x}
                  y={vpY}
                  width={curW}
                  height={curH}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="1.2"
                />

                {/* 4 White 7x7 corner handles */}
                {[
                  [task.x, vpY],
                  [task.x + curW, vpY],
                  [task.x, vpY + curH],
                  [task.x + curW, vpY + curH],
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

                {/* W x H dimension badge */}
                <g
                  transform={`translate(${task.x + curW * 0.5 - 32}, ${vpY + curH + 6})`}
                >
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
              <svg
                key={agent.id}
                width="24"
                height="24"
                viewBox={glyph.viewBox}
                className="swarm-cursor-svg"
                style={{
                  transform: `translate3d(${agent.x - glyph.hotspotX}px, ${
                    agent.y - glyph.hotspotY
                  }px, 0) rotate(${agent.rotation.toFixed(1)}deg) scale(${scale.toFixed(2)})`,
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
