export type ScenarioId = 'healthy' | 'branch' | 'drop' | 'pof';

export type SegmentId =
  | 'SEG-FD-01'
  | 'SEG-BR-01'
  | 'SEG-BR-02'
  | 'SEG-BR-03'
  | 'SEG-BR-04'
  | 'POF-B2'
  | 'SEG-DR-12'
  | 'SEG-DR-19';

export type AiQuestionKey = 'shap' | 'baseline' | 'ticket';

export interface TracePoint {
  x: number;
  y: number;
  timeSec: number;
  zScore: number;
  pofAdc: number;
}

export interface RankedSuspect {
  id: string;
  segmentId: SegmentId;
  name: string;
  score: string;
  widthPct: number;
  detail?: string;
  severity: 'error' | 'tertiary' | 'secondary' | 'success';
}

export interface OntEndpointMetric {
  id: string;
  rxPowerDbm: number;
  varianceZ: number;
  shapContribution: number;
  status: 'nominal' | 'elevated' | 'alert';
}

export interface BranchTelemetry {
  id: 'B1' | 'B2' | 'B3' | 'B4';
  segmentId: SegmentId;
  label: string;
  ontRange: string;
  zSummary: string;
  color: string;
  strokeColor: string;
  nodeFill: string;
  nodeStroke: string;
  nodeTextColor: string;
  ontColor: string;
  ontTextColor: string;
  isHighlighted: boolean;
  onts: OntEndpointMetric[];
}

export interface ScenarioData {
  id: ScenarioId;
  buttonLabel: string;
  activeOnts: string;
  scoreKpi: string;
  scoreTone: 'success' | 'error' | 'tertiary';
  latencyKpi: string;
  pofKpi: string;
  pofTempC: string;
  statusText: string;
  statusTone: 'success' | 'error' | 'tertiary';
  traceSubtitle: string;
  traceLegendLabel: string;
  traceLegendTone: 'error' | 'tertiary' | 'success';
  feederStroke: string;
  branches: Record<'B1' | 'B2' | 'B3' | 'B4', BranchTelemetry>;
  pofBoxFill: string;
  traceZPoints: string;
  tracePofPoints: string;
  traceZColor: string;
  suspects: RankedSuspect[];
  aiDefaultText: string;
  aiResponses: Record<AiQuestionKey, string>;
  altiplanoPayload: {
    ticket_id: string;
    suspect_segment: string;
    confidence: number;
    affected_onts: string[];
    provenance: string;
    action: string;
    pof_adc_counts: number;
    temp_celsius: number;
  };
}

function buildOntGroup(
  startIndex: number,
  baseRx: number,
  baseZ: number,
  baseShap: number,
  status: 'nominal' | 'elevated' | 'alert',
  overrideId?: number,
  overrideZ?: number,
  overrideShap?: number,
  overrideRx?: number
): OntEndpointMetric[] {
  return Array.from({ length: 8 }, (_, idx) => {
    const num = startIndex + idx;
    const id = `ONT-${String(num).padStart(2, '0')}`;
    const isOverridden = overrideId === num;
    const jitter = ((idx % 3) - 1) * 0.03;
    return {
      id,
      rxPowerDbm: Number(((isOverridden && overrideRx !== undefined ? overrideRx : baseRx) + jitter).toFixed(2)),
      varianceZ: Number(((isOverridden && overrideZ !== undefined ? overrideZ : baseZ) + jitter).toFixed(2)),
      shapContribution: Number((isOverridden && overrideShap !== undefined ? overrideShap : baseShap).toFixed(3)),
      status: isOverridden ? 'alert' : status,
    };
  });
}

export const SCENARIOS: Record<ScenarioId, ScenarioData> = {
  healthy: {
    id: 'healthy',
    buttonLabel: '1. Healthy PON',
    activeOnts: '32 / 32',
    scoreKpi: '0%',
    scoreTone: 'success',
    latencyKpi: '--',
    pofKpi: '3,120',
    pofTempC: '24.2 °C',
    statusText: 'ALL SEGMENTS HEALTHY',
    statusTone: 'success',
    traceSubtitle: 'Steady-state baseline across all 32 ONTs; variance remains below 1% false-alarm threshold.',
    traceLegendLabel: '● Branch B2 Z-Score',
    traceLegendTone: 'success',
    feederStroke: '#00666C',
    pofBoxFill: '#7B5500',
    traceZPoints: '40,120 120,118 200,121 280,119 360,120 440,117 520,121 600,118 680,119',
    tracePofPoints: '40,124 120,123 200,125 280,124 360,124 440,122 520,124 600,123 680,124',
    traceZColor: '#0D7A5F',
    branches: {
      B1: {
        id: 'B1',
        segmentId: 'SEG-BR-01',
        label: 'B1 (1:8)',
        ontRange: 'ONT 01-08',
        zSummary: 'ONT 01-08 · z=0.31',
        color: '#00666C',
        strokeColor: '#00666C',
        nodeFill: '#FFFFFF',
        nodeStroke: '#BCC9CA',
        nodeTextColor: '#171C1D',
        ontColor: '#0D7A5F',
        ontTextColor: '#3D494A',
        isHighlighted: false,
        onts: buildOntGroup(1, -18.4, 0.31, -0.005, 'nominal'),
      },
      B2: {
        id: 'B2',
        segmentId: 'SEG-BR-02',
        label: 'B2 (1:8)',
        ontRange: 'ONT 09-16',
        zSummary: 'ONT 09-16 · z=0.29',
        color: '#00666C',
        strokeColor: '#00666C',
        nodeFill: '#FFFFFF',
        nodeStroke: '#BCC9CA',
        nodeTextColor: '#171C1D',
        ontColor: '#0D7A5F',
        ontTextColor: '#3D494A',
        isHighlighted: false,
        onts: buildOntGroup(9, -18.6, 0.29, 0.002, 'nominal'),
      },
      B3: {
        id: 'B3',
        segmentId: 'SEG-BR-03',
        label: 'B3 (1:8)',
        ontRange: 'ONT 17-24',
        zSummary: 'ONT 17-24 · z=0.24',
        color: '#00666C',
        strokeColor: '#00666C',
        nodeFill: '#FFFFFF',
        nodeStroke: '#BCC9CA',
        nodeTextColor: '#171C1D',
        ontColor: '#0D7A5F',
        ontTextColor: '#3D494A',
        isHighlighted: false,
        onts: buildOntGroup(17, -18.5, 0.24, -0.004, 'nominal'),
      },
      B4: {
        id: 'B4',
        segmentId: 'SEG-BR-04',
        label: 'B4 (1:8)',
        ontRange: 'ONT 25-32',
        zSummary: 'ONT 25-32 · z=0.38',
        color: '#00666C',
        strokeColor: '#00666C',
        nodeFill: '#FFFFFF',
        nodeStroke: '#BCC9CA',
        nodeTextColor: '#171C1D',
        ontColor: '#0D7A5F',
        ontTextColor: '#3D494A',
        isHighlighted: false,
        onts: buildOntGroup(25, -18.7, 0.38, -0.003, 'nominal'),
      },
    },
    suspects: [
      {
        id: 'r1',
        segmentId: 'SEG-FD-01',
        name: '#1 No Active Fault',
        score: '0.02',
        widthPct: 2,
        detail: 'All 32 ONTs within normal noise floor',
        severity: 'success',
      },
      {
        id: 'r2',
        segmentId: 'SEG-BR-02',
        name: '#2 Branch B2 (SEG-BR-02)',
        score: '0.01',
        widthPct: 1,
        detail: 'Baseline nominal',
        severity: 'secondary',
      },
      {
        id: 'r3',
        segmentId: 'SEG-FD-01',
        name: '#3 Primary Feeder (SEG-FD-01)',
        score: '0.01',
        widthPct: 1,
        severity: 'secondary',
      },
    ],
    aiDefaultText:
      'All 32 ONTs and the ESP32 POF bench node are within calibrated 1% false-alarm thresholds. No fault localization action needed.',
    aiResponses: {
      shap: 'SHAP breakdown: Every branch (B1–B4) shows near-zero attribution (-0.005 to +0.002). Sliding-window variance across all 32 ONTs remains tightly bounded inside the 1% false-alarm envelope.',
      baseline:
        'Baseline comparison: Both FiberTwin matched-filter scoring and per-ONT thresholding agree that the PON is healthy with zero anomalous drift events.',
      ticket:
        'Altiplano Ticket Payload: {"suspect_segment": "NONE", "confidence": 0.02, "affected_onts": [], "provenance": "SIMULATED", "action": "no_dispatch_required"}',
    },
    altiplanoPayload: {
      ticket_id: 'ALT-2026-880',
      suspect_segment: 'NONE',
      confidence: 0.02,
      affected_onts: [],
      provenance: 'SIMULATED',
      action: 'no_dispatch_required',
      pof_adc_counts: 3120,
      temp_celsius: 24.2,
    },
  },
  branch: {
    id: 'branch',
    buttonLabel: '2. Branch B2 Bend (0.08 dB)',
    activeOnts: '32 / 32',
    scoreKpi: '92%',
    scoreTone: 'error',
    latencyKpi: '8.0 s',
    pofKpi: '2,840',
    pofTempC: '24.3 °C',
    statusText: 'SEG-BR-02 LOCALIZED',
    statusTone: 'error',
    traceSubtitle: 'Disturbance injected at t = 60 s; localized within 8 s median latency.',
    traceLegendLabel: '● Branch B2 Z-Score',
    traceLegendTone: 'error',
    feederStroke: '#00666C',
    pofBoxFill: '#7B5500',
    traceZPoints:
      '40,118 120,115 200,120 280,114 355,117 375,78 400,38 450,32 520,35 600,30 680,33',
    tracePofPoints: '40,124 120,122 200,125 280,123 360,124 440,121 520,123 600,122 680,124',
    traceZColor: '#BA1A1A',
    branches: {
      B1: {
        id: 'B1',
        segmentId: 'SEG-BR-01',
        label: 'B1 (1:8)',
        ontRange: 'ONT 01-08',
        zSummary: 'ONT 01-08 · z=0.31',
        color: '#00666C',
        strokeColor: '#00666C',
        nodeFill: '#FFFFFF',
        nodeStroke: '#BCC9CA',
        nodeTextColor: '#171C1D',
        ontColor: '#0D7A5F',
        ontTextColor: '#3D494A',
        isHighlighted: false,
        onts: buildOntGroup(1, -18.4, 0.31, -0.007, 'nominal'),
      },
      B2: {
        id: 'B2',
        segmentId: 'SEG-BR-02',
        label: 'B2 (1:8)',
        ontRange: 'ONT 09-16',
        zSummary: 'ONT 09-16 · z=4.18',
        color: '#BA1A1A',
        strokeColor: '#BA1A1A',
        nodeFill: '#FFDAD6',
        nodeStroke: '#BA1A1A',
        nodeTextColor: '#93000A',
        ontColor: '#BA1A1A',
        ontTextColor: '#93000A',
        isHighlighted: true,
        onts: buildOntGroup(9, -18.68, 4.18, 0.105, 'alert'),
      },
      B3: {
        id: 'B3',
        segmentId: 'SEG-BR-03',
        label: 'B3 (1:8)',
        ontRange: 'ONT 17-24',
        zSummary: 'ONT 17-24 · z=0.24',
        color: '#00666C',
        strokeColor: '#00666C',
        nodeFill: '#FFFFFF',
        nodeStroke: '#BCC9CA',
        nodeTextColor: '#171C1D',
        ontColor: '#0D7A5F',
        ontTextColor: '#3D494A',
        isHighlighted: false,
        onts: buildOntGroup(17, -18.5, 0.24, -0.006, 'nominal'),
      },
      B4: {
        id: 'B4',
        segmentId: 'SEG-BR-04',
        label: 'B4 (1:8)',
        ontRange: 'ONT 25-32',
        zSummary: 'ONT 25-32 · z=0.38',
        color: '#00666C',
        strokeColor: '#00666C',
        nodeFill: '#FFFFFF',
        nodeStroke: '#BCC9CA',
        nodeTextColor: '#171C1D',
        ontColor: '#0D7A5F',
        ontTextColor: '#3D494A',
        isHighlighted: false,
        onts: buildOntGroup(25, -18.7, 0.38, -0.007, 'nominal'),
      },
    },
    suspects: [
      {
        id: 'r1',
        segmentId: 'SEG-BR-02',
        name: '#1 Branch B2 (SEG-BR-02)',
        score: '0.92',
        widthPct: 92,
        detail: 'SHAP driver: ONT 09–16 (+0.84)',
        severity: 'error',
      },
      {
        id: 'r2',
        segmentId: 'SEG-FD-01',
        name: '#2 Primary Feeder (SEG-FD-01)',
        score: '0.24',
        widthPct: 24,
        detail: 'Diluted by 24 quiet ONTs on B1, B3, B4',
        severity: 'secondary',
      },
      {
        id: 'r3',
        segmentId: 'SEG-DR-12',
        name: '#3 Drop ONT-12 (SEG-DR-12)',
        score: '0.11',
        widthPct: 11,
        severity: 'secondary',
      },
    ],
    aiDefaultText:
      'Detected correlated 0.08 dB Rx power variance across ONTs 09–16 behind 1:8 Splitter B2. Primary suspect is shared fiber segment SEG-BR-02. Recommended action: inspect splice closure at Cabinet B2 before testing individual subscriber drops.',
    aiResponses: {
      shap: 'SHAP breakdown: 8 of 8 ONTs behind Splitter B2 contributed +0.105 average positive score each, yielding +0.84 combined evidence for SEG-BR-02, while B1/B3/B4 contributed -0.02.',
      baseline:
        'Why baseline missed it: Per-ONT thresholding can only name individual ONT drops (0% Top-1 on feeder/branch faults in 1,500 simulated trials). It cannot group correlated fluctuations onto a shared parent segment.',
      ticket:
        'Altiplano Ticket Payload: {"suspect_segment": "SEG-BR-02", "confidence": 0.92, "affected_onts": ["ONT-09..ONT-16"], "provenance": "SIMULATED", "action": "dispatch_cabinet_b2"}',
    },
    altiplanoPayload: {
      ticket_id: 'ALT-2026-884',
      suspect_segment: 'SEG-BR-02',
      confidence: 0.92,
      affected_onts: ['ONT-09..ONT-16'],
      provenance: 'SIMULATED',
      action: 'dispatch_cabinet_b2',
      pof_adc_counts: 2840,
      temp_celsius: 24.3,
    },
  },
  drop: {
    id: 'drop',
    buttonLabel: '3. Single-ONT Drop',
    activeOnts: '32 / 32',
    scoreKpi: '83%',
    scoreTone: 'tertiary',
    latencyKpi: '21.0 s',
    pofKpi: '3,115',
    pofTempC: '24.1 °C',
    statusText: 'SINGLE-ONT DROP',
    statusTone: 'tertiary',
    traceSubtitle: 'Isolated ONT-19 subscriber drop bend at t = 60 s; 7 sibling ONTs on Branch B3 stay quiet.',
    traceLegendLabel: '● ONT-19 Drop Z-Score',
    traceLegendTone: 'tertiary',
    feederStroke: '#00666C',
    pofBoxFill: '#7B5500',
    traceZPoints: '40,120 120,118 200,121 280,119 360,120 420,92 480,68 540,54 620,52 680,50',
    tracePofPoints: '40,124 120,123 200,125 280,124 360,124 440,122 520,124 600,123 680,124',
    traceZColor: '#7B5500',
    branches: {
      B1: {
        id: 'B1',
        segmentId: 'SEG-BR-01',
        label: 'B1 (1:8)',
        ontRange: 'ONT 01-08',
        zSummary: 'ONT 01-08 · z=0.31',
        color: '#00666C',
        strokeColor: '#00666C',
        nodeFill: '#FFFFFF',
        nodeStroke: '#BCC9CA',
        nodeTextColor: '#171C1D',
        ontColor: '#0D7A5F',
        ontTextColor: '#3D494A',
        isHighlighted: false,
        onts: buildOntGroup(1, -18.4, 0.31, -0.004, 'nominal'),
      },
      B2: {
        id: 'B2',
        segmentId: 'SEG-BR-02',
        label: 'B2 (1:8)',
        ontRange: 'ONT 09-16',
        zSummary: 'ONT 09-16 · z=0.31',
        color: '#00666C',
        strokeColor: '#00666C',
        nodeFill: '#FFFFFF',
        nodeStroke: '#BCC9CA',
        nodeTextColor: '#171C1D',
        ontColor: '#0D7A5F',
        ontTextColor: '#3D494A',
        isHighlighted: false,
        onts: buildOntGroup(9, -18.6, 0.31, -0.003, 'nominal'),
      },
      B3: {
        id: 'B3',
        segmentId: 'SEG-BR-03',
        label: 'B3 (1:8)',
        ontRange: 'ONT 17-24',
        zSummary: 'ONT-19 ONLY · z=4.45',
        color: '#7B5500',
        strokeColor: '#7B5500',
        nodeFill: '#FFEED9',
        nodeStroke: '#7B5500',
        nodeTextColor: '#7B5500',
        ontColor: '#7B5500',
        ontTextColor: '#7B5500',
        isHighlighted: true,
        onts: buildOntGroup(17, -18.5, 0.24, -0.008, 'nominal', 19, 4.45, 0.83, -19.22),
      },
      B4: {
        id: 'B4',
        segmentId: 'SEG-BR-04',
        label: 'B4 (1:8)',
        ontRange: 'ONT 25-32',
        zSummary: 'ONT 25-32 · z=0.38',
        color: '#00666C',
        strokeColor: '#00666C',
        nodeFill: '#FFFFFF',
        nodeStroke: '#BCC9CA',
        nodeTextColor: '#171C1D',
        ontColor: '#0D7A5F',
        ontTextColor: '#3D494A',
        isHighlighted: false,
        onts: buildOntGroup(25, -18.7, 0.38, -0.004, 'nominal'),
      },
    },
    suspects: [
      {
        id: 'r1',
        segmentId: 'SEG-DR-19',
        name: '#1 Drop ONT-19 (SEG-DR-19)',
        score: '0.83',
        widthPct: 83,
        detail: 'Single ONT affected · Topology gain: 0%',
        severity: 'tertiary',
      },
      {
        id: 'r2',
        segmentId: 'SEG-BR-03',
        name: '#2 Branch B3 (SEG-BR-03)',
        score: '0.14',
        widthPct: 14,
        detail: '7 sibling ONTs on B3 remain quiet',
        severity: 'secondary',
      },
      {
        id: 'r3',
        segmentId: 'SEG-FD-01',
        name: '#3 Primary Feeder (SEG-FD-01)',
        score: '0.04',
        widthPct: 4,
        severity: 'secondary',
      },
    ],
    aiDefaultText:
      'Honest boundary: Only ONT-19 shows elevated variance while sibling ONTs 17–24 on Branch B3 remain quiet. Topology adds no advantage for single-drop faults; inspect subscriber drop cable.',
    aiResponses: {
      shap: 'SHAP breakdown: ONT-19 contributes +0.83 solely to SEG-DR-19. Sibling ONTs 17, 18, and 20–24 show -0.008 average weight, suppressing Branch B3 to 0.14.',
      baseline:
        'Why baseline matches here: Single-ONT drops do not require shared-segment correlation, so per-ONT thresholding reaches equivalent accuracy on leaf faults—our honest model boundary.',
      ticket:
        'Altiplano Ticket Payload: {"suspect_segment": "SEG-DR-19", "confidence": 0.83, "affected_onts": ["ONT-19"], "provenance": "SIMULATED", "action": "dispatch_subscriber_drop_19"}',
    },
    altiplanoPayload: {
      ticket_id: 'ALT-2026-885',
      suspect_segment: 'SEG-DR-19',
      confidence: 0.83,
      affected_onts: ['ONT-19'],
      provenance: 'SIMULATED',
      action: 'dispatch_subscriber_drop_19',
      pof_adc_counts: 3115,
      temp_celsius: 24.1,
    },
  },
  pof: {
    id: 'pof',
    buttonLabel: '4. POF Bench Bend',
    activeOnts: '32 / 32',
    scoreKpi: '96%',
    scoreTone: 'tertiary',
    latencyKpi: '3.2 s',
    pofKpi: '1,420',
    pofTempC: '24.2 °C',
    statusText: 'POF BEND ALERT',
    statusTone: 'tertiary',
    traceSubtitle: 'Physical ESP32 POF photodiode drop detected at t = 60 s in 3.2 s before downstream loss.',
    traceLegendLabel: '● POF Intensity (ESP32)',
    traceLegendTone: 'tertiary',
    feederStroke: '#00666C',
    pofBoxFill: '#7B5500',
    traceZPoints: '40,120 120,118 200,121 280,119 360,120 440,117 520,121 600,118 680,119',
    tracePofPoints: '40,124 120,122 200,125 280,123 355,124 375,65 410,28 480,26 560,29 680,28',
    traceZColor: '#0D7A5F',
    branches: {
      B1: {
        id: 'B1',
        segmentId: 'SEG-BR-01',
        label: 'B1 (1:8)',
        ontRange: 'ONT 01-08',
        zSummary: 'ONT 01-08 · z=0.31',
        color: '#00666C',
        strokeColor: '#00666C',
        nodeFill: '#FFFFFF',
        nodeStroke: '#BCC9CA',
        nodeTextColor: '#171C1D',
        ontColor: '#0D7A5F',
        ontTextColor: '#3D494A',
        isHighlighted: false,
        onts: buildOntGroup(1, -18.4, 0.31, -0.002, 'nominal'),
      },
      B2: {
        id: 'B2',
        segmentId: 'SEG-BR-02',
        label: 'B2 (1:8)',
        ontRange: 'ONT 09-16',
        zSummary: 'ONT 09-16 · z=0.35',
        color: '#7B5500',
        strokeColor: '#7B5500',
        nodeFill: '#FFEED9',
        nodeStroke: '#7B5500',
        nodeTextColor: '#7B5500',
        ontColor: '#0D7A5F',
        ontTextColor: '#3D494A',
        isHighlighted: true,
        onts: buildOntGroup(9, -18.58, 0.35, 0.04, 'elevated'),
      },
      B3: {
        id: 'B3',
        segmentId: 'SEG-BR-03',
        label: 'B3 (1:8)',
        ontRange: 'ONT 17-24',
        zSummary: 'ONT 17-24 · z=0.24',
        color: '#00666C',
        strokeColor: '#00666C',
        nodeFill: '#FFFFFF',
        nodeStroke: '#BCC9CA',
        nodeTextColor: '#171C1D',
        ontColor: '#0D7A5F',
        ontTextColor: '#3D494A',
        isHighlighted: false,
        onts: buildOntGroup(17, -18.5, 0.24, -0.002, 'nominal'),
      },
      B4: {
        id: 'B4',
        segmentId: 'SEG-BR-04',
        label: 'B4 (1:8)',
        ontRange: 'ONT 25-32',
        zSummary: 'ONT 25-32 · z=0.38',
        color: '#00666C',
        strokeColor: '#00666C',
        nodeFill: '#FFFFFF',
        nodeStroke: '#BCC9CA',
        nodeTextColor: '#171C1D',
        ontColor: '#0D7A5F',
        ontTextColor: '#3D494A',
        isHighlighted: false,
        onts: buildOntGroup(25, -18.7, 0.38, -0.002, 'nominal'),
      },
    },
    suspects: [
      {
        id: 'r1',
        segmentId: 'POF-B2',
        name: '#1 Cabinet B2 POF Node',
        score: '0.96',
        widthPct: 96,
        detail: 'BENCH PROTOTYPE: Photodiode intensity -54%',
        severity: 'tertiary',
      },
      {
        id: 'r2',
        segmentId: 'SEG-BR-02',
        name: '#2 Branch B2 (SEG-BR-02)',
        score: '0.32',
        widthPct: 32,
        detail: 'Awaiting downstream ONT variance',
        severity: 'secondary',
      },
      {
        id: 'r3',
        segmentId: 'SEG-FD-01',
        name: '#3 Primary Feeder (SEG-FD-01)',
        score: '0.05',
        widthPct: 5,
        severity: 'secondary',
      },
    ],
    aiDefaultText:
      'BENCH PROTOTYPE ALERT: ESP32 POF photodiode intensity dropped from 3,120 to 1,420 ADC counts at Cabinet B2 while DS18B20 temperature remained stable—confirming mechanical microbend.',
    aiResponses: {
      shap: 'SHAP breakdown: ESP32 POF ADC drop (-54.5%, +0.91 feature contribution) paired with zero DS18B20 thermal drift (+0.05) drives 96% confidence before downstream ONTs degrade.',
      baseline:
        'Why baseline missed it: Standard OLT Rx polling sees zero alarm (ONT 09–16 z=0.35), because the mechanical splice tray strain has not yet crossed the single-mode attenuation threshold.',
      ticket:
        'Altiplano Ticket Payload: {"suspect_segment": "POF-B2", "confidence": 0.96, "affected_onts": ["ONT-09..ONT-16 (PRE-FAULT)"], "provenance": "BENCH_ESP32_POF", "action": "inspect_tray_strain_b2"}',
    },
    altiplanoPayload: {
      ticket_id: 'ALT-2026-889',
      suspect_segment: 'POF-B2',
      confidence: 0.96,
      affected_onts: ['ONT-09..ONT-16 (PRE-FAULT)'],
      provenance: 'BENCH_ESP32_POF',
      action: 'inspect_tray_strain_b2',
      pof_adc_counts: 1420,
      temp_celsius: 24.2,
    },
  },
};

export function parsePolylinePoints(pointsStr: string): Array<{ x: number; y: number }> {
  return pointsStr
    .trim()
    .split(/\s+/)
    .map((pair) => {
      const [x, y] = pair.split(',').map(Number);
      return { x, y };
    });
}
