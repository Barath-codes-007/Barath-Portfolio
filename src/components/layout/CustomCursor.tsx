import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import './CustomCursor.css';

interface CustomCursorProps {
  disabled: boolean;
}

export function CustomCursor({ disabled }: CustomCursorProps) {
  const reducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [isInteractive, setIsInteractive] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef({ tx: -200, ty: -200, rx: -200, ry: -200 });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const fineMq = window.matchMedia('(pointer: fine)');
    const update = () => {
      const active = fineMq.matches && !reducedMotion && !disabled;
      setEnabled(active);
      document.documentElement.classList.toggle('has-custom-cursor', active);
    };
    update();
    fineMq.addEventListener('change', update);
    return () => {
      fineMq.removeEventListener('change', update);
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, [disabled, reducedMotion]);

  useEffect(() => {
    if (!enabled) return;

    let rafId: number | null = null;

    const tick = () => {
      const p = posRef.current;
      p.rx += (p.tx - p.rx) * 0.22;
      p.ry += (p.ty - p.ry) * 0.22;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${p.tx}px, ${p.ty}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${p.rx}px, ${p.ry}px, 0)`;
      }

      if (Math.abs(p.tx - p.rx) > 0.2 || Math.abs(p.ty - p.ry) > 0.2) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const ensureLoop = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      posRef.current.tx = e.clientX;
      posRef.current.ty = e.clientY;
      if (posRef.current.rx < -100) {
        posRef.current.rx = e.clientX;
        posRef.current.ry = e.clientY;
      }
      setVisible(true);
      ensureLoop();

      const target = e.target as HTMLElement | null;
      const interactiveEl = target?.closest(
        'a, button, [role="tab"], [data-cursor-label]',
      ) as HTMLElement | null;

      if (interactiveEl) {
        setIsInteractive(true);
        const explicitLabel = interactiveEl.getAttribute('data-cursor-label');
        setHoverLabel(explicitLabel);
      } else {
        setIsInteractive(false);
        setHoverLabel(null);
      }
    };

    const onMouseDown = () => setIsPressed(true);
    const onMouseUp = () => setIsPressed(false);
    const onMouseLeave = () => setVisible(false);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      className={`custom-cursor-layer ${visible ? 'is-visible' : ''} ${
        isInteractive ? 'is-interactive' : ''
      } ${isPressed ? 'is-pressed' : ''}`}
      aria-hidden="true"
    >
      <div ref={ringRef} className="cursor-reticle">
        <span className="cursor-reticle-box" />
        {hoverLabel && <span className="cursor-reticle-tag">{hoverLabel}</span>}
      </div>
      <div ref={dotRef} className="cursor-pointer-core">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path
            d="M3.5 2.5L15.5 9.8L10 11.4L7.2 16.5L3.5 2.5Z"
            fill="#ef4444"
            stroke="#ffffff"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
