import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface AuroraCanvasProps {
  heroId?: string;
}

export function AuroraCanvas({ heroId = 'hero' }: AuroraCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId: number | null = null;
    let isHeroVisible = true;
    let isDocVisible = document.visibilityState !== 'hidden';

    const targetMouse = { x: 0.5, y: 0.45 };
    const currentMouse = { x: 0.5, y: 0.45 };
    let time = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (t: number) => {
      ctx.clearRect(0, 0, width, height);

      // Eased parallax offset (±6% viewport)
      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.04;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.04;
      const px = (currentMouse.x - 0.5) * width * 0.06;
      const py = (currentMouse.y - 0.5) * height * 0.06;

      // 3 Drifting Noir & Crimson Atmospheric Orbs
      const orbs = [
        {
          x: width * 0.52 + Math.sin(t * 0.25) * 90 + px,
          y: height * 0.36 + Math.cos(t * 0.2) * 50 + py,
          r: Math.max(width, height) * 0.42,
          color: 'rgba(239, 68, 68, 0.14)',
        },
        {
          x: width * 0.26 + Math.cos(t * 0.18) * 70 - px * 0.7,
          y: height * 0.62 + Math.sin(t * 0.22) * 60 - py * 0.7,
          r: Math.max(width, height) * 0.36,
          color: 'rgba(185, 28, 28, 0.10)',
        },
        {
          x: width * 0.78 + Math.sin(t * 0.15) * 60 + px * 0.5,
          y: height * 0.55 + Math.cos(t * 0.17) * 50 + py * 0.5,
          r: Math.max(width, height) * 0.3,
          color: 'rgba(255, 255, 255, 0.03)',
        },
      ];

      for (const orb of orbs) {
        const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
        grad.addColorStop(0, orb.color);
        grad.addColorStop(1, 'rgba(5, 5, 5, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      // 4 Concentric expanding Op-Art telemetry rings
      const cx = width * 0.5 + px * 0.35;
      const cy = height * 0.45 + py * 0.35;
      const maxR = Math.max(width, height) * 0.65;

      for (let i = 0; i < 4; i++) {
        const phase = ((t * 0.08 + i * 0.25) % 1 + 1) % 1;
        const radius = 80 + phase * maxR;
        const alpha = (1 - phase) * 0.04;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(4)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    };

    resize();

    if (reducedMotion) {
      drawFrame(0.35);
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }

    const tick = () => {
      if (!isHeroVisible || !isDocVisible) {
        rafId = null;
        return;
      }
      time += 0.016;
      drawFrame(time);
      rafId = window.requestAnimationFrame(tick);
    };

    const ensureRunning = () => {
      if (isHeroVisible && isDocVisible && rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (width > 0 && height > 0) {
        targetMouse.x = e.clientX / width;
        targetMouse.y = e.clientY / height;
      }
    };

    const onVisibilityChange = () => {
      isDocVisible = document.visibilityState !== 'hidden';
      if (isDocVisible) ensureRunning();
    };

    let observer: IntersectionObserver | null = null;
    const heroEl = document.getElementById(heroId);
    if (heroEl && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          isHeroVisible = entries[0]?.isIntersecting ?? true;
          if (isHeroVisible) ensureRunning();
        },
        { threshold: 0.02 },
      );
      observer.observe(heroEl);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    ensureRunning();

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      observer?.disconnect();
    };
  }, [heroId, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      id="aurora-canvas"
      aria-hidden="true"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100vh',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}
