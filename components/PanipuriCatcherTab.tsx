'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Play, RotateCcw, Trophy } from 'lucide-react';
import { soundEngine } from '@/lib/sound-engine';
import { useConfetti } from './ConfettiProvider';

type GamePhase = 'READY' | 'PLAYING' | 'FINISHED';
type FoodKind = 'panipuri' | 'momo' | 'chocolate' | 'manchurian' | 'chili';

interface FallingItem {
  id: number;
  kind: FoodKind;
  x: number; // 0..ARENA_W
  y: number;
  vy: number;
  radius: number;
  wobblePhase: number;
}

interface FloatingScore {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  alpha: number;
}

const ARENA_W = 540;
const ARENA_H = 400;
const PLATE_W = 104;
const PLATE_Y = ARENA_H - 36;
const ROUND_SECONDS = 30;
const HIGHSCORE_KEY = 'pratiksha_panipuri_highscore_v1';

const FOOD_META: Record<FoodKind, { label: string; points: number; weight: number }> = {
  panipuri: { label: 'Panipuri', points: 2, weight: 0.25 },
  momo: { label: 'Momos', points: 1, weight: 0.22 },
  chocolate: { label: 'Chocolate', points: 1, weight: 0.18 },
  manchurian: { label: 'Manchurian', points: 1, weight: 0.18 },
  chili: { label: 'Burnt Chili', points: -1, weight: 0.17 },
};

function pickFoodKind(): FoodKind {
  const r = Math.random();
  let acc = 0;
  for (const [kind, meta] of Object.entries(FOOD_META) as [FoodKind, { weight: number }][]) {
    acc += meta.weight;
    if (r <= acc) return kind;
  }
  return 'panipuri';
}

function drawFoodItem(ctx: CanvasRenderingContext2D, item: FallingItem) {
  ctx.save();
  ctx.translate(item.x, item.y);

  switch (item.kind) {
    case 'panipuri': {
      // Crispy golden puri shell
      ctx.fillStyle = '#e5a95c';
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b97732';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Mint pani filling top
      ctx.fillStyle = '#6db878';
      ctx.beginPath();
      ctx.ellipse(0, -3, 10, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tiny tamarind/sev garnish
      ctx.fillStyle = '#f5d782';
      ctx.fillRect(-5, -4, 4, 2);
      ctx.fillRect(2, -2, 4, 2);
      break;
    }
    case 'momo': {
      // Soft pleated dumpling
      ctx.fillStyle = '#fffaf3';
      ctx.strokeStyle = '#d9c4b0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-16, 6);
      ctx.quadraticCurveTo(-15, -13, 0, -15);
      ctx.quadraticCurveTo(15, -13, 16, 6);
      ctx.quadraticCurveTo(0, 12, -16, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pleat lines
      ctx.strokeStyle = '#d6bfa8';
      ctx.lineWidth = 1.4;
      [-6, 0, 6].forEach((px) => {
        ctx.beginPath();
        ctx.moveTo(0, -13);
        ctx.lineTo(px, 2);
        ctx.stroke();
      });
      break;
    }
    case 'chocolate': {
      // Rich cocoa truffle square
      ctx.fillStyle = '#5c3329';
      ctx.strokeStyle = '#3b1e17';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-14, -12, 28, 24, 5);
      ctx.fill();
      ctx.stroke();

      // Rose-gold foil ribbon
      ctx.fillStyle = '#dfb0a4';
      ctx.fillRect(-14, -3, 28, 6);
      ctx.fillRect(-3, -12, 6, 24);
      break;
    }
    case 'manchurian': {
      // Spiced Manchurian ball
      ctx.fillStyle = '#a83c2b';
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#732116';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Glossy glaze + spring onion garnish
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(-5, -5, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#73b865';
      ctx.fillRect(1, -6, 5, 2.5);
      ctx.fillRect(-4, 4, 4, 2.5);
      break;
    }
    case 'chili': {
      // Burnt chili warning halo
      ctx.fillStyle = 'rgba(72, 24, 30, 0.14)';
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, Math.PI * 2);
      ctx.fill();

      // Curved charred chili body
      ctx.fillStyle = '#40181c';
      ctx.strokeStyle = '#9e262e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, -12);
      ctx.quadraticCurveTo(13, -6, 9, 14);
      ctx.quadraticCurveTo(-2, 8, -6, -12);
      ctx.fill();
      ctx.stroke();

      // Stem
      ctx.strokeStyle = '#5b7242';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-6, -12);
      ctx.lineTo(-10, -17);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

export function PanipuriCatcherTab() {
  const { launchConfetti } = useConfetti();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [phase, setPhase] = useState<GamePhase>('READY');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [highScore, setHighScore] = useState(0);

  // Mutable simulation refs for 60fps loop
  const plateXRef = useRef(ARENA_W / 2);
  const scoreRef = useRef(0);
  const itemsRef = useRef<FallingItem[]>([]);
  const popupsRef = useRef<FloatingScore[]>([]);
  const keysHeldRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });
  const isDraggingRef = useRef(false);
  const nextIdRef = useRef(1);
  const lastSpawnRef = useRef(0);
  const phaseRef = useRef<GamePhase>('READY');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(HIGHSCORE_KEY);
        if (saved) {
          const parsed = Number(saved);
          if (!Number.isNaN(parsed)) setHighScore(parsed);
        }
      } catch {
        // Ignore storage read issues
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const startRound = useCallback(() => {
    soundEngine.playChime(920);
    scoreRef.current = 0;
    plateXRef.current = ARENA_W / 2;
    itemsRef.current = [];
    popupsRef.current = [];
    lastSpawnRef.current = 0;
    phaseRef.current = 'PLAYING';
    setScore(0);
    setTimeLeft(ROUND_SECONDS);
    setPhase('PLAYING');
  }, []);

  // Countdown timer
  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          phaseRef.current = 'FINISHED';
          setPhase('FINISHED');
          if (scoreRef.current >= 10) {
            soundEngine.playCelebrationFanfare();
            launchConfetti({ mode: 'burst', originX: 0.5, originY: 0.45 });
          } else {
            soundEngine.playChime(784);
          }
          setHighScore((best) => {
            const nextBest = Math.max(best, scoreRef.current);
            try {
              window.localStorage.setItem(HIGHSCORE_KEY, String(nextBest));
            } catch {
              // Ignore storage write issues
            }
            return nextBest;
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [phase, launchConfetti]);

  // Keyboard support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phaseRef.current !== 'PLAYING') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysHeldRef.current.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysHeldRef.current.right = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysHeldRef.current.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysHeldRef.current.right = false;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Main 60fps canvas render & physics loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        const dpr = window.devicePixelRatio || 1;
        const targetW = Math.floor(ARENA_W * dpr);
        const targetH = Math.floor(ARENA_H * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }

        // Update simulation only while playing
        if (phaseRef.current === 'PLAYING') {
          const speed = 370;
          if (keysHeldRef.current.left) {
            plateXRef.current -= speed * dt;
          }
          if (keysHeldRef.current.right) {
            plateXRef.current += speed * dt;
          }
          plateXRef.current = Math.max(
            PLATE_W / 2 + 8,
            Math.min(ARENA_W - PLATE_W / 2 - 8, plateXRef.current)
          );

          // Spawn items every ~540ms
          if (now - lastSpawnRef.current > 540) {
            lastSpawnRef.current = now;
            const kind = pickFoodKind();
            itemsRef.current.push({
              id: nextIdRef.current++,
              kind,
              x: 28 + Math.random() * (ARENA_W - 56),
              y: -22,
              vy: 155 + Math.random() * 115,
              radius: 17,
              wobblePhase: Math.random() * Math.PI * 2,
            });
          }

          const nextItems: FallingItem[] = [];
          for (const item of itemsRef.current) {
            item.y += item.vy * dt;
            item.wobblePhase += dt * 3.5;
            item.x += Math.sin(item.wobblePhase) * 18 * dt;

            // Plate collision box
            const hitY = item.y + item.radius >= PLATE_Y - 8 && item.y - item.radius <= PLATE_Y + 14;
            const hitX = Math.abs(item.x - plateXRef.current) <= PLATE_W / 2 + 8;

            if (hitY && hitX) {
              const pts = FOOD_META[item.kind].points;
              scoreRef.current = Math.max(0, scoreRef.current + pts);
              setScore(scoreRef.current);

              if (pts > 0) {
                soundEngine.playCatchGood(item.kind === 'panipuri');
              } else {
                soundEngine.playCatchBad();
              }

              popupsRef.current.push({
                id: nextIdRef.current++,
                x: item.x,
                y: PLATE_Y - 22,
                text: pts > 0 ? `+${pts}` : `${pts}`,
                color: pts === 2 ? '#b56674' : pts > 0 ? '#5b8a64' : '#9c2c38',
                alpha: 1,
              });
            } else if (item.y < ARENA_H + 30) {
              nextItems.push(item);
            }
          }
          itemsRef.current = nextItems;

          // Update floating popups
          popupsRef.current = popupsRef.current
            .map((p) => ({ ...p, y: p.y - 42 * dt, alpha: p.alpha - 1.45 * dt }))
            .filter((p) => p.alpha > 0.04);
        }

        // Draw frame
        ctx.save();
        ctx.scale(dpr, dpr);

        const bg = ctx.createLinearGradient(0, 0, 0, ARENA_H);
        bg.addColorStop(0, '#fff9fb');
        bg.addColorStop(1, '#f7effb');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, ARENA_W, ARENA_H);

        // Soft dotted tablecloth guide line near bottom
        ctx.strokeStyle = 'rgba(181, 102, 116, 0.14)';
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 6]);
        ctx.beginPath();
        ctx.moveTo(20, PLATE_Y + 18);
        ctx.lineTo(ARENA_W - 20, PLATE_Y + 18);
        ctx.stroke();
        ctx.setLineDash([]);

        // Falling treats
        for (const item of itemsRef.current) {
          drawFoodItem(ctx, item);
        }

        // Serving plate
        const px = plateXRef.current;
        ctx.save();
        ctx.translate(px, PLATE_Y);
        // Shadow
        ctx.fillStyle = 'rgba(110, 53, 82, 0.14)';
        ctx.beginPath();
        ctx.ellipse(0, 11, PLATE_W * 0.44, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Outer rose-gold plate rim
        const plateGrad = ctx.createLinearGradient(-PLATE_W / 2, 0, PLATE_W / 2, 0);
        plateGrad.addColorStop(0, '#d9a49c');
        plateGrad.addColorStop(0.5, '#f6e1dc');
        plateGrad.addColorStop(1, '#c98689');
        ctx.fillStyle = plateGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, PLATE_W / 2, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        // Inner porcelain center
        ctx.fillStyle = '#fffafb';
        ctx.beginPath();
        ctx.ellipse(0, -1, PLATE_W * 0.37, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Floating score popups
        ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        for (const p of popupsRef.current) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.fillStyle = p.color;
          ctx.fillText(p.text, p.x, p.y);
          ctx.restore();
        }

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const updatePlateFromPointer = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0) return;
    const normalizedX = ((clientX - rect.left) / rect.width) * ARENA_W;
    plateXRef.current = Math.max(
      PLATE_W / 2 + 8,
      Math.min(ARENA_W - PLATE_W / 2 - 8, normalizedX)
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* Arena Column */}
      <div className="lg:col-span-8 rounded-3xl bg-white/92 backdrop-blur-md rose-gold-foil-border p-4 sm:p-6 space-y-4">
        {/* Top Game HUD */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f3e2e9] pb-3.5">
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#361f2b]">
              Panipuri Catcher
            </h3>
            <p className="text-xs text-[#7c5d6d]">
              Drag the plate or use arrows to catch treats
            </p>
          </div>

          <div className="flex items-center gap-4 text-sm tabular-nums">
            <div className="text-right">
              <span className="block text-[11px] uppercase tracking-wider text-[#8e6d7e]">
                Score
              </span>
              <span className="text-lg font-bold text-[#361f2b]">{score}</span>
            </div>
            <div className="h-7 w-[1px] bg-[#ebd6df]" />
            <div className="text-right">
              <span className="block text-[11px] uppercase tracking-wider text-[#8e6d7e]">
                Best
              </span>
              <span className="text-lg font-semibold text-[#8e5368]">{highScore}</span>
            </div>
            <div className="h-7 w-[1px] bg-[#ebd6df]" />
            <div className="text-right">
              <span className="block text-[11px] uppercase tracking-wider text-[#8e6d7e]">
                Time
              </span>
              <span
                className={`text-lg font-bold ${
                  timeLeft <= 6 && phase === 'PLAYING' ? 'text-[#b53f59]' : 'text-[#361f2b]'
                }`}
              >
                {timeLeft}s
              </span>
            </div>
          </div>
        </div>

        {/* Interactive Play Canvas */}
        <div className="relative overflow-hidden rounded-2xl border border-[#ead4de] bg-[#fff9fb] touch-none select-none">
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              if (phase !== 'PLAYING') return;
              isDraggingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              updatePlateFromPointer(e.clientX);
            }}
            onPointerMove={(e) => {
              if (phase !== 'PLAYING' || !isDraggingRef.current) return;
              updatePlateFromPointer(e.clientX);
            }}
            onPointerUp={() => {
              isDraggingRef.current = false;
            }}
            onPointerCancel={() => {
              isDraggingRef.current = false;
            }}
            className="block w-full aspect-[540/400] cursor-ew-resize"
          />

          {/* Ready Overlay */}
          {phase === 'READY' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#fff8fa]/86 backdrop-blur-[2px] p-6 text-center space-y-4">
              <h4 className="font-display text-2xl sm:text-3xl font-semibold text-[#361f2b]">
                Ready for a Foodie Dash?
              </h4>
              <p className="max-w-sm text-sm text-[#6b4d5d] leading-relaxed">
                You have 30 seconds to catch crispy Panipuri (+2), Momos (+1), Chocolates (+1), and
                Manchurian (+1). Dodge the burnt chilies (-1)!
              </p>
              <button
                type="button"
                onClick={startRound}
                className="min-h-[48px] px-6 py-3 rounded-xl rose-gold-gradient text-sm font-semibold text-white shadow-sm transition-transform hover:brightness-105 active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                <Play className="h-4 w-4" />
                <span>Start Game</span>
              </button>
            </div>
          )}

          {/* Finished Overlay */}
          {phase === 'FINISHED' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#fff8fa]/90 backdrop-blur-xs p-6 text-center space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fdf0f4] border border-[#e6c4ce] text-[#b56674]">
                <Trophy className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#966a7c]">
                  Time&apos;s Up!
                </p>
                <h4 className="font-display text-3xl font-semibold text-[#361f2b] tabular-nums">
                  {score} Points
                </h4>
                <p className="text-sm text-[#6d4f5f]">
                  {score >= 18
                    ? 'Absolute Panipuri Queen! Unlimited plates unlocked.'
                    : score >= 10
                      ? 'Deliciously quick reflexes!'
                      : 'Warm-up round complete—ready for seconds?'}
                </p>
              </div>
              <button
                type="button"
                onClick={startRound}
                className="min-h-[48px] px-6 py-3 rounded-xl rose-gold-gradient text-sm font-semibold text-white shadow-sm transition-transform hover:brightness-105 active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Play Again</span>
              </button>
            </div>
          )}
        </div>

        {/* Mobile / Ergonomic Left & Right Plate Buttons */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={phase !== 'PLAYING'}
            onPointerDown={() => {
              keysHeldRef.current.left = true;
            }}
            onPointerUp={() => {
              keysHeldRef.current.left = false;
            }}
            onPointerLeave={() => {
              keysHeldRef.current.left = false;
            }}
            onClick={() => {
              if (phase === 'PLAYING') {
                plateXRef.current = Math.max(PLATE_W / 2 + 8, plateXRef.current - 34);
              }
            }}
            className="flex-1 min-h-[48px] rounded-xl border border-[#e6ced8] bg-[#fffafb] text-sm font-semibold text-[#4d2f3e] transition-colors hover:bg-[#fdf1f5] active:scale-[0.98] disabled:opacity-45 flex items-center justify-center gap-2 cursor-pointer select-none"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Move Left</span>
          </button>

          <button
            type="button"
            disabled={phase !== 'PLAYING'}
            onPointerDown={() => {
              keysHeldRef.current.right = true;
            }}
            onPointerUp={() => {
              keysHeldRef.current.right = false;
            }}
            onPointerLeave={() => {
              keysHeldRef.current.right = false;
            }}
            onClick={() => {
              if (phase === 'PLAYING') {
                plateXRef.current = Math.min(ARENA_W - PLATE_W / 2 - 8, plateXRef.current + 34);
              }
            }}
            className="flex-1 min-h-[48px] rounded-xl border border-[#e6ced8] bg-[#fffafb] text-sm font-semibold text-[#4d2f3e] transition-colors hover:bg-[#fdf1f5] active:scale-[0.98] disabled:opacity-45 flex items-center justify-center gap-2 cursor-pointer select-none"
          >
            <span>Move Right</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Right Column: Treat Scoring Guide */}
      <aside className="lg:col-span-4 rounded-3xl bg-white/90 backdrop-blur-md rose-gold-foil-border p-6 space-y-5">
        <div className="space-y-1 border-b border-[#f3e2e9] pb-3.5">
          <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#966a7c]">
            Menu Guide
          </p>
          <h4 className="font-display text-xl font-semibold text-[#361f2b]">
            What&apos;s Falling
          </h4>
        </div>

        <ul className="divide-y divide-[#f5e7ed] text-sm">
          <li className="py-3 flex items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-[#361f2b]">Crispy Panipuri</p>
              <p className="text-xs text-[#7c5d6d]">Golden puri + tangy mint pani</p>
            </div>
            <span className="font-bold tabular-nums text-[#b56674]">+2 pts</span>
          </li>
          <li className="py-3 flex items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-[#361f2b]">Steaming Momos</p>
              <p className="text-xs text-[#7c5d6d]">Soft pleated dumplings</p>
            </div>
            <span className="font-semibold tabular-nums text-[#5b8a64]">+1 pt</span>
          </li>
          <li className="py-3 flex items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-[#361f2b]">Luxury Chocolates</p>
              <p className="text-xs text-[#7c5d6d]">Rose-gold wrapped truffles</p>
            </div>
            <span className="font-semibold tabular-nums text-[#5b8a64]">+1 pt</span>
          </li>
          <li className="py-3 flex items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-[#361f2b]">Crispy Manchurian</p>
              <p className="text-xs text-[#7c5d6d]">Glazed spicy treat</p>
            </div>
            <span className="font-semibold tabular-nums text-[#5b8a64]">+1 pt</span>
          </li>
          <li className="py-3 flex items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-[#361f2b]">Burnt Chili</p>
              <p className="text-xs text-[#7c5d6d]">Dodge these on your plate!</p>
            </div>
            <span className="font-semibold tabular-nums text-[#a63448]">-1 pt</span>
          </li>
        </ul>
      </aside>
    </div>
  );
}
