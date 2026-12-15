import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  ClipboardList,
  Compass,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { SOFTWARE_TRACKS } from '@2bhk/shared';
import { useAuth } from '../../app/providers/AuthProvider';
import { ApiError, apiRequest } from '../../services/apiClient';
import { GlassPlate } from '../cards/SurfacePlate';
import { ActionButton } from '../buttons/ActionButton';
import { TechnicalLabel } from '../typography/EditorialTypography';

interface AiStatusInfo {
  configured: boolean;
  providerName: string;
  modelName: string;
  dailyTokenLimit: number;
  notice: string;
  featureFlags: Record<string, boolean>;
}

type AiTab = 'tutor' | 'assignment' | 'quiz' | 'roadmap';

export function AiAssistantWidget() {
  const { apiToken, user } = useAuth();
  const [tab, setTab] = useState<AiTab>('tutor');
  const [status, setStatus] = useState<AiStatusInfo | null>(null);
  const [prompt, setPrompt] = useState('');
  const [skillLevel, setSkillLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>(
    user?.skillLevel ?? 'Intermediate'
  );
  const [goalDiscipline, setGoalDiscipline] = useState(SOFTWARE_TRACKS[1].name);
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (import.meta.env.MODE === 'test') return;
    apiRequest<AiStatusInfo>('/api/v1/ai/status', { timeoutMs: 2500 })
      .then(setStatus)
      .catch(() => {
        setStatus(null);
      });
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setReply('');

    if (!apiToken) {
      setError(
        'Server AI endpoints require an authenticated API session token. Sign in with a real account against the API server.'
      );
      return;
    }

    setLoading(true);
    try {
      if (tab === 'tutor') {
        const res = await apiRequest<{ answer: string; model: string }>('/api/v1/ai/tutor', {
          method: 'POST',
          token: apiToken,
          body: { question: prompt },
        });
        setReply(`[Model: ${res.model}]\n\n${res.answer}`);
      } else if (tab === 'assignment') {
        const res = await apiRequest<{ roadmap?: string; guidance?: string }>(
          '/api/v1/ai/roadmap',
          {
            method: 'POST',
            token: apiToken,
            body: {
              skillLevel,
              goalDiscipline: `Assignment workflow check (${goalDiscipline}): ${prompt}`,
            },
          }
        );
        setReply(res.roadmap ?? res.guidance ?? 'Workflow brief returned.');
      } else if (tab === 'quiz') {
        const res = await apiRequest<{ raw: string }>('/api/v1/ai/quiz/generate', {
          method: 'POST',
          token: apiToken,
          body: { questionCount: 3 },
        });
        setReply(res.raw);
      } else {
        const res = await apiRequest<{ roadmap: string }>('/api/v1/ai/roadmap', {
          method: 'POST',
          token: apiToken,
          body: { skillLevel, goalDiscipline },
        });
        setReply(res.roadmap);
      }
    } catch (err) {
      if (err instanceof ApiError && err.code === 'AI_PROVIDER_UNCONFIGURED') {
        setError(
          'AI Provider Unconfigured on Server (HTTP 503): THE 2BHK VERSE does not simulate fake AI answers. Owner must add Azure AI Foundry or OpenAI-compatible credentials in Owner Control > AI Studio.'
        );
      } else {
        setError(err instanceof Error ? err.message : 'AI request failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 font-mono text-xs"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2 text-ink">
          <Bot className="h-4 w-4 text-accent" />
          <span>
            Gateway Status:{' '}
            <strong className="text-accent">
              {status === null
                ? 'CONNECTS VIA API SERVER'
                : status.configured
                  ? `${status.providerName.toUpperCase()} · ${status.modelName}`
                  : 'UNCONFIGURED (SETUP REQUIRED BY OWNER)'}
            </strong>
          </span>
        </div>
        <span className="text-[10px] text-inkSubtle">
          Keys stored strictly server-side · Quota:{' '}
          {status?.dailyTokenLimit ?? 25000} tok/day
        </span>
      </div>

      <div
        role="note"
        className="flex items-start gap-2.5 rounded-2xl bg-canvas p-4 text-xs text-inkMuted"
        style={{ border: '1px solid var(--border-subtle)' }}
      >
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
        <p>
          <strong>AI Transparency &amp; Integrity Notice:</strong> AI-generated study guidance uses authorized course curriculum context only. AI assists workflow planning and terminology, will not complete graded assignments on your behalf, and cannot inspect uploaded video frames directly.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['tutor', 'AI Learning Assistant', Bot],
            ['assignment', 'AI Assignment Helper', ClipboardList],
            ['quiz', 'AI Quiz Generator', Sparkles],
            ['roadmap', 'AI Learning Roadmap', Compass],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setTab(id);
              setError('');
            }}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-xs transition-colors ${
              tab === id
                ? 'bg-accent font-bold text-accentFg'
                : 'bg-surface text-inkMuted hover:text-ink'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <GlassPlate variant="chamfer" className="space-y-4 p-6">
        <TechnicalLabel>{tab.toUpperCase()} MODULE</TechnicalLabel>

        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === 'roadmap' || tab === 'assignment' ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-xs text-inkMuted">
                  Skill Level
                </label>
                <select
                  value={skillLevel}
                  onChange={(e) =>
                    setSkillLevel(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')
                  }
                  className="w-full rounded-xl bg-canvas px-3 py-2.5 text-sm text-ink focus:outline-none"
                  style={{ border: '1px solid var(--border-subtle)' }}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-mono text-xs text-inkMuted">
                  Primary Software Focus
                </label>
                <select
                  value={goalDiscipline}
                  onChange={(e) => setGoalDiscipline(e.target.value)}
                  className="w-full rounded-xl bg-canvas px-3 py-2.5 text-sm text-ink focus:outline-none"
                  style={{ border: '1px solid var(--border-subtle)' }}
                >
                  {SOFTWARE_TRACKS.map((s) => (
                    <option key={s.slug} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : null}

          {tab !== 'quiz' && tab !== 'roadmap' && (
            <div>
              <label htmlFor="ai-prompt" className="mb-1 block font-mono text-xs text-inkMuted">
                {tab === 'tutor'
                  ? 'Ask an editing, color grading, or After Effects question'
                  : 'Describe the assignment rubric requirement or technical blocker'}
              </label>
              <textarea
                id="ai-prompt"
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., How do I balance influence sliders on a speed graph curve for whip-pan titles?"
                className="w-full rounded-xl bg-canvas px-3.5 py-2.5 text-sm text-ink focus:outline-none"
                style={{ border: '1px solid var(--border-subtle)' }}
              />
            </div>
          )}

          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-xl bg-rose-500/10 p-3 font-mono text-xs text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {reply && (
            <div
              role="status"
              className="whitespace-pre-wrap rounded-xl bg-canvas p-4 text-sm text-ink"
              style={{ border: '1px solid var(--border-strong)' }}
            >
              <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] text-accent">
                <CheckCircle2 className="h-3.5 w-3.5" />
                SERVER LLM RESPONSE
              </div>
              {reply}
            </div>
          )}

          <ActionButton type="submit" disabled={loading} showArrow>
            {loading ? 'Querying Server Gateway...' : 'Run AI Module'}
          </ActionButton>
        </form>
      </GlassPlate>
    </div>
  );
}
