import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

/* Turntable sprite: 36 frames (6 × 6) of 560 × 420, rendered at -22° … +22° in render-lab. */
const FRAMES = 36;
const COLS = 6;
const FW = 560;
const FH = 420;
const PERIOD = 11000; // ms for one full swing there and back

/**
 * Product image with a slow 3D turn. The still render is always present; once the sprite
 * has decoded, a canvas cross-fades neighbouring frames so the motion stays smooth.
 * Stops when off-screen and never runs with reduced motion.
 */
export function ProductSpin({ id, alt }: { id: string; alt: string }) {
  const reduce = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (reduce) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let alive = true;
    let raf = 0;
    let visible = true;
    const sprite = new Image();
    sprite.src = `/images/devices/spin/${id}.webp`;
    const start = performance.now();

    const frame = (i: number) => [(i % COLS) * FW, Math.floor(i / COLS) * FH] as const;
    const draw = (now: number) => {
      if (!alive) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      // sine swing starting from the middle frame (the still render's pose)
      const f = ((Math.sin(((now - start) / PERIOD) * Math.PI * 2) + 1) / 2) * (FRAMES - 1);
      const i0 = Math.floor(f);
      const i1 = Math.min(FRAMES - 1, i0 + 1);
      const [x0, y0] = frame(i0);
      const [x1, y1] = frame(i1);
      ctx.globalAlpha = 1;
      ctx.drawImage(sprite, x0, y0, FW, FH, 0, 0, w, h);
      ctx.globalAlpha = f - i0;
      ctx.drawImage(sprite, x1, y1, FW, FH, 0, 0, w, h);
      if (visible) raf = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && sprite.complete && sprite.naturalWidth) raf = requestAnimationFrame(draw);
    });

    sprite
      .decode()
      .then(() => {
        if (!alive) return;
        setReady(true);
        io.observe(canvas);
        raf = requestAnimationFrame(draw);
      })
      .catch(() => undefined);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [id, reduce]);

  return (
    <>
      <img src={`/images/devices/${id}.webp`} alt={alt} width={800} height={600} decoding="async" />
      {!reduce && <canvas ref={canvasRef} className={`device-detail__spin${ready ? ' is-ready' : ''}`} aria-hidden="true" />}
    </>
  );
}
