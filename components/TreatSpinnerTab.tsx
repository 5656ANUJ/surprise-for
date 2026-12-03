'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Gift, RotateCw, Sparkles } from 'lucide-react';
import { soundEngine } from '@/lib/sound-engine';
import { useConfetti } from './ConfettiProvider';

interface TreatSegment {
  title: string;
  shortLabel: string;
  color: string;
  note: string;
}

const SEGMENTS: TreatSegment[] = [
  {
    title: 'Unlimited Panipuri',
    shortLabel: 'Unlimited Panipuri',
    color: '#fbdce5',
    note: 'Valid for a full spicy, tangy, crispy panipuri feast with zero plate limits.',
  },
  {
    title: 'Steaming Momos Feast',
    shortLabel: 'Momos Feast',
    color: '#ebe1fb',
    note: 'A warm basket of freshly steamed momos with fiery red chutney on the side.',
  },
  {
    title: 'Luxury Chocolates Box',
    shortLabel: 'Chocolates Box',
    color: '#f8e6df',
    note: 'A hand-picked box of rich, melt-in-the-mouth chocolates just for your sweet tooth.',
  },
  {
    title: 'Crispy Manchurian Bowl',
    shortLabel: 'Manchurian Bowl',
    color: '#fce7ee',
    note: 'Hot, saucy, extra-crispy Manchurian served exactly the way you love it.',
  },
  {
    title: 'Self-Care & Shopping Day',
    shortLabel: 'Self-Care Day',
    color: '#e5dcf9',
    note: 'One guilt-free day dedicated entirely to pampering, shopping, and feeling fabulous.',
  },
  {
    title: 'Main Character Energy',
    shortLabel: 'Main Character',
    color: '#f5ead6',
    note: 'An all-year pass to prioritize yourself, protect your peace, and shine effortlessly.',
  },
];

const WHEEL_SIZE = 380;

export function TreatSpinnerTab() {
  const { launchConfetti } = useConfetti();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotationRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedTreat, setSelectedTreat] = useState<TreatSegment | null>(null);

  const drawWheel = (angleRad: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const target = Math.floor(WHEEL_SIZE * dpr);
    if (canvas.width !== target || canvas.height !== target) {
      canvas.width = target;
      canvas.height = target;
    }

    const cx = WHEEL_SIZE / 2;
    const cy = WHEEL_SIZE / 2;
    const radius = WHEEL_SIZE / 2 - 14;
    const slice = (Math.PI * 2) / SEGMENTS.length;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, WHEEL_SIZE, WHEEL_SIZE);

    // Soft drop shadow
    ctx.fillStyle = 'rgba(122, 62, 82, 0.14)';
    ctx.beginPath();
    ctx.arc(cx, cy + 4, radius + 6, 0, Math.PI * 2);
    ctx.fill();

    // Outer rose-gold rim
    const rimGrad = ctx.createLinearGradient(0, 0, WHEEL_SIZE, WHEEL_SIZE);
    rimGrad.addColorStop(0, '#dfa99d');
    rimGrad.addColorStop(0.5, '#b86c75');
    rimGrad.addColorStop(1, '#dfb5a8');
    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 6, 0, Math.PI * 2);
    ctx.fill();

    // Draw 6 pastel segments
    SEGMENTS.forEach((seg, i) => {
      const start = angleRad + i * slice - Math.PI / 2;
      const end = start + slice;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, start, end);
      ctx.closePath();
      ctx.fillStyle = seg.color;
      ctx.fill();

      ctx.strokeStyle = 'rgba(181, 102, 116, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Segment text along radial bisect
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + slice / 2);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#3c2130';
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(seg.shortLabel, radius - 18, 0);
      ctx.restore();
    });

    // Rim pearl dots
    for (let i = 0; i < 18; i++) {
      const dotAngle = angleRad + (i * Math.PI * 2) / 18;
      const dx = cx + Math.cos(dotAngle) * (radius + 2);
      const dy = cy + Math.sin(dotAngle) * (radius + 2);
      ctx.fillStyle = '#fff9fb';
      ctx.beginPath();
      ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center hub
    ctx.fillStyle = '#fff9fb';
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c5807c';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#9f4f63';
    ctx.font = '600 11px "Playfair Display", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SPIN', cx, cy + 0.5);

    ctx.restore();
  };

  useEffect(() => {
    drawWheel(rotationRef.current);
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleSpin = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setSelectedTreat(null);

    const targetIndex = Math.floor(Math.random() * SEGMENTS.length);
    const slice = (Math.PI * 2) / SEGMENTS.length;

    // Top pointer sits at -PI/2; segment i centers at angleRad + (i + 0.5)*slice - PI/2
    // So winning requires angleRad mod 2PI === -(targetIndex + 0.5)*slice
    const targetMod = (Math.PI * 2 - ((targetIndex + 0.5) * slice)) % (Math.PI * 2);
    const currentMod = ((rotationRef.current % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    let delta = targetMod - currentMod;
    if (delta <= 0) delta += Math.PI * 2;

    const extraSpins = (5 + Math.floor(Math.random() * 2)) * Math.PI * 2;
    const startRot = rotationRef.current;
    const endRot = startRot + extraSpins + delta;

    const durationMs = 4200;
    const startTime = performance.now();
    let lastSliceTick = Math.floor(startRot / slice);

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      // Cubic/Quartic ease-out
      const eased = 1 - Math.pow(1 - t, 4);
      const current = startRot + (endRot - startRot) * eased;
      rotationRef.current = current;
      drawWheel(current);

      const currentSliceTick = Math.floor(current / slice);
      if (currentSliceTick !== lastSliceTick) {
        lastSliceTick = currentSliceTick;
        soundEngine.playWheelTick();
      }

      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        setIsSpinning(false);
        const winning = SEGMENTS[targetIndex];
        setSelectedTreat(winning);
        soundEngine.playCelebrationFanfare();
        launchConfetti({ mode: 'burst', originX: 0.5, originY: 0.45 });
      }
    };

    rafRef.current = window.requestAnimationFrame(step);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
      {/* Left: Interactive Wheel */}
      <div className="lg:col-span-6 rounded-3xl bg-white/92 backdrop-blur-md rose-gold-foil-border p-6 sm:p-8 flex flex-col items-center space-y-5">
        <div className="text-center space-y-1">
          <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#966a7c]">
            Spin for Your Birthday Treat
          </p>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#361f2b]">
            Treat Spinner
          </h3>
        </div>

        {/* Wheel + Top Pointer */}
        <div className="relative flex flex-col items-center">
          {/* Pointer Pin */}
          <div
            aria-hidden="true"
            className="z-10 -mb-3 h-0 w-0 border-x-[12px] border-t-[22px] border-x-transparent border-t-[#9e475e] drop-shadow-sm"
          />
          <button
            type="button"
            onClick={handleSpin}
            disabled={isSpinning}
            aria-label="Spin the birthday treat wheel"
            className="rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#e8b4be] disabled:cursor-wait"
          >
            <canvas
              ref={canvasRef}
              className="w-[290px] h-[290px] sm:w-[360px] sm:h-[360px] block"
            />
          </button>
        </div>

        <button
          type="button"
          onClick={handleSpin}
          disabled={isSpinning}
          className="min-h-[48px] px-7 py-3 rounded-xl rose-gold-gradient text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:brightness-105 active:scale-[0.98] disabled:opacity-60 flex items-center gap-2 cursor-pointer"
        >
          <RotateCw className={`h-4 w-4 ${isSpinning ? 'animate-spin' : ''}`} />
          <span>{isSpinning ? 'Spinning the Wheel...' : 'Spin the Treat Wheel'}</span>
        </button>
      </div>

      {/* Right: Redeemable Treat Voucher */}
      <div className="lg:col-span-6">
        {selectedTreat ? (
          <div className="rounded-3xl bg-gradient-to-br from-[#fff8fa] via-[#fcf0f5] to-[#f4ecfb] p-3 sm:p-4 rose-gold-foil-border">
            <div className="rounded-2xl border-2 border-dashed border-[#c98a82] bg-white/85 px-6 py-8 sm:px-8 sm:py-10 text-center space-y-5">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fdf0f4] border border-[#e6c4ce] text-[#b56674]">
                <Gift className="h-6 w-6" />
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#966a7c]">
                  Official Birthday Voucher · Pratiksha
                </p>
                <h4 className="font-display text-2xl sm:text-3xl font-semibold text-[#361f2b]">
                  {selectedTreat.title}
                </h4>
              </div>

              <p className="mx-auto max-w-md text-sm sm:text-[15px] leading-relaxed text-[#6b4d5d]">
                {selectedTreat.note}
              </p>

              <div className="pt-4 border-t border-[#f0dce3] flex flex-wrap items-center justify-between gap-2 text-xs text-[#876576]">
                <span>Redeemable Anytime</span>
                <span aria-hidden="true">·</span>
                <span>No Expiry Date</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#9f4f63]">100% Yours</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl bg-white/88 backdrop-blur-md rose-gold-foil-border p-8 sm:p-10 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f7f0fb] text-[#8d5c86]">
              <Sparkles className="h-5 w-5" />
            </div>
            <h4 className="font-display text-2xl font-semibold text-[#361f2b]">
              Your Treat Voucher Awaits
            </h4>
            <p className="mx-auto max-w-sm text-sm text-[#6d4f5f] leading-relaxed">
              Give the pastel wheel a spin to unlock a redeemable birthday treat voucher—from
              unlimited panipuri to pure main character energy.
            </p>
            <div className="pt-2 grid grid-cols-2 gap-2 text-xs text-[#7c5d6d] max-w-sm mx-auto text-left">
              {SEGMENTS.map((seg) => (
                <div key={seg.title} className="truncate py-1">
                  · {seg.title}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
