import React, { useMemo, useState } from 'react';
import { parsePolylinePoints, ScenarioData } from '../data/ponScenarios';

interface VarianceTraceCardProps {
  scenario: ScenarioData;
  isLiveStream: boolean;
  onToggleLiveStream: () => void;
  liveTick: number;
}

export const VarianceTraceCard: React.FC<VarianceTraceCardProps> = ({
  scenario,
  isLiveStream,
  onToggleLiveStream,
  liveTick,
}) => {
  const [hoverX, setHoverX] = useState<number | null>(null);

  const zPoints = useMemo(() => {
    const base = parsePolylinePoints(scenario.traceZPoints);
    if (!isLiveStream || liveTick === 0) return base;
    return base.map((pt, idx) => {
      const wave = Math.sin(liveTick * 0.8 + idx * 1.4) * 2.2;
      return { x: pt.x, y: Math.max(20, Math.min(128, Number((pt.y + wave).toFixed(1)))) };
    });
  }, [scenario.traceZPoints, isLiveStream, liveTick]);

  const pofPoints = useMemo(() => {
    const base = parsePolylinePoints(scenario.tracePofPoints);
    if (!isLiveStream || liveTick === 0) return base;
    return base.map((pt, idx) => {
      const wave = Math.cos(liveTick * 0.7 + idx * 1.1) * 1.6;
      return { x: pt.x, y: Math.max(20, Math.min(128, Number((pt.y + wave).toFixed(1)))) };
    });
  }, [scenario.tracePofPoints, isLiveStream, liveTick]);

  const zPointsStr = zPoints.map((p) => `${p.x},${p.y}`).join(' ');
  const pofPointsStr = pofPoints.map((p) => `${p.x},${p.y}`).join(' ');

  const interpolateY = (pts: Array<{ x: number; y: number }>, targetX: number): number => {
    if (pts.length === 0) return 120;
    if (targetX <= pts[0].x) return pts[0].y;
    if (targetX >= pts[pts.length - 1].x) return pts[pts.length - 1].y;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      if (targetX >= a.x && targetX <= b.x) {
        const ratio = (targetX - a.x) / (b.x - a.x || 1);
        return a.y + ratio * (b.y - a.y);
      }
    }
    return pts[pts.length - 1].y;
  };

  const hoverMetrics = useMemo(() => {
    if (hoverX === null) return null;
    const clampedX = Math.max(40, Math.min(680, hoverX));
    const timeSec = Math.round(((clampedX - 40) / 640) * 120);
    const zY = interpolateY(zPoints, clampedX);
    const pofY = interpolateY(pofPoints, clampedX);
    // Map SVG y [125..26] to Z-score [0.2..4.6] and POF ADC [3120..1420]
    const zScore = Math.max(0.1, ((126 - zY) / 96) * 4.5).toFixed(2);
    const pofAdc = Math.round(3120 - Math.max(0, (124 - pofY) / 98) * 1700);
    return { x: clampedX, zY, pofY, timeSec, zScore, pofAdc };
  }, [hoverX, zPoints, pofPoints]);

  const legendColorClass =
    scenario.traceLegendTone === 'error'
      ? 'text-light-error'
      : scenario.traceLegendTone === 'tertiary'
        ? 'text-light-tertiary'
        : 'text-success';

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const svgX = ((e.clientX - rect.left) / rect.width) * 700;
    setHoverX(svgX);
  };

  return (
    <article
      data-component-id="card-elevated"
      data-component-type="card"
      data-component-variant="elevated"
      className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
    >
      <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div>
          <h2 className="font-title text-title-lg text-light-on-surface">
            Sliding-Window Variance Z-Score &amp; POF Trace (120 s)
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {scenario.traceSubtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-md font-mono text-mono-sm">
          <span className={legendColorClass}>{scenario.traceLegendLabel}</span>
          <span className="text-light-tertiary">● POF Intensity</span>
          <button
            type="button"
            onClick={onToggleLiveStream}
            className={`px-gutter-sm py-gutter-xs rounded border font-mono text-[12px] transition-colors duration-state-change whitespace-nowrap ${
              isLiveStream
                ? 'border-light-primary bg-light-primary text-light-on-primary'
                : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:border-light-primary'
            }`}
          >
            {isLiveStream ? 'PAUSE STREAM' : 'SIMULATE 1.0 Hz'}
          </button>
        </div>
      </header>

      <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md">
        <svg
          viewBox="0 0 700 160"
          className="w-full h-auto cursor-crosshair"
          role="img"
          aria-label="120 second optical power z-score time series"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverX(null)}
        >
          {/* Grid lines */}
          <line
            x1="40"
            y1="30"
            x2="680"
            y2="30"
            stroke="#BCC9CA"
            strokeDasharray="4 4"
            strokeWidth="1"
          />
          <line
            x1="40"
            y1="80"
            x2="680"
            y2="80"
            stroke="#BCC9CA"
            strokeDasharray="4 4"
            strokeWidth="1"
          />
          <line x1="40" y1="130" x2="680" y2="130" stroke="#6D797A" strokeWidth="1" />

          {/* t=60s marker */}
          <line
            x1="360"
            y1="15"
            x2="360"
            y2="130"
            stroke="#40456A"
            strokeDasharray="3 3"
            strokeWidth="1.5"
          />
          <text
            x="366"
            y="25"
            fill="#40456A"
            fontFamily="Ubuntu Mono, monospace"
            fontSize="11"
          >
            t=60s Fault Onset
          </text>

          {/* Threshold */}
          <line
            x1="40"
            y1="62"
            x2="680"
            y2="62"
            stroke="#00666C"
            strokeDasharray="6 3"
            strokeWidth="1"
          />
          <text
            x="44"
            y="56"
            fill="#00666C"
            fontFamily="Ubuntu Mono, monospace"
            fontSize="10"
          >
            1% FA Threshold
          </text>

          {/* Z-Score Trace */}
          <polyline
            id="noc-trace-z"
            fill="none"
            stroke={scenario.traceZColor}
            strokeWidth="2.5"
            points={zPointsStr}
          />
          {/* POF Trace (Amber) */}
          <polyline
            id="noc-trace-pof"
            fill="none"
            stroke="#7B5500"
            strokeWidth="2"
            points={pofPointsStr}
          />

          {/* Interactive Crosshair */}
          {hoverMetrics && (
            <g pointerEvents="none">
              <line
                x1={hoverMetrics.x}
                y1="18"
                x2={hoverMetrics.x}
                y2="130"
                stroke="#171C1D"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <circle cx={hoverMetrics.x} cy={hoverMetrics.zY} r="4" fill={scenario.traceZColor} />
              <circle cx={hoverMetrics.x} cy={hoverMetrics.pofY} r="3.5" fill="#7B5500" />
            </g>
          )}

          <text x="40" y="148" fill="#3D494A" fontFamily="Ubuntu Mono, monospace" fontSize="10">
            0 s
          </text>
          <text x="355" y="148" fill="#3D494A" fontFamily="Ubuntu Mono, monospace" fontSize="10">
            60 s
          </text>
          <text x="655" y="148" fill="#3D494A" fontFamily="Ubuntu Mono, monospace" fontSize="10">
            120 s
          </text>
        </svg>

        <div className="mt-gutter-xs flex items-center justify-between font-mono text-[12px] text-light-on-surface-variant tabular-nums">
          {hoverMetrics ? (
            <span>
              t = {hoverMetrics.timeSec} s · Z-Score = {hoverMetrics.zScore} · POF ={' '}
              {hoverMetrics.pofAdc.toLocaleString()} ADC
            </span>
          ) : (
            <span>Hover trace to scrub 120 s telemetry window (20-sample sliding variance)</span>
          )}
          <span>{isLiveStream ? 'STREAM: LIVE (1.0 Hz)' : 'STREAM: SNAPSHOT'}</span>
        </div>
      </div>
    </article>
  );
};
