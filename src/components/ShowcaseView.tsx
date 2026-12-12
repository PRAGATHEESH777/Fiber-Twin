import React from 'react';
import { ScenarioId } from '../data/ponScenarios';

interface ShowcaseViewProps {
  onOpenScenario: (scenarioId: ScenarioId) => void;
  onBackToWorkbench: () => void;
}

export const ShowcaseView: React.FC<ShowcaseViewProps> = ({
  onOpenScenario,
  onBackToWorkbench,
}) => {
  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Architecture Hero Banner */}
      <section className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-start justify-between gap-gutter-md">
          <div className="max-w-3xl flex flex-col gap-gutter-sm">
            <span className="font-mono text-mono-sm text-light-primary">
              FIBER OPTIC DIGITAL TWIN · 1:32 TWO-STAGE PON + ESP32 POF BENCH
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              Topology-Aware Microbend Localization Before Service Outage
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant">
              FiberTwin AI fuses correlated Rx optical power variance across 32 ONTs with an
              in-cabinet ESP32 plastic optical fiber (POF) microbend sensor, pinpointing shared
              feeder and splitter faults with calibrated 1% false-alarm gating.
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToWorkbench}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              monitoring
            </span>
            <span>Open Live Workbench</span>
          </button>
        </div>

        {/* Benchmark Metrics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md pt-gutter-sm">
          <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md">
            <div className="font-label text-label-sm text-light-on-surface-variant">
              SHARED FAULT TOP-1
            </div>
            <div className="font-mono text-headline-md text-light-primary tabular-nums mt-gutter-xs">
              92.0%
            </div>
            <div className="font-mono text-[12px] text-light-on-surface-variant mt-1">
              vs 0% per-ONT baseline (1,500 trials)
            </div>
          </div>

          <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md">
            <div className="font-label text-label-sm text-light-on-surface-variant">
              MEDIAN DETECTION
            </div>
            <div className="font-mono text-headline-md text-light-on-surface tabular-nums mt-gutter-xs">
              8.0 s
            </div>
            <div className="font-mono text-[12px] text-light-on-surface-variant mt-1">
              20-sample sliding variance @ 1.0 Hz
            </div>
          </div>

          <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md">
            <div className="font-label text-label-sm text-light-on-surface-variant">
              POF BENCH RESPONSE
            </div>
            <div className="font-mono text-headline-md text-light-tertiary tabular-nums mt-gutter-xs">
              3.2 s
            </div>
            <div className="font-mono text-[12px] text-light-on-surface-variant mt-1">
              ESP32 ADC + DS18B20 thermal compensation
            </div>
          </div>

          <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md">
            <div className="font-label text-label-sm text-light-on-surface-variant">
              FALSE ALARM FLOOR
            </div>
            <div className="font-mono text-headline-md text-success tabular-nums mt-gutter-xs">
              1.0%
            </div>
            <div className="font-mono text-[12px] text-light-on-surface-variant mt-1">
              Calibrated across 32-ONT noise envelope
            </div>
          </div>
        </div>
      </section>

      {/* Scenario Comparison + Launch Grid */}
      <section className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
        <header>
          <h3 className="font-title text-title-lg text-light-on-surface">
            Interactive Demo Sequence Scenarios
          </h3>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Select any benchmark scenario below to load its telemetry trace, matched-filter suspect
            rankings, and Altiplano dispatch payload directly into the Live Workbench.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {(
            [
              {
                id: 'healthy' as const,
                title: '1. Healthy PON Baseline',
                tag: 'NOMINAL · 0% FAULT',
                desc: 'All 32 ONTs operating within calibrated 1% false-alarm bounds. Confirms zero false-positive dispatches under ambient drift.',
              },
              {
                id: 'branch' as const,
                title: '2. Branch B2 Bend (0.08 dB)',
                tag: 'SHARED SEGMENT · 92% TOP-1',
                desc: 'Sub-threshold 0.08 dB microbend behind 1:8 Splitter B2 detected across ONTs 09–16 in 8.0 s via matched-filter variance correlation.',
              },
              {
                id: 'drop' as const,
                title: '3. Single-ONT Drop (Honest Boundary)',
                tag: 'LEAF FAULT · 83% TOP-1',
                desc: 'Isolated ONT-19 subscriber drop bend while sibling ONTs 17–24 stay quiet. Demonstrates transparent topology gain boundary (0%).',
              },
              {
                id: 'pof' as const,
                title: '4. POF Bench Bend (ESP32 Hardware)',
                tag: 'PRE-FAULT · 3.2 s ALERT',
                desc: 'Physical ESP32 POF photodiode intensity drops 54% (3,120 to 1,420 ADC) at Cabinet B2 while DS18B20 temperature stays flat.',
              },
            ] as const
          ).map((item) => (
            <div
              key={item.id}
              className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-title text-title-md text-light-on-surface">
                    {item.title}
                  </span>
                  <span className="font-mono text-[12px] text-light-primary">{item.tag}</span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant">{item.desc}</p>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => onOpenScenario(item.id)}
                  className="px-gutter-md py-gutter-xs rounded border border-light-primary text-light-primary hover:bg-light-primary hover:text-light-on-primary font-label text-label-sm transition-colors duration-state-change"
                >
                  Load in Workbench
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
