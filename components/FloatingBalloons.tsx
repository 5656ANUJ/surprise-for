'use client';

import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useConfetti } from './ConfettiProvider';
import { soundEngine } from '@/lib/sound-engine';

interface BalloonItem {
  id: number;
  xPercent: number;
  size: number;
  duration: number;
  delay: number;
  driftX: number;
  gradient: string;
  sheen: string;
  knotColor: string;
}

const BALLOON_PALETTES = [
  {
    gradient: 'radial-gradient(circle at 32% 28%, #fff4f7 0%, #f7bfd0 45%, #e495ad 100%)',
    sheen: 'rgba(255, 255, 255, 0.65)',
    knotColor: '#d47f99',
  },
  {
    gradient: 'radial-gradient(circle at 32% 28%, #fbf8ff 0%, #dfd0f7 48%, #bfa5eb 100%)',
    sheen: 'rgba(255, 255, 255, 0.65)',
    knotColor: '#a687d9',
  },
  {
    gradient: 'radial-gradient(circle at 32% 28%, #fff7f3 0%, #f1cfc7 48%, #d39d92 100%)',
    sheen: 'rgba(255, 255, 255, 0.7)',
    knotColor: '#be8378',
  },
  {
    gradient: 'radial-gradient(circle at 32% 28%, #fffbf5 0%, #f5dfbf 50%, #dfbc8b 100%)',
    sheen: 'rgba(255, 255, 255, 0.72)',
    knotColor: '#c9a36f',
  },
];

function createBalloon(id: number, immediate = false): BalloonItem {
  const palette = BALLOON_PALETTES[id % BALLOON_PALETTES.length];
  const laneOptions = [6, 14, 24, 38, 62, 76, 85, 92];
  const base = laneOptions[id % laneOptions.length];
  const deterministicOffset = ((id * 7) % 9) - 4;
  const xPercent = Math.min(93, Math.max(5, base + deterministicOffset));

  return {
    id,
    xPercent,
    size: 46 + (id % 3) * 8,
    duration: 13 + (id % 5) * 2.2,
    delay: immediate ? (id % 6) * 0.45 : 0.2,
    driftX: (id % 2 === 0 ? 1 : -1) * (16 + (id % 4) * 7),
    gradient: palette.gradient,
    sheen: palette.sheen,
    knotColor: palette.knotColor,
  };
}

function BalloonOverlay() {
  const { launchConfetti } = useConfetti();
  const nextIdRef = useRef(20);
  const [balloons, setBalloons] = useState<BalloonItem[]>(() =>
    Array.from({ length: 10 }, (_, idx) => createBalloon(idx + 1, true))
  );
  const [poppedCount, setPoppedCount] = useState(0);

  const handlePop = (balloon: BalloonItem, event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    const originX = (rect.left + rect.width / 2) / window.innerWidth;
    const originY = (rect.top + rect.height / 2) / window.innerHeight;

    soundEngine.playPop();
    launchConfetti({ originX, originY, mode: 'pop' });
    setPoppedCount((c) => c + 1);

    const nextId = nextIdRef.current++;
    setBalloons((prev) => prev.filter((b) => b.id !== balloon.id));

    window.setTimeout(() => {
      setBalloons((prev) => [...prev, createBalloon(nextId, false)]);
    }, 1400);
  };

  if (balloons.length === 0) return null;

  return (
    <div
      aria-label="Floating birthday balloons"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {balloons.map((b) => {
        const height = Math.round(b.size * 1.22);
        return (
          <motion.div
            key={b.id}
            initial={{ y: '108vh', x: 0, opacity: 0 }}
            animate={{
              y: '-24vh',
              x: [0, b.driftX, -b.driftX * 0.65, b.driftX * 0.4, 0],
              opacity: [0, 0.92, 0.92, 0.85, 0],
            }}
            transition={{
              y: {
                duration: b.duration,
                delay: b.delay,
                repeat: Infinity,
                ease: 'linear',
              },
              x: {
                duration: b.duration,
                delay: b.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              },
              opacity: {
                duration: b.duration,
                delay: b.delay,
                repeat: Infinity,
                times: [0, 0.08, 0.8, 0.93, 1],
              },
            }}
            style={{
              left: `${b.xPercent}%`,
              position: 'absolute',
              top: 0,
            }}
          >
            <button
              type="button"
              onClick={(e) => handlePop(b, e)}
              aria-label={`Pop pastel balloon ${poppedCount > 0 ? `(${poppedCount} popped)` : ''}`}
              className="pointer-events-auto group relative flex flex-col items-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b56674] rounded-full p-1 transition-transform active:scale-90 hover:scale-105"
            >
              <div
                style={{
                  width: `${b.size}px`,
                  height: `${height}px`,
                  background: b.gradient,
                  boxShadow:
                    'inset -6px -10px 18px rgba(120, 62, 84, 0.12), 0 10px 22px -10px rgba(130, 74, 96, 0.25)',
                }}
                className="relative rounded-[50%_50%_47%_47%/54%_54%_46%_46%] border border-white/50"
              >
                <span
                  style={{ background: b.sheen }}
                  className="absolute top-[16%] left-[20%] h-[24%] w-[16%] -rotate-20 rounded-full blur-[1px]"
                />
              </div>
              <span
                style={{ backgroundColor: b.knotColor }}
                className="-mt-0.5 h-1.5 w-2.5 rounded-b-sm"
              />
              <span className="h-10 w-[1px] bg-gradient-to-b from-[#c98a82]/60 to-transparent" />
            </button>
          </motion.div>
        );
      })}
    </div>
  );
}

export function FloatingBalloons({ active }: { active: boolean }) {
  if (!active) return null;
  return <BalloonOverlay />;
}
