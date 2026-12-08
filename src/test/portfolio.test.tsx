import { describe, expect, it, vi, beforeEach } from 'vitest';
import { StrictMode } from 'react';
import { fireEvent, render, screen, act } from '@testing-library/react';
import { App } from '../App';
import { clampViewportX, clampViewportY, createCursorAgents } from '../engine/swarm/cursors';
import { compileSwarmBlueprint, measureTaskRect } from '../engine/swarm/blueprint';
import {
  beginTypingSession,
  restoreTypingSession,
  updateTypingSession,
} from '../engine/swarm/textTyper';
import { SwarmOverlay } from '../engine/swarm/SwarmOverlay';

describe('BARATH Portfolio Application', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.history.replaceState({}, '', '/?swarm=off');
  });

  it('renders BARATH identity and zero reference leftovers', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'BARATH.' })).toBeInTheDocument();
    expect(screen.getByText(/CIVITRACE — Unified Civic Intelligence/i)).toBeInTheDocument();
    expect(screen.getByText(/barathcode007@gmail\.com/i)).toBeInTheDocument();

    const bodyText = document.body.textContent ?? '';
    expect(bodyText).not.toMatch(/SAHIR|SAHI\.|saailab|RUTHENOR|founder@saai\.pro/i);
  });

  it('switches Architecture Explorer tabs cleanly even under rapid clicks and keyboard arrows', async () => {
    vi.useFakeTimers();
    render(<App />);

    const tabL1 = screen.getByRole('tab', { name: 'L1: ProofFix' });
    const tabL2 = screen.getByRole('tab', { name: 'L2: AccessPulse' });
    const tabL4 = screen.getByRole('tab', { name: 'L4: RepairIntel' });

    expect(tabL1).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(/PROOFFIX — 7-Stage Repair/i)).toBeInTheDocument();

    // Rapid click L2 then L4 before 150ms swap finishes -> must settle on L4
    fireEvent.click(tabL2);
    fireEvent.click(tabL4);

    act(() => {
      vi.advanceTimersByTime(180);
    });

    expect(tabL4).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(/REPAIRINTEL — MTBF & Cascade Footprint Registry/i)).toBeInTheDocument();

    // Keyboard ArrowLeft from L4 -> settles on L3 (QueueLens)
    fireEvent.keyDown(tabL4, { key: 'ArrowLeft' });
    act(() => {
      vi.advanceTimersByTime(180);
    });
    expect(screen.getByRole('tab', { name: 'L3: QueueLens' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(/QUEUELENS — Erlang-C/i)).toBeInTheDocument();

    vi.useRealTimers();
  });

  it('filters Systems Matrix categories and expands the extended archive', () => {
    render(<App />);

    expect(screen.getByText(/CALYX — Deterministic Math IDE/i)).toBeInTheDocument();
    expect(screen.getByText(/VoxBoard AI — Smartboard Studio/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'AI & Vision' }));
    expect(screen.getByText(/VoxBoard AI — Smartboard Studio/i)).toBeInTheDocument();
    expect(screen.queryByText(/CALYX — Deterministic Math IDE/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /All Systems/i }));
    expect(screen.getByText(/Pi-Generator — Chudnovsky/i)).toBeInTheDocument();

    const archiveBtn = screen.getByRole('button', {
      name: /Explore Extended Repository Archive/i,
    });
    fireEvent.click(archiveBtn);
    expect(screen.getByText(/Interactive Code Curtain/i)).toBeInTheDocument();
    expect(screen.getByText(/MAZE HUNTER/i)).toBeInTheDocument();
    expect(screen.getByText(/Snake Classic/i)).toBeInTheDocument();
  });

  it('copies email to clipboard and displays toast notification', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    render(<App />);
    const copyBtn = screen.getByRole('button', { name: /Copy Email Address/i });
    await act(async () => {
      fireEvent.click(copyBtn);
    });

    expect(writeText).toHaveBeenCalledWith('barathcode007@gmail.com');
    expect(screen.getByText(/Copied to clipboard: barathcode007@gmail\.com/i)).toBeInTheDocument();
  });

  it('respects prefers-reduced-motion: reduce and allows manual replay + Escape exit', async () => {
    window.history.replaceState({}, '', '/');
    const origMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    render(<App />);
    // Swarm should NOT auto-boot when reduced motion is active
    expect(screen.queryByRole('region', { name: /Interactive page construction sequence/i })).not.toBeInTheDocument();

    // User clicks manual Replay button in NavDock
    fireEvent.click(screen.getByRole('button', { name: /Replay cursor construction sequence/i }));
    expect(screen.getByRole('region', { name: /Interactive page construction sequence/i })).toBeInTheDocument();

    // Pressing Escape exits cleanly
    vi.useFakeTimers();
    fireEvent.keyDown(window, { key: 'Escape' });
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.queryByRole('region', { name: /Interactive page construction sequence/i })).not.toBeInTheDocument();

    vi.useRealTimers();
    window.matchMedia = origMatchMedia;
  });

  it('creates independent staggered cursor controllers covering all 8 team roles', () => {
    const agents = createCursorAgents(12, 1280, 720);
    expect(agents).toHaveLength(12);

    const ids = new Set(agents.map((a) => a.id));
    expect(ids.size).toBe(12);
    expect(agents.some((a) => a.staggerRemaining > 0)).toBe(true);

    const roles = new Set(agents.map((a) => a.specialty));
    for (const expectedRole of [
      'nav',
      'typo',
      'layout',
      'comp',
      'proj',
      'design',
      'link',
      'act',
    ] as const) {
      expect(roles.has(expectedRole)).toBe(true);
    }

    const mobileAgents = createCursorAgents(8, 390, 844);
    expect(new Set(mobileAgents.map((a) => a.specialty)).size).toBe(8);

    for (const agent of agents) {
      expect(agent.x).toBeGreaterThanOrEqual(8);
      expect(agent.x).toBeLessThanOrEqual(1280 - 22);
      expect(agent.y).toBeGreaterThanOrEqual(8);
      expect(agent.y).toBeLessThanOrEqual(720 - 24);
      expect(agent.taskId).toBeNull();
      expect(agent.tasksCompleted).toBe(0);
    }

    expect(clampViewportX(-50, 1280)).toBe(8);
    expect(clampViewportX(1500, 1280)).toBe(1280 - 22);
    expect(clampViewportY(-20, 720)).toBe(8);
    expect(clampViewportY(950, 720)).toBe(720 - 24);
  });

  it('compiles hierarchical blueprint tasks and restores DOM cleanly after StrictMode unmount', () => {
    render(<App />);
    const origGetRect = HTMLElement.prototype.getBoundingClientRect;
    HTMLElement.prototype.getBoundingClientRect = function () {
      return {
        left: 24,
        top: 100,
        right: 324,
        bottom: 180,
        width: 300,
        height: 80,
        x: 24,
        y: 100,
        toJSON: () => ({}),
      } as DOMRect;
    };

    try {
      const navEl = document.querySelector<HTMLElement>('[data-swarm-id="nav-dock"]');
      if (navEl) navEl.style.position = 'fixed';

      const tasks = compileSwarmBlueprint();
      expect(tasks.length).toBeGreaterThan(100);
      const navTask = tasks.find((t) => t.id === 'nav-dock');
      expect(navTask).toBeDefined();
      expect(navTask?.isFixed).toBe(true);
      expect(tasks.some((t) => t.parentId === 'about-card')).toBe(true);
      expect(tasks.some((t) => t.parentId === 'flagship-primary')).toBe(true);
      expect(tasks.some((t) => t.parentId === 'contact-card')).toBe(true);
      expect(tasks.some((t) => t.id === 'skills-stack')).toBe(true);
      expect(tasks.some((t) => t.id === 'matrix-sys-12')).toBe(true);

      const teamRoles = new Set(tasks.map((t) => t.teamRole));
      for (const expectedRole of [
        'nav',
        'typo',
        'layout',
        'comp',
        'proj',
        'design',
        'link',
        'act',
      ] as const) {
        expect(teamRoles.has(expectedRole)).toBe(true);
      }

      const actionTypes = new Set(tasks.map((t) => t.action));
      for (const expectedAction of [
        'type',
        'draw',
        'drag',
        'align',
        'resize',
        'click',
        'connect',
      ] as const) {
        expect(actionTypes.has(expectedAction)).toBe(true);
      }

      if (navTask) {
        expect(measureTaskRect(navTask)).toBe(true);
        expect(navTask.vpX).toBe(24);
        expect(navTask.vpY).toBe(100);
      }
    } finally {
      HTMLElement.prototype.getBoundingClientRect = origGetRect;
    }

    // Verify typing session reveals characters progressively and restores clean DOM
    const bioEl = document.querySelector<HTMLElement>('.hero-bio');
    expect(bioEl).not.toBeNull();
    if (bioEl) {
      const originalText = bioEl.textContent;
      const session = beginTypingSession(bioEl);
      expect(session.totalChars).toBeGreaterThan(20);
      updateTypingSession(session, 0.5);
      expect(bioEl.querySelectorAll('[data-swarm-ghost="1"]').length).toBeGreaterThan(0);
      restoreTypingSession(session);
      expect(bioEl.querySelectorAll('[data-swarm-ghost="1"]').length).toBe(0);
      expect(bioEl.textContent).toBe(originalText);
    }

    const { unmount } = render(
      <StrictMode>
        <SwarmOverlay onFinish={vi.fn()} />
      </StrictMode>,
    );
    expect(document.body.classList.contains('is-swarm-building')).toBe(true);
    unmount();
    expect(document.body.classList.contains('is-swarm-building')).toBe(false);
    expect(document.querySelectorAll('[data-swarm-state]')).toHaveLength(0);
  });

  it('restores native system cursor and persists completion state after Escape / Go live', () => {
    window.history.replaceState({}, '', '/');
    const origMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation(() => ({
      matches: false,
      media: '',
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    vi.useFakeTimers();
    const { unmount } = render(<App />);

    expect(
      screen.getByRole('region', { name: /Interactive page construction sequence/i }),
    ).toBeInTheDocument();
    expect(document.querySelector('.custom-cursor-layer')).toBeNull();
    expect(document.documentElement.classList.contains('has-custom-cursor')).toBe(false);

    fireEvent.keyDown(window, { key: 'Escape' });
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(
      screen.queryByRole('region', { name: /Interactive page construction sequence/i }),
    ).not.toBeInTheDocument();
    expect(document.querySelector('.custom-cursor-layer')).toBeNull();
    expect(document.documentElement.classList.contains('has-custom-cursor')).toBe(false);
    expect(window.sessionStorage.getItem('barath:swarm:done')).toBe('1');
    unmount();

    // Subsequent render in the same session stays in normal website state
    render(<App />);
    expect(
      screen.queryByRole('region', { name: /Interactive page construction sequence/i }),
    ).not.toBeInTheDocument();

    vi.useRealTimers();
    window.matchMedia = origMatchMedia;
  });
});
