import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

interface SuspectSummary {
  name: string;
  score: string;
  detail?: string;
}

interface ScenarioContext {
  scenarioId?: string;
  scenarioLabel?: string;
  statusText?: string;
  activeOnts?: string;
  scoreKpi?: string;
  latencyKpi?: string;
  pofKpi?: string;
  pofTempC?: string;
  selectedBranchId?: string | null;
  selectedSegmentId?: string | null;
  queuedTicketId?: string | null;
  suspects?: SuspectSummary[];
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildSystemInstruction(ctx: ScenarioContext): string {
  const suspectsText = Array.isArray(ctx.suspects)
    ? ctx.suspects
        .map((s) => `- ${s.name}: score ${s.score}${s.detail ? ` (${s.detail})` : ''}`)
        .join('\n')
    : 'Unavailable';

  return `You are the FiberTwin AI NOC & Field Technician Assistant embedded in the FiberTwin AI Workbench.
Your job is to help network operations engineers and field technicians diagnose faults, interpret telemetry, understand SHAP attributions and matched-filter scores, and take safe field remediation steps.

Current Live PON Digital Twin State:
- Active Scenario: ${ctx.scenarioLabel || ctx.scenarioId || 'Unknown'}
- Topology Status: ${ctx.statusText || 'Unknown'}
- Active ONTs: ${ctx.activeOnts || '32 / 32'}
- Top-1 Match Score: ${ctx.scoreKpi || '--'}
- Median Detection Latency: ${ctx.latencyKpi || '--'}
- ESP32 POF Photodiode ADC: ${ctx.pofKpi || '--'} counts (Temperature: ${ctx.pofTempC || '--'})
- Inspected Branch: ${ctx.selectedBranchId || 'None'}
- Inspected Segment: ${ctx.selectedSegmentId || 'None'}
- Queued Altiplano Ticket: ${ctx.queuedTicketId ? `#${ctx.queuedTicketId}` : 'None yet'}
- Top-3 Ranked Suspects (Matched Filter):
${suspectsText}

Architecture Facts (1:32 Two-Stage PON):
- Topology: OLT-01 -> SEG-FD-01 (Feeder) -> 1:4 Primary Splitter -> Four 1:8 Secondary Splitters (B1: ONT 01-08, B2: ONT 09-16, B3: ONT 17-24, B4: ONT 25-32).
- Window: 20-sample sliding-window optical Rx variance sampled at 1.0 Hz, calibrated to a 1% false-alarm floor.
- POF Bench Node: ESP32 photodiode + DS18B20 temperature sensor at Cabinet B2 to separate mechanical microbends from thermal drift.

Response Rules:
- Keep answers concise, practical, and grounded in the live telemetry above (2-4 short sentences or short numbered field steps unless the user asks for more detail).
- Be honest about model boundaries (e.g., for single-ONT drops, topology correlation provides 0% gain over per-ONT thresholding).
- Never invent telemetry numbers not present in the context.`;
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/assistant', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        message?: unknown;
        history?: unknown;
        scenarioContext?: ScenarioContext;
      };

      if (typeof body?.message !== 'string' || !body.message.trim()) {
        res.status(400).json({ error: 'Please enter a question for the AI assistant.' });
        return;
      }

      const userMessage = body.message.trim().slice(0, 2000);
      const rawHistory = Array.isArray(body.history) ? body.history : [];
      const history: ChatTurn[] = rawHistory
        .filter(
          (item): item is ChatTurn =>
            Boolean(item) &&
            typeof item === 'object' &&
            ((item as ChatTurn).role === 'user' || (item as ChatTurn).role === 'model') &&
            typeof (item as ChatTurn).text === 'string' &&
            (item as ChatTurn).text.trim().length > 0
        )
        .slice(-12);

      const ai = getGeminiClient();
      const systemInstruction = buildSystemInstruction(body.scenarioContext || {});

      const contents = [
        ...history.map((turn) => ({
          role: turn.role,
          parts: [{ text: turn.text }],
        })),
        {
          role: 'user' as const,
          parts: [{ text: userMessage }],
        },
      ];

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const replyText = response.text?.trim();
      if (!replyText) {
        res.status(502).json({ error: 'The assistant returned an empty response. Please try again.' });
        return;
      }

      res.json({ reply: replyText });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);

      if (message === 'MISSING_API_KEY') {
        res.status(500).json({
          error:
            'Gemini API key is not configured. Please check your key in the Settings > Secrets panel.',
        });
        return;
      }

      if (
        message.includes('API_KEY_INVALID') ||
        message.includes('PERMISSION_DENIED') ||
        message.includes('403')
      ) {
        res.status(403).json({
          error:
            'Gemini API key was rejected. Please verify your key in the Settings > Secrets panel.',
        });
        return;
      }

      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        res.status(429).json({
          error: 'Rate limit reached. Please wait a moment and try your question again.',
        });
        return;
      }

      console.error('Assistant API error:', err);
      res.status(500).json({
        error: 'Unable to reach the AI assistant right now. Please try again shortly.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FiberTwin AI Workbench server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
