import * as THREE from 'three';

/*
 * Procedural material textures drawn on canvas at runtime: no downloaded assets,
 * small sizes (256–512 px), tiled with RepeatWrapping.
 */

type Painter = (ctx: CanvasRenderingContext2D, size: number, rand: () => number) => void;

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function make(size: number, paint: Painter, seed: number, color = true, repeat: [number, number] = [1, 1]) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  paint(ctx, size, seeded(seed));
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 4;
  if (color) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function speckle(ctx: CanvasRenderingContext2D, size: number, rand: () => number, count: number, alpha: number, light = false) {
  for (let i = 0; i < count; i++) {
    const v = light ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},${rand() * alpha})`;
    const r = rand() * 1.6 + 0.3;
    ctx.fillRect(rand() * size, rand() * size, r, r);
  }
}

/** Vertical timber slats (façade cladding). */
export const woodSlats = (repeat: [number, number]) =>
  make(
    256,
    (ctx, n, rand) => {
      const slats = 8;
      const w = n / slats;
      for (let i = 0; i < slats; i++) {
        const tone = 0.85 + rand() * 0.3;
        ctx.fillStyle = `rgb(${Math.round(132 * tone)},${Math.round(86 * tone)},${Math.round(52 * tone)})`;
        ctx.fillRect(i * w, 0, w, n);
        // grain
        for (let g = 0; g < 26; g++) {
          ctx.strokeStyle = `rgba(60,34,18,${0.08 + rand() * 0.14})`;
          ctx.lineWidth = rand() * 1.2 + 0.3;
          const x = i * w + rand() * w;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.bezierCurveTo(x + rand() * 4 - 2, n * 0.3, x + rand() * 4 - 2, n * 0.7, x, n);
          ctx.stroke();
        }
        // shadow gap between slats
        ctx.fillStyle = 'rgba(20,12,8,0.85)';
        ctx.fillRect(i * w + w - 3, 0, 3, n);
      }
    },
    11,
    true,
    repeat,
  );

/** Horizontal deck planks with staggered joints. */
export const deckPlanks = (repeat: [number, number]) =>
  make(
    512,
    (ctx, n, rand) => {
      const rows = 10;
      const h = n / rows;
      for (let r = 0; r < rows; r++) {
        let x = -rand() * n * 0.5;
        while (x < n) {
          const len = n * (0.35 + rand() * 0.4);
          const tone = 0.8 + rand() * 0.35;
          ctx.fillStyle = `rgb(${Math.round(120 * tone)},${Math.round(84 * tone)},${Math.round(56 * tone)})`;
          ctx.fillRect(x, r * h, len, h);
          for (let g = 0; g < 10; g++) {
            ctx.strokeStyle = `rgba(55,35,20,${0.1 + rand() * 0.15})`;
            ctx.lineWidth = 0.8;
            const y = r * h + rand() * h;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + len, y + rand() * 2 - 1);
            ctx.stroke();
          }
          ctx.fillStyle = 'rgba(18,10,6,0.9)';
          ctx.fillRect(x + len - 2, r * h, 2, h);
          x += len;
        }
        ctx.fillStyle = 'rgba(18,10,6,0.95)';
        ctx.fillRect(0, r * h + h - 3, n, 3);
      }
    },
    23,
    true,
    repeat,
  );

/** Board-formed concrete. */
export const concrete = (repeat: [number, number]) =>
  make(
    512,
    (ctx, n, rand) => {
      ctx.fillStyle = '#a7a49d';
      ctx.fillRect(0, 0, n, n);
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = `rgba(${rand() > 0.5 ? 255 : 40},${rand() > 0.5 ? 255 : 40},${rand() > 0.5 ? 255 : 40},${rand() * 0.05})`;
        ctx.beginPath();
        ctx.arc(rand() * n, rand() * n, rand() * 90 + 20, 0, Math.PI * 2);
        ctx.fill();
      }
      speckle(ctx, n, rand, 5000, 0.25);
      speckle(ctx, n, rand, 2000, 0.2, true);
      // formwork boards and tie holes
      for (let y = 0; y < n; y += n / 4) {
        ctx.fillStyle = 'rgba(40,38,34,0.35)';
        ctx.fillRect(0, y, n, 2);
      }
      for (let y = n / 8; y < n; y += n / 4) {
        for (let x = n / 8; x < n; x += n / 4) {
          ctx.fillStyle = 'rgba(30,28,26,0.55)';
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
    37,
    true,
    repeat,
  );

/** Large-format stone paving. */
export const stoneTiles = (repeat: [number, number]) =>
  make(
    512,
    (ctx, n, rand) => {
      const cells = 4;
      const c = n / cells;
      for (let y = 0; y < cells; y++) {
        for (let x = 0; x < cells; x++) {
          const tone = 0.85 + rand() * 0.2;
          ctx.fillStyle = `rgb(${Math.round(150 * tone)},${Math.round(146 * tone)},${Math.round(138 * tone)})`;
          ctx.fillRect(x * c, y * c, c, c);
        }
      }
      speckle(ctx, n, rand, 4000, 0.18);
      ctx.strokeStyle = 'rgba(30,30,30,0.7)';
      ctx.lineWidth = 3;
      for (let i = 0; i <= cells; i++) {
        ctx.beginPath();
        ctx.moveTo(i * c, 0);
        ctx.lineTo(i * c, n);
        ctx.moveTo(0, i * c);
        ctx.lineTo(n, i * c);
        ctx.stroke();
      }
    },
    41,
    true,
    repeat,
  );

/** Lawn. */
export const grass = (repeat: [number, number]) =>
  make(
    256,
    (ctx, n, rand) => {
      ctx.fillStyle = '#24402c';
      ctx.fillRect(0, 0, n, n);
      for (let i = 0; i < 7000; i++) {
        const g = 50 + rand() * 60;
        ctx.strokeStyle = `rgba(${Math.round(g * 0.55)},${Math.round(g)},${Math.round(g * 0.6)},0.55)`;
        ctx.lineWidth = 1;
        const x = rand() * n;
        const y = rand() * n;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + rand() * 2 - 1, y - 2 - rand() * 3);
        ctx.stroke();
      }
    },
    53,
    true,
    repeat,
  );

/** Pool tiles (mosaic). */
export const poolTiles = (repeat: [number, number]) =>
  make(
    256,
    (ctx, n, rand) => {
      const cells = 16;
      const c = n / cells;
      for (let y = 0; y < cells; y++) {
        for (let x = 0; x < cells; x++) {
          const t = 0.85 + rand() * 0.25;
          ctx.fillStyle = `rgb(${Math.round(70 * t)},${Math.round(170 * t)},${Math.round(190 * t)})`;
          ctx.fillRect(x * c, y * c, c - 1.5, c - 1.5);
        }
      }
    },
    61,
    true,
    repeat,
  );

/** Tileable water normal map built from summed sine waves. */
export const waterNormal = () =>
  make(
    256,
    (ctx, n) => {
      const img = ctx.createImageData(n, n);
      const h = (x: number, y: number) =>
        Math.sin((x / n) * Math.PI * 2 * 3 + Math.sin((y / n) * Math.PI * 2 * 2) * 1.2) * 0.5 +
        Math.sin((y / n) * Math.PI * 2 * 4 + (x / n) * Math.PI * 2 * 1) * 0.35 +
        Math.sin(((x + y) / n) * Math.PI * 2 * 5) * 0.15;
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          const dx = h(x + 1, y) - h(x - 1, y);
          const dy = h(x, y + 1) - h(x, y - 1);
          const i = (y * n + x) * 4;
          img.data[i] = 128 + dx * 90;
          img.data[i + 1] = 128 + dy * 90;
          img.data[i + 2] = 255;
          img.data[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    },
    71,
    false,
    [2, 1],
  );

/** Smooth plaster / rendered concrete for slabs. */
export const plaster = (repeat: [number, number]) =>
  make(
    256,
    (ctx, n, rand) => {
      ctx.fillStyle = '#d8d4cc';
      ctx.fillRect(0, 0, n, n);
      speckle(ctx, n, rand, 2500, 0.08);
    },
    83,
    true,
    repeat,
  );
