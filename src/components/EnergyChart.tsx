import { useEffect, useId, useRef, useState } from 'react';
import './EnergyChart.css';

interface EnergyChartProps {
  data: number[]; // 24 hourly kWh values
  /** Index of the hour to emphasise and label. */
  highlight?: number;
  highlightLabel?: string;
  /** Accessible summary of the chart. */
  label: string;
  hourLabel: string;
  unit?: string;
  compact?: boolean;
  /** Optional table view toggle text. Omit to hide the table control. */
  tableLabel?: string;
  locale: string;
}

const PAD = { top: 26, right: 8, bottom: 24, left: 34 };

/** Single-series hourly bar chart: thin rounded bars, recessive grid, hover tooltip, table view. */
export function EnergyChart({
  data,
  highlight,
  highlightLabel,
  label,
  hourLabel,
  unit = 'kWh',
  compact = false,
  tableLabel,
  locale,
}: EnergyChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(480);
  // Draw in real pixels so labels keep their size at every width.
  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setW(Math.max(260, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = compact ? 200 : W > 640 ? 280 : 220;
  const [showTable, setShowTable] = useState(false);
  const tableId = useId();

  const max = Math.max(2, Math.ceil(Math.max(...data) * 2) / 2);
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const slot = innerW / data.length;
  const barW = Math.max(4, slot - 2 - (compact ? 2 : 4)); // ≥2px surface gap between bars
  const y = (v: number) => PAD.top + innerH - (v / max) * innerH;
  const ticks = [0, max / 2, max];
  const fmt = (v: number) => v.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const hourText = (h: number) => `${String(h).padStart(2, '0')}:00`;

  const tip = hover ?? null;

  return (
    <figure className={`energy-chart${compact ? ' energy-chart--compact' : ''}`}>
      <div ref={plotRef} className="energy-chart__plot" onPointerLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="energy-chart__svg">
          {ticks.map((t) => (
            <g key={t}>
              <line className="energy-chart__grid" x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} />
              <text className="energy-chart__axis" x={PAD.left - 6} y={y(t) + 3.5} textAnchor="end">
                {t.toLocaleString(locale, { maximumFractionDigits: 1 })}
              </text>
            </g>
          ))}
          {data.map((v, i) => {
            const x = PAD.left + i * slot + (slot - barW) / 2;
            const top = y(v);
            const h = Math.max(1, PAD.top + innerH - top);
            const r = Math.min(4, barW / 2, h);
            const isHi = i === highlight;
            // rounded data-end, square at the baseline
            const d = `M${x},${top + h} V${top + r} Q${x},${top} ${x + r},${top} H${x + barW - r} Q${x + barW},${top} ${x + barW},${top + r} V${top + h} Z`;
            return (
              <g key={i}>
                <path d={d} className={`energy-chart__bar${isHi ? ' is-highlight' : ''}${hover === i ? ' is-hover' : ''}`} />
                <rect
                  className="energy-chart__hit"
                  x={PAD.left + i * slot}
                  y={PAD.top}
                  width={slot}
                  height={innerH}
                  onPointerEnter={() => setHover(i)}
                  onPointerDown={() => setHover(i)}
                />
              </g>
            );
          })}
          {highlight !== undefined && highlightLabel && (
            <text
              className="energy-chart__hi-label"
              x={PAD.left + highlight * slot + slot / 2}
              y={y(data[highlight]) - 8}
              textAnchor={highlight > 20 ? 'end' : highlight < 3 ? 'start' : 'middle'}
            >
              {highlightLabel}
            </text>
          )}
          {(W < 360 ? [0, 12, 23] : [0, 6, 12, 18, 23]).map((h) => (
            <text key={h} className="energy-chart__axis" x={PAD.left + h * slot + slot / 2} y={H - 6} textAnchor="middle">
              {String(h).padStart(2, '0')}
            </text>
          ))}
          <line className="energy-chart__base" x1={PAD.left} x2={W - PAD.right} y1={PAD.top + innerH} y2={PAD.top + innerH} />
        </svg>

        {tip !== null && (
          <div
            className="energy-chart__tip"
            style={{ left: `${((PAD.left + tip * slot + slot / 2) / W) * 100}%` }}
            aria-hidden="true"
          >
            <span className="energy-chart__tip-h">{hourText(tip)}</span>
            <span className="energy-chart__tip-v tabular">
              {fmt(data[tip])} {unit}
            </span>
          </div>
        )}
      </div>

      {tableLabel && (
        <>
          <button
            type="button"
            className="energy-chart__table-toggle"
            aria-expanded={showTable}
            aria-controls={tableId}
            onClick={() => setShowTable((s) => !s)}
          >
            {tableLabel}
          </button>
          <div id={tableId} hidden={!showTable} className="energy-chart__table-wrap">
            <table className="energy-chart__table">
              <caption className="visually-hidden">{label}</caption>
              <thead>
                <tr>
                  <th scope="col">{hourLabel}</th>
                  <th scope="col">{unit}</th>
                </tr>
              </thead>
              <tbody>
                {data.map((v, i) => (
                  <tr key={i} className={i === highlight ? 'is-highlight' : undefined}>
                    <th scope="row">{hourText(i)}</th>
                    <td className="tabular">{fmt(v)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </figure>
  );
}
