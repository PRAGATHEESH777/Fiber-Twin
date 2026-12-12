import React from 'react';
import { RankedSuspect, ScenarioData, SegmentId } from '../data/ponScenarios';

interface RankedSuspectsCardProps {
  scenario: ScenarioData;
  selectedSegmentId: SegmentId | null;
  onSelectSuspect: (suspect: RankedSuspect) => void;
}

export const RankedSuspectsCard: React.FC<RankedSuspectsCardProps> = ({
  scenario,
  selectedSegmentId,
  onSelectSuspect,
}) => {
  return (
    <article
      data-component-id="card-elevated"
      data-component-type="card"
      data-component-variant="elevated"
      className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
    >
      <header className="flex items-center justify-between gap-gutter-xs">
        <h2 className="font-title text-title-lg text-light-on-surface">Top-3 Ranked Suspects</h2>
        <span className="font-mono text-mono-sm text-light-primary">MATCHED FILTER</span>
      </header>

      <div className="flex flex-col gap-gutter-sm">
        {scenario.suspects.map((suspect, index) => {
          const isPrimary = index === 0;
          const isSelected = selectedSegmentId === suspect.segmentId;

          const scoreColor =
            suspect.severity === 'error'
              ? 'text-light-error font-bold'
              : suspect.severity === 'tertiary'
                ? 'text-light-tertiary font-bold'
                : suspect.severity === 'success'
                  ? 'text-success font-bold'
                  : 'text-light-on-surface-variant';

          const barColor =
            suspect.severity === 'error'
              ? 'bg-light-error'
              : suspect.severity === 'tertiary'
                ? 'bg-light-tertiary'
                : suspect.severity === 'success'
                  ? 'bg-success'
                  : 'bg-light-secondary';

          return (
            <button
              key={suspect.id}
              type="button"
              onClick={() => onSelectSuspect(suspect)}
              className={`text-left rounded bg-light-surface-container-low border p-gutter-md flex flex-col gap-gutter-xs transition-colors duration-state-change ${
                isSelected
                  ? 'border-light-primary ring-1 ring-light-primary/30'
                  : 'border-light-outline-variant hover:border-light-primary'
              }`}
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-title text-title-md text-light-on-surface">
                  {suspect.name}
                </span>
                <span className={`font-mono text-mono-sm tabular-nums ${scoreColor}`}>
                  {suspect.score}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container-highest overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                  style={{ width: `${suspect.widthPct}%` }}
                />
              </div>
              {suspect.detail && (
                <span
                  className={`font-mono text-mono-sm ${
                    isPrimary ? 'text-light-on-surface-variant' : 'text-light-on-surface-variant'
                  }`}
                >
                  {suspect.detail}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </article>
  );
};
