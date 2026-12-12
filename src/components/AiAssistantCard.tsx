import React, { useEffect, useRef, useState } from 'react';
import { AiQuestionKey, ScenarioData, SegmentId } from '../data/ponScenarios';

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

interface AiAssistantCardProps {
  scenario: ScenarioData;
  selectedBranchId: 'B1' | 'B2' | 'B3' | 'B4' | null;
  selectedSegmentId: SegmentId | null;
  activeQuestion: AiQuestionKey | null;
  onSelectQuestion: (q: AiQuestionKey | null) => void;
  dispatchedTickets: Record<string, string>;
  onDispatchTicket: () => void;
}

export const AiAssistantCard: React.FC<AiAssistantCardProps> = ({
  scenario,
  selectedBranchId,
  selectedSegmentId,
  activeQuestion,
  onSelectQuestion,
  dispatchedTickets,
  onDispatchTicket,
}) => {
  const [copiedPayload, setCopiedPayload] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const threadEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages([]);
    setErrorMsg(null);
  }, [scenario.id]);

  useEffect(() => {
    if (messages.length > 0 && threadEndRef.current) {
      threadEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [messages, isLoading]);

  const displayedText = activeQuestion
    ? scenario.aiResponses[activeQuestion]
    : scenario.aiDefaultText;

  const ticketNumber = dispatchedTickets[scenario.id];
  const isTicketView = activeQuestion === 'ticket' && messages.length === 0;

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(scenario.altiplanoPayload, null, 2));
      setCopiedPayload(true);
      setTimeout(() => setCopiedPayload(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  const askAssistant = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isLoading) return;

    onSelectQuestion(null);
    setErrorMsg(null);
    setInputValue('');

    const nextHistory: ChatMessage[] = [...messages, { role: 'user', text: trimmed }];
    setMessages(nextHistory);
    setIsLoading(true);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages,
          scenarioContext: {
            scenarioId: scenario.id,
            scenarioLabel: scenario.buttonLabel,
            statusText: scenario.statusText,
            activeOnts: scenario.activeOnts,
            scoreKpi: scenario.scoreKpi,
            latencyKpi: scenario.latencyKpi,
            pofKpi: scenario.pofKpi,
            pofTempC: scenario.pofTempC,
            selectedBranchId,
            selectedSegmentId,
            queuedTicketId: ticketNumber || null,
            suspects: scenario.suspects.map((s) => ({
              name: s.name,
              score: s.score,
              detail: s.detail,
            })),
          },
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };

      if (!response.ok || !data.reply) {
        setErrorMsg(data.error || 'Assistant could not process that request.');
        return;
      }

      setMessages([...nextHistory, { role: 'model', text: data.reply }]);
    } catch {
      setErrorMsg('Network error reaching the AI assistant. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void askAssistant(inputValue);
  };

  const handleClearChat = () => {
    setMessages([]);
    setErrorMsg(null);
    onSelectQuestion(null);
  };

  return (
    <article
      data-component-id="card-action"
      data-component-type="card"
      data-component-variant="action"
      className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
    >
      <header className="flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <span className="w-8 h-8 rounded bg-light-primary text-light-on-primary inline-flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined" aria-hidden="true">
              smart_toy
            </span>
          </span>
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">
              AI Technician Assistant
            </h2>
            <p className="font-mono text-mono-sm text-light-on-surface-variant">
              PLAIN-LANGUAGE RCA + LIVE HELP
            </p>
          </div>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={handleClearChat}
            className="font-mono text-[12px] text-light-on-surface-variant hover:text-light-primary px-gutter-sm py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low transition-colors duration-state-change"
          >
            Reset
          </button>
        )}
      </header>

      {/* Response / Conversation Container */}
      <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm max-h-72 overflow-y-auto">
        {messages.length > 0 ? (
          <div className="flex flex-col gap-gutter-sm">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`rounded p-gutter-sm ${
                  msg.role === 'user'
                    ? 'bg-light-surface-container border border-light-outline-variant ml-gutter-md'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant mr-gutter-xs'
                }`}
              >
                <div className="font-mono text-[11px] text-light-on-surface-variant mb-0.5">
                  {msg.role === 'user' ? 'TECHNICIAN' : 'FIBERTWIN AI'}
                </div>
                <p className="font-body text-body-md text-light-on-surface whitespace-pre-wrap">
                  {msg.text}
                </p>
              </div>
            ))}
            {isLoading && (
              <div className="rounded p-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant">
                <span className="font-mono text-mono-sm text-light-primary">
                  Analyzing PON telemetry...
                </span>
              </div>
            )}
            {errorMsg && (
              <div
                role="alert"
                className="rounded p-gutter-sm bg-light-error-container text-light-on-error-container font-body text-[14px]"
              >
                {errorMsg}
              </div>
            )}
            <div ref={threadEndRef} />
          </div>
        ) : isTicketView ? (
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono text-mono-sm text-light-primary">
                ALTIPLANO DISPATCH PAYLOAD
              </span>
              <button
                type="button"
                onClick={handleCopyJson}
                className="font-mono text-[12px] text-light-on-surface-variant hover:text-light-primary underline"
              >
                {copiedPayload ? 'Copied' : 'Copy JSON'}
              </button>
            </div>
            <pre className="font-mono text-[12px] leading-[18px] text-light-on-surface overflow-x-auto whitespace-pre-wrap break-all">
              {JSON.stringify(scenario.altiplanoPayload, null, 2)}
            </pre>
          </div>
        ) : (
          <p id="ai-assistant-text" className="font-body text-body-md text-light-on-surface">
            {displayedText}
          </p>
        )}

        {activeQuestion && messages.length === 0 && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onSelectQuestion(null)}
              className="font-mono text-[12px] text-light-on-surface-variant hover:text-light-primary"
            >
              Back to RCA summary
            </button>
          </div>
        )}
      </div>

      {/* Interactive Quick-Ask AI Prompts */}
      <div className="flex flex-wrap gap-gutter-xs">
        {(
          [
            { key: 'shap', label: 'Explain SHAP score' },
            { key: 'baseline', label: 'Why baseline missed it' },
            { key: 'ticket', label: 'Altiplano JSON ticket' },
          ] as const
        ).map((item) => {
          const isSelected = activeQuestion === item.key && messages.length === 0;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setMessages([]);
                setErrorMsg(null);
                onSelectQuestion(isSelected ? null : item.key);
              }}
              className={`px-gutter-sm py-gutter-xs rounded-full border font-label text-label-sm transition-colors duration-state-change ${
                isSelected
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface-container border-light-outline-variant text-light-on-surface hover:border-light-primary'
              }`}
            >
              {item.label}
            </button>
          );
        })}
        <button
          type="button"
          disabled={isLoading}
          onClick={() =>
            void askAssistant(
              `What step-by-step field isolation checks should I run for ${scenario.statusText}?`
            )
          }
          className="px-gutter-sm py-gutter-xs rounded-full border bg-light-surface-container border-light-outline-variant text-light-on-surface hover:border-light-primary font-label text-label-sm transition-colors duration-state-change disabled:opacity-50"
        >
          Field checklist
        </button>
      </div>

      {/* Live AI Help Prompt Form */}
      <form onSubmit={handleSubmit} className="flex items-center gap-gutter-xs">
        <label htmlFor="ai-help-input" className="sr-only">
          Ask AI Technician Assistant for help
        </label>
        <input
          id="ai-help-input"
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask AI for fault help or field steps..."
          disabled={isLoading}
          className="flex-1 min-w-0 rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:border-light-primary disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isLoading || !inputValue.trim()}
          className="inline-flex items-center justify-center gap-1 px-gutter-md py-gutter-xs rounded border border-light-primary bg-light-surface-container-lowest text-light-primary hover:bg-light-primary hover:text-light-on-primary font-label text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            send
          </span>
          <span>Ask</span>
        </button>
      </form>

      <footer className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
        <span
          id="ticket-status"
          className={`font-mono text-mono-sm ${
            ticketNumber ? 'text-success' : 'text-light-on-surface-variant'
          }`}
        >
          {ticketNumber ? `TICKET #${ticketNumber} QUEUED` : 'READY FOR DISPATCH'}
        </span>
        <button
          id="dispatch-btn"
          data-component-id="button-primary"
          data-component-type="button"
          data-component-variant="primary"
          type="button"
          onClick={onDispatchTicket}
          className="inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap shrink-0"
        >
          <span>{ticketNumber ? 'Re-Queue Ticket' : 'Create Altiplano Ticket'}</span>
        </button>
      </footer>
    </article>
  );
};
