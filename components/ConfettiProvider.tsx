'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef } from 'react';

interface ConfettiOptions {
  originX?: number; // 0..1 normalized viewport X
  originY?: number; // 0..1 normalized viewport Y
  mode?: 'burst' | 'shower' | 'pop';
}

interface ConfettiContextValue {
  launchConfetti: (options?: ConfettiOptions) => void;
}

const ConfettiContext = createContext<ConfettiContextValue>({
  launchConfetti: () => {},
});

export function useConfetti() {
  return useContext(ConfettiContext);
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vr: number;
  color: string;
  alpha: number;
  decay: number;
  shape: 'rect' | 'circle' | 'ribbon';
}

const PASTEL_CONFETTI_COLORS = [
  '#E8A0B4', // blush rose
  '#C98A82', // rose gold
  '#D4B8F0', // soft lavender
  '#F5CED8', // petal pink
  '#EAD2AC', // champagne foil
  '#B6748B', // dusty plum
];

export function ConfettiProvider({ children }: { children: React.ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  const animateFrameRef = useRef<() => void>(() => {});

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      rafRef.current = null;
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      rafRef.current = null;
      return;
    }

    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;
    if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const alive: Particle[] = [];
    for (const p of particlesRef.current) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16; // gentle gravity
      p.vx *= 0.992;
      p.rotation += p.vr;
      p.alpha -= p.decay;

      if (p.alpha > 0.02 && p.y < height + 40) {
        alive.push(p);
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'ribbon') {
          ctx.fillRect(-p.size * 0.7, -p.size * 0.22, p.size * 1.4, p.size * 0.44);
        } else {
          ctx.fillRect(-p.size * 0.5, -p.size * 0.35, p.size, p.size * 0.7);
        }
        ctx.restore();
      }
    }

    ctx.restore();
    particlesRef.current = alive;

    if (alive.length > 0) {
      rafRef.current = window.requestAnimationFrame(() => animateFrameRef.current());
    } else {
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    animateFrameRef.current = animate;
  }, [animate]);

  const launchConfetti = useCallback(
    (options?: ConfettiOptions) => {
      if (typeof window === 'undefined') return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;

      const width = window.innerWidth;
      const height = window.innerHeight;
      const mode = options?.mode ?? 'burst';

      const shapes: Particle['shape'][] = ['rect', 'circle', 'ribbon'];
      const count = mode === 'shower' ? 120 : mode === 'pop' ? 36 : 70;

      if (mode === 'shower') {
        for (let i = 0; i < count; i++) {
          particlesRef.current.push({
            x: Math.random() * width,
            y: -20 - Math.random() * 180,
            vx: (Math.random() - 0.5) * 4.5,
            vy: 2 + Math.random() * 4.2,
            size: 6 + Math.random() * 6,
            rotation: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 0.16,
            color: PASTEL_CONFETTI_COLORS[i % PASTEL_CONFETTI_COLORS.length],
            alpha: 0.95,
            decay: 0.0045 + Math.random() * 0.003,
            shape: shapes[i % shapes.length],
          });
        }
      } else {
        const cx = (options?.originX ?? 0.5) * width;
        const cy = (options?.originY ?? 0.45) * height;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
          const speed = (mode === 'pop' ? 2.5 : 3.5) + Math.random() * (mode === 'pop' ? 4.8 : 6.8);
          particlesRef.current.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - (mode === 'pop' ? 1.8 : 3.2),
            size: 6 + Math.random() * 6,
            rotation: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 0.2,
            color: PASTEL_CONFETTI_COLORS[i % PASTEL_CONFETTI_COLORS.length],
            alpha: 1,
            decay: mode === 'pop' ? 0.015 + Math.random() * 0.008 : 0.009 + Math.random() * 0.005,
            shape: shapes[i % shapes.length],
          });
        }
      }

      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(animate);
      }
    },
    [animate]
  );

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <ConfettiContext.Provider value={{ launchConfetti }}>
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50"
      />
    </ConfettiContext.Provider>
  );
}
