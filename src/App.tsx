import React, { useEffect, useState } from 'react';
import { AiAssistantCard } from './components/AiAssistantCard';
import { PonTopologyCard } from './components/PonTopologyCard';
import { RankedSuspectsCard } from './components/RankedSuspectsCard';
import { ShowcaseView } from './components/ShowcaseView';
import { VarianceTraceCard } from './components/VarianceTraceCard';
import {
  AiQuestionKey,
  RankedSuspect,
  SCENARIOS,
  ScenarioId,
  SegmentId,
} from './data/ponScenarios';

const SCENARIO_ORDER: ScenarioId[] = ['healthy', 'branch', 'drop', 'pof'];

export default function App() {
  const [viewMode, setViewMode] = useState<'workbench' | 'showcase'>('workbench');
  const [scenarioId, setScenarioId] = useState<ScenarioId>('branch');
  const [selectedBranchId, setSelectedBranchId] = useState<'B1' | 'B2' | 'B3' | 'B4' | null>(null);
  const [selectedSegmentId, setSelectedSegmentId] = useState<SegmentId | null>(null);
  const [activeAiQuestion, setActiveAiQuestion] = useState<AiQuestionKey | null>(null);
  const [dispatchedTickets, setDispatchedTickets] = useState<Record<string, string>>({});
  const [isLiveStream, setIsLiveStream] = useState(false);
  const [liveTick, setLiveTick] = useState(0);

  const scenario = SCENARIOS[scenarioId];

  useEffect(() => {
    if (!isLiveStream) return;
    const timer = window.setInterval(() => {
      setLiveTick((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isLiveStream]);

  const handleSelectScenario = (nextId: ScenarioId) => {
    setScenarioId(nextId);
    setActiveAiQuestion(null);
    setSelectedSegmentId(null);
    setSelectedBranchId(null);
  };

  const handleSelectBranch = (branchId: 'B1' | 'B2' | 'B3' | 'B4' | null) => {
    setSelectedBranchId(branchId);
    if (branchId) {
      setSelectedSegmentId(scenario.branches[branchId].segmentId);
    } else {
      setSelectedSegmentId(null);
    }
  };

  const handleSelectPof = () => {
    setSelectedBranchId('B2');
    setSelectedSegmentId('POF-B2');
  };

  const handleSelectSuspect = (suspect: RankedSuspect) => {
    setSelectedSegmentId(suspect.segmentId);
    if (suspect.segmentId === 'SEG-BR-01') setSelectedBranchId('B1');
    else if (suspect.segmentId === 'SEG-BR-02' || suspect.segmentId === 'SEG-DR-12' || suspect.segmentId === 'POF-B2')
      setSelectedBranchId('B2');
    else if (suspect.segmentId === 'SEG-BR-03' || suspect.segmentId === 'SEG-DR-19')
      setSelectedBranchId('B3');
    else if (suspect.segmentId === 'SEG-BR-04') setSelectedBranchId('B4');
    else setSelectedBranchId(null);
  };

  const handleDispatchTicket = () => {
    const ticketId = scenario.altiplanoPayload.ticket_id;
    setDispatchedTickets((prev) => ({
      ...prev,
      [scenario.id]: ticketId,
    }));
  };

  const scoreToneClass =
    scenario.scoreTone === 'error'
      ? 'text-light-error'
      : scenario.scoreTone === 'tertiary'
        ? 'text-light-tertiary'
        : 'text-success';

  const displayedPofKpi =
    isLiveStream && liveTick > 0
      ? (
          Number(scenario.pofKpi.replace(/,/g, '')) +
          Math.round(Math.sin(liveTick * 1.1) * 14)
        ).toLocaleString()
      : scenario.pofKpi;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body">
      {/* NOC Workbench Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={() =>
                setViewMode((prev) => (prev === 'workbench' ? 'showcase' : 'workbench'))
              }
              className="inline-flex items-center gap-gutter-xs text-light-on-surface-variant hover:text-light-primary font-label text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                {viewMode === 'showcase' ? 'arrow_forward' : 'arrow_back'}
              </span>
              <span>{viewMode === 'showcase' ? 'Workbench' : 'Showcase'}</span>
            </button>
            <span className="h-5 w-px bg-light-outline-variant shrink-0" aria-hidden="true" />
            <div className="flex items-center gap-gutter-sm min-w-0">
              <span className="w-8 h-8 rounded bg-light-primary text-light-on-primary inline-flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined" aria-hidden="true">
                  monitoring
                </span>
              </span>
              <h1 className="font-headline text-title-lg text-light-on-surface truncate">
                FiberTwin AI Workbench
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <span className="hidden sm:inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-mono-sm whitespace-nowrap">
              SIMULATED PON · 1:32
            </span>
            <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-tertiary text-light-on-tertiary font-label text-label-sm whitespace-nowrap">
              BENCH POF LINKED
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-md">
        {viewMode === 'showcase' ? (
          <ShowcaseView
            onBackToWorkbench={() => setViewMode('workbench')}
            onOpenScenario={(id) => {
              handleSelectScenario(id);
              setViewMode('workbench');
            }}
          />
        ) : (
          <>
            {/* Demo Sequence Scenario Bar */}
            <section
              aria-label="Demo sequence controls"
              className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md"
            >
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="font-label text-label-sm text-light-on-surface-variant mr-gutter-xs">
                  DEMO SEQUENCE:
                </span>
                {SCENARIO_ORDER.map((id) => {
                  const item = SCENARIOS[id];
                  const isActive = scenarioId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      data-noc-scenario={id}
                      onClick={() => handleSelectScenario(id)}
                      className={`noc-btn px-gutter-md py-gutter-xs rounded-full border font-label text-label-sm transition-colors duration-state-change whitespace-nowrap ${
                        isActive
                          ? 'border-light-primary bg-light-primary text-light-on-primary'
                          : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:border-light-primary'
                      }`}
                    >
                      {item.buttonLabel}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-gutter-md font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                <span>POLL: 1.0 Hz</span>
                <span>WINDOW: 20 SAMPLES</span>
                <span>FA CALIB: 1%</span>
              </div>
            </section>

            {/* Main 12-Column NOC Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-start">
              {/* Left / Center 8 Columns: PON Topology + Time-Series Trace */}
              <div className="lg:col-span-8 flex flex-col gap-gutter-md">
                {/* Top Telemetry Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md">
                  <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md">
                    <div className="font-label text-label-sm text-light-on-surface-variant">
                      ACTIVE ONTs
                    </div>
                    <div className="font-mono text-headline-md text-light-on-surface tabular-nums mt-gutter-xs">
                      {scenario.activeOnts}
                    </div>
                  </div>
                  <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md">
                    <div className="font-label text-label-sm text-light-on-surface-variant">
                      TOP-1 MATCH SCORE
                    </div>
                    <div
                      id="noc-score-kpi"
                      className={`font-mono text-headline-md tabular-nums mt-gutter-xs ${scoreToneClass}`}
                    >
                      {scenario.scoreKpi}
                    </div>
                  </div>
                  <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md">
                    <div className="font-label text-label-sm text-light-on-surface-variant">
                      MEDIAN LATENCY
                    </div>
                    <div
                      id="noc-latency-kpi"
                      className="font-mono text-headline-md text-light-primary tabular-nums mt-gutter-xs"
                    >
                      {scenario.latencyKpi}
                    </div>
                  </div>
                  <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md">
                    <div className="font-label text-label-sm text-light-on-surface-variant">
                      POF SENSOR ADC
                    </div>
                    <div
                      id="noc-pof-kpi"
                      className="font-mono text-headline-md text-light-tertiary tabular-nums mt-gutter-xs"
                    >
                      {displayedPofKpi}
                    </div>
                  </div>
                </div>

                {/* Interactive 1:32 PON Topology Map */}
                <PonTopologyCard
                  scenario={scenario}
                  selectedBranchId={selectedBranchId}
                  selectedSegmentId={selectedSegmentId}
                  onSelectBranch={handleSelectBranch}
                  onSelectPof={handleSelectPof}
                />

                {/* Optical Power Z-Score & POF Trace */}
                <VarianceTraceCard
                  scenario={scenario}
                  isLiveStream={isLiveStream}
                  onToggleLiveStream={() => setIsLiveStream((prev) => !prev)}
                  liveTick={liveTick}
                />
              </div>

              {/* Right 4 Columns: Ranked Suspects + AI Technician Assistant */}
              <div className="lg:col-span-4 flex flex-col gap-gutter-md">
                <RankedSuspectsCard
                  scenario={scenario}
                  selectedSegmentId={selectedSegmentId}
                  onSelectSuspect={handleSelectSuspect}
                />

                <AiAssistantCard
                  scenario={scenario}
                  selectedBranchId={selectedBranchId}
                  selectedSegmentId={selectedSegmentId}
                  activeQuestion={activeAiQuestion}
                  onSelectQuestion={setActiveAiQuestion}
                  dispatchedTickets={dispatchedTickets}
                  onDispatchTicket={handleDispatchTicket}
                />
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
