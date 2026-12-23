"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#5b93ee", "#62bf7a", "#dcb055", "#ee8079", "#f1f0ec"];
const PIECES = 110;
const DURATION_MS = 2600;

/** One burst from both lower corners. Nothing is drawn for people who prefer reduced motion. */
export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [w, h] = [window.innerWidth, window.innerHeight];
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    ctx.scale(ratio, ratio);

    const pieces = Array.from({ length: PIECES }, (_, i) => {
      const left = i % 2 === 0;
      const angle = ((50 + Math.random() * 32) * Math.PI) / 180;
      const speed = Math.sqrt(h) * (0.75 + Math.random() * 0.75) * 34;
      return {
        x: left ? 0 : w,
        y: h,
        vx: Math.cos(angle) * speed * (left ? 1 : -1) * Math.min(1, w / 1000 + 0.35),
        vy: -Math.sin(angle) * speed,
        size: 5 + Math.random() * 5,
        turn: Math.random() * 6,
        spin: (Math.random() - 0.5) * 14,
        color: COLORS[i % COLORS.length],
      };
    });

    const start = performance.now();
    let last = start;
    let frame = requestAnimationFrame(function draw(now) {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = Math.min(1, Math.max(0, (DURATION_MS - (now - start)) / 600));
      for (const p of pieces) {
        p.vy += 1300 * dt;
        p.vx *= 1 - 1.1 * dt;
        p.vy *= 1 - 0.5 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.turn += p.spin * dt;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.turn);
        ctx.fillStyle = p.color;
        // The narrowing width makes each piece look like it's flipping.
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size * Math.abs(Math.cos(p.turn * 1.3)) + 1, p.size / 2);
        ctx.restore();
      }
      if (now - start < DURATION_MS) frame = requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, w, h);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[60] size-full" />;
}
