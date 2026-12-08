import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, act } from '@testing-library/react';
import { App } from '../App';

describe('BARATH Portfolio Application', () => {
  beforeEach(() => {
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
});
