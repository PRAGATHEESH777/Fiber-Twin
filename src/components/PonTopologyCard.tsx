import React from 'react';
import { BranchTelemetry, ScenarioData, SegmentId } from '../data/ponScenarios';

interface PonTopologyCardProps {
  scenario: ScenarioData;
  selectedBranchId: 'B1' | 'B2' | 'B3' | 'B4' | null;
  selectedSegmentId: SegmentId | null;
  onSelectBranch: (branchId: 'B1' | 'B2' | 'B3' | 'B4' | null) => void;
  onSelectPof: () => void;
}

const BRANCH_COORDS: Record<
  'B1' | 'B2' | 'B3' | 'B4',
  { lineY2: number; rectY: number; textY: number; ontY: number }
> = {
  B1: { lineY2: 42, rectY: 26, textY: 46, ontY: 42 },
  B2: { lineY2: 100, rectY: 84, textY: 104, ontY: 100 },
  B3: { lineY2: 160, rectY: 144, textY: 164, ontY: 160 },
  B4: { lineY2: 218, rectY: 202, textY: 222, ontY: 218 },
};

export const PonTopologyCard: React.FC<PonTopologyCardProps> = ({
  scenario,
  selectedBranchId,
  selectedSegmentId,
  onSelectBranch,
  onSelectPof,
}) => {
  const statusClasses =
    scenario.statusTone === 'success'
      ? 'inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm'
      : scenario.statusTone === 'error'
        ? 'inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm'
        : 'inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-tertiary text-light-on-tertiary font-label text-label-sm';

  const activeBranch: BranchTelemetry | null = selectedBranchId
    ? scenario.branches[selectedBranchId]
    : null;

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
            1:32 Two-Stage PON Topology Graph
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            OLT -&gt; 1:4 Primary Splitter -&gt; Four 1:8 Secondary Splitters -&gt; 32 ONT Endpoints
          </p>
        </div>
        <span id="noc-map-status" className={statusClasses}>
          {scenario.statusText}
        </span>
      </header>

      <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md">
        <svg
          viewBox="0 0 720 260"
          className="w-full h-auto select-none"
          role="img"
          aria-label="1:32 PON topology map"
        >
          {/* Feeder */}
          <line
            id="noc-feeder"
            x1="82"
            y1="130"
            x2="210"
            y2="130"
            stroke={scenario.feederStroke}
            strokeWidth={selectedSegmentId === 'SEG-FD-01' ? 7 : 5}
            strokeLinecap="round"
          />
          <text
            x="146"
            y="118"
            textAnchor="middle"
            fill="#3D494A"
            fontFamily="Ubuntu Mono, monospace"
            fontSize="11"
          >
            SEG-FD-01
          </text>

          {/* 4 Branches */}
          {(['B1', 'B2', 'B3', 'B4'] as const).map((bKey) => {
            const branch = scenario.branches[bKey];
            const coords = BRANCH_COORDS[bKey];
            const isSelected = selectedBranchId === bKey;
            const isFault = branch.isHighlighted;
            return (
              <g
                key={bKey}
                className="cursor-pointer"
                onClick={() => onSelectBranch(isSelected ? null : bKey)}
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${branch.label} (${branch.ontRange})`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectBranch(isSelected ? null : bKey);
                  }
                }}
              >
                <line
                  x1="250"
                  y1="130"
                  x2="400"
                  y2={coords.lineY2}
                  stroke={branch.strokeColor}
                  strokeWidth={isFault || isSelected ? 5 : 3}
                  strokeLinecap="round"
                />
                <rect
                  x="400"
                  y={coords.rectY}
                  width="68"
                  height="32"
                  rx="6"
                  fill={branch.nodeFill}
                  stroke={isSelected ? '#00666C' : branch.nodeStroke}
                  strokeWidth={isFault || isSelected ? 2 : 1.5}
                />
                <text
                  x="434"
                  y={coords.textY}
                  textAnchor="middle"
                  fill={branch.nodeTextColor}
                  fontFamily="Ubuntu Mono, monospace"
                  fontSize="11"
                  fontWeight={isFault || isSelected ? '700' : '400'}
                >
                  {branch.label}
                </text>

                {/* Drop line + ONT group */}
                <line
                  x1="468"
                  y1={coords.ontY}
                  x2="535"
                  y2={coords.ontY}
                  stroke={isFault ? branch.strokeColor : '#BCC9CA'}
                  strokeWidth={isFault ? 2.5 : 2}
                />
                <circle cx="545" cy={coords.ontY} r="8" fill={branch.ontColor} />
                <text
                  x="562"
                  y={coords.ontY + 4}
                  fill={branch.ontTextColor}
                  fontFamily="Ubuntu Mono, monospace"
                  fontSize="11"
                  fontWeight={isFault ? '700' : '400'}
                >
                  {branch.zSummary}
                </text>
              </g>
            );
          })}

          {/* OLT */}
          <rect x="18" y="106" width="64" height="48" rx="8" fill="#40456A" />
          <text
            x="50"
            y="134"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Ubuntu Mono, monospace"
            fontSize="13"
            fontWeight="700"
          >
            OLT-01
          </text>

          {/* 1:4 Splitter */}
          <polygon points="206,108 254,130 206,152" fill="#00666C" />
          <text
            x="228"
            y="168"
            textAnchor="middle"
            fill="#3D494A"
            fontFamily="Ubuntu Mono, monospace"
            fontSize="11"
          >
            1:4 Split
          </text>

          {/* Optional Amber ESP32 POF Node */}
          <g
            className="cursor-pointer"
            onClick={onSelectPof}
            role="button"
            tabIndex={0}
            aria-label="Inspect ESP32 POF Bench Node"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectPof();
              }
            }}
          >
            <rect
              id="noc-pof-box"
              x="390"
              y="120"
              width="88"
              height="18"
              rx="9"
              fill={scenario.pofBoxFill}
              stroke={selectedSegmentId === 'POF-B2' ? '#171C1D' : 'none'}
              strokeWidth={selectedSegmentId === 'POF-B2' ? 1.5 : 0}
            />
            <text
              x="434"
              y="132"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="Ubuntu Mono, monospace"
              fontSize="10"
              fontWeight="700"
            >
              POF + ESP32
            </text>
          </g>
        </svg>

        {/* Interactive Branch / Segment Inspector Drawer */}
        {activeBranch ? (
          <div className="mt-gutter-md pt-gutter-md border-t border-light-outline-variant">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="font-mono text-mono-sm text-light-primary">
                  {activeBranch.segmentId}
                </span>
                <span className="text-light-outline-variant" aria-hidden="true">
                  ·
                </span>
                <span className="font-title text-title-md text-light-on-surface">
                  Splitter {activeBranch.label} Endpoint Matrix ({activeBranch.ontRange})
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectBranch(null)}
                className="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary px-gutter-sm py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest transition-colors duration-state-change"
              >
                Close Inspector
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
              {activeBranch.onts.map((ont) => {
                const badgeClass =
                  ont.status === 'alert'
                    ? 'border-light-error bg-light-error-container/50 text-light-on-error-container'
                    : ont.status === 'elevated'
                      ? 'border-light-tertiary bg-light-surface-container-lowest text-light-tertiary'
                      : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface';
                return (
                  <div
                    key={ont.id}
                    className={`rounded border p-gutter-sm flex flex-col gap-0.5 tabular-nums ${badgeClass}`}
                  >
                    <div className="flex items-center justify-between font-mono text-mono-sm">
                      <span>{ont.id}</span>
                      <span>z={ont.varianceZ.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between font-mono text-[12px] text-light-on-surface-variant">
                      <span>{ont.rxPowerDbm.toFixed(2)} dBm</span>
                      <span>
                        SHAP {ont.shapContribution >= 0 ? '+' : ''}
                        {ont.shapContribution.toFixed(2)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mt-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm text-[13px] font-mono text-light-on-surface-variant">
            <span>Click any splitter (B1–B4) or POF + ESP32 node to inspect per-ONT Rx power and SHAP weights.</span>
            <span>ESP32 Temp: {scenario.pofTempC}</span>
          </div>
        )}
      </div>
    </article>
  );
};
