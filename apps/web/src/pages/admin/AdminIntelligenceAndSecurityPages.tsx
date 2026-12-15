import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Bot, CheckCircle2, Cpu, KeyRound, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';
import { apiRequest } from '../../services/apiClient';
import { AdminControlShell } from '../../layouts/AdminControlShell';
import { GlassPlate } from '../../components/cards/SurfacePlate';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';
import { ActionButton } from '../../components/buttons/ActionButton';

export function AdminAiStudioPage() {
  const { apiToken } = useAuth();
  const [providerName, setProviderName] = useState<'unconfigured' | 'azure_foundry' | 'openai_compatible'>(
    'unconfigured'
  );
  const [endpointUrl, setEndpointUrl] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [hasApiKey, setHasApiKey] = useState(false);
  const [modelName, setModelName] = useState('gpt-4o');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [dailyTokenLimit, setDailyTokenLimit] = useState('25000');
  const [flags, setFlags] = useState({
    tutor: true,
    assignment: true,
    quiz: true,
    roadmap: true,
    feedback: true,
  });
  const [logs, setLogs] = useState<
    Array<{
      id: string;
      module: string;
      tokens_in: number;
      tokens_out: number;
      status: string;
      email: string;
    }>
  >([]);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    if (!apiToken || import.meta.env.MODE === 'test') return;
    try {
      const [cfg, usage] = await Promise.all([
        apiRequest<{
          config: {
            providerName: 'unconfigured' | 'azure_foundry' | 'openai_compatible';
            endpointUrl: string;
            hasApiKey: boolean;
            modelName: string;
            systemPrompt: string;
            dailyTokenLimit: number;
            featureFlags: typeof flags;
          } | null;
        }>('/api/v1/admin/ai/config', { token: apiToken }),
        apiRequest<{ logs: typeof logs }>('/api/v1/admin/ai/usage', { token: apiToken }),
      ]);

      if (cfg.config) {
        setProviderName(cfg.config.providerName);
        setEndpointUrl(cfg.config.endpointUrl);
        setHasApiKey(cfg.config.hasApiKey);
        setModelName(cfg.config.modelName);
        setSystemPrompt(cfg.config.systemPrompt);
        setDailyTokenLimit(String(cfg.config.dailyTokenLimit));
        setFlags(cfg.config.featureFlags);
      }
      setLogs(usage.logs);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to load AI configuration');
    }
  }, [apiToken]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!apiToken) return;
    setNotice('');
    try {
      const res = await apiRequest<{ saved: boolean; hasApiKey: boolean }>(
        '/api/v1/admin/ai/config',
        {
          method: 'PUT',
          token: apiToken,
          body: {
            providerName,
            endpointUrl,
            apiKey: apiKey.trim() || undefined,
            modelName,
            systemPrompt,
            dailyTokenLimit: Number(dailyTokenLimit) || 25000,
            isActive: true,
            featureFlags: flags,
          },
        }
      );
      setApiKey('');
      setHasApiKey(res.hasApiKey);
      setNotice('AI provider configuration encrypted with AES-256-GCM and activated.');
      await load();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to save AI Studio settings');
    }
  };

  return (
    <AdminControlShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <TechnicalLabel>OWNER-ONLY SERVER AI GATEWAY</TechnicalLabel>
            <h1 className="mt-1 font-display text-3xl font-extrabold uppercase text-ink">
              AI Studio.
            </h1>
          </div>
          <Bot className="h-6 w-6 text-accent" aria-hidden="true" />
        </div>

        <GlassPlate variant="chamfer" className="p-6">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-xs text-inkMuted">Provider</label>
                <select
                  value={providerName}
                  onChange={(e) =>
                    setProviderName(
                      e.target.value as 'unconfigured' | 'azure_foundry' | 'openai_compatible'
                    )
                  }
                  className="w-full rounded-xl bg-canvas px-3 py-2.5 text-sm text-ink focus:outline-none"
                  style={{ border: '1px solid var(--border-subtle)' }}
                >
                  <option value="unconfigured">Unconfigured (Honest 503 Guard)</option>
                  <option value="azure_foundry">Azure AI Foundry</option>
                  <option value="openai_compatible">OpenAI-Compatible Server</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-xs text-inkMuted">Model Name</label>
                <input
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  className="w-full rounded-xl bg-canvas px-3 py-2.5 text-sm text-ink focus:outline-none"
                  style={{ border: '1px solid var(--border-subtle)' }}
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-xs text-inkMuted">
                  Server Endpoint URL
                </label>
                <input
                  value={endpointUrl}
                  onChange={(e) => setEndpointUrl(e.target.value)}
                  placeholder="https://your-foundry.openai.azure.com"
                  className="w-full rounded-xl bg-canvas px-3 py-2.5 text-sm text-ink focus:outline-none"
                  style={{ border: '1px solid var(--border-subtle)' }}
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-xs text-inkMuted">
                  Write-Only API Key ({hasApiKey ? 'Stored & AES Encrypted' : 'Not Set'})
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={hasApiKey ? '•••••••• (leave blank to keep)' : 'Enter provider key'}
                  className="w-full rounded-xl bg-canvas px-3 py-2.5 text-sm text-ink focus:outline-none"
                  style={{ border: '1px solid var(--border-subtle)' }}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-mono text-xs text-inkMuted">
                Server System Instructions
              </label>
              <textarea
                rows={3}
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                className="w-full rounded-xl bg-canvas px-3 py-2 text-sm text-ink focus:outline-none"
                style={{ border: '1px solid var(--border-subtle)' }}
              />
            </div>

            <div className="flex flex-wrap gap-4">
              {(Object.keys(flags) as Array<keyof typeof flags>).map((k) => (
                <label key={k} className="inline-flex items-center gap-2 font-mono text-xs text-ink">
                  <input
                    type="checkbox"
                    checked={flags[k]}
                    onChange={(e) => setFlags({ ...flags, [k]: e.target.checked })}
                  />
                  <span className="uppercase">{k}</span>
                </label>
              ))}
            </div>

            {notice && (
              <p role="status" className="inline-flex items-center gap-1.5 font-mono text-xs text-accent">
                <CheckCircle2 className="h-4 w-4" />
                {notice}
              </p>
            )}

            <div>
              <ActionButton type="submit" icon={<KeyRound className="h-4 w-4" />}>
                Encrypt &amp; Save AI Provider
              </ActionButton>
            </div>
          </form>
        </GlassPlate>

        <GlassPlate className="space-y-3 p-5">
          <span className="font-mono text-[10px] text-inkSubtle">
            RECENT AI TELEMETRY ({logs.length})
          </span>
          {logs.length === 0 ? (
            <p className="text-xs text-inkMuted">No AI completions recorded yet.</p>
          ) : (
            <div className="space-y-2 font-mono text-xs">
              {logs.map((l) => (
                <div key={l.id} className="flex flex-wrap justify-between rounded-xl bg-canvas p-3">
                  <span className="text-ink">
                    [{l.module}] {l.email}
                  </span>
                  <span className="text-accent">
                    {l.tokens_in + l.tokens_out} tok · {l.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </GlassPlate>
      </div>
    </AdminControlShell>
  );
}

export function AdminSecurityAndAuditPage({
  mode = 'security',
}: {
  mode?: 'security' | 'audit';
}) {
  const { apiToken } = useAuth();
  const [sessions, setSessions] = useState<
    Array<{
      id: string;
      email: string;
      is_owner: boolean;
      revoked_at: string | null;
      expires_at: string;
    }>
  >([]);
  const [logs, setLogs] = useState<
    Array<{
      id: string;
      action: string;
      target_type: string;
      target_id: string;
      actor_email: string | null;
      created_at: string;
    }>
  >([]);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    if (!apiToken || import.meta.env.MODE === 'test') return;
    try {
      const [sessRes, auditRes] = await Promise.all([
        apiRequest<{ sessions: typeof sessions }>('/api/v1/admin/sessions', {
          token: apiToken,
        }),
        apiRequest<{ logs: typeof logs }>('/api/v1/admin/audit-logs', { token: apiToken }),
      ]);
      setSessions(sessRes.sessions);
      setLogs(auditRes.logs);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to load security logs');
    }
  }, [apiToken]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleRevoke = async (sessionId: string) => {
    if (!apiToken) return;
    try {
      await apiRequest(`/api/v1/admin/sessions/${sessionId}/revoke`, {
        method: 'POST',
        token: apiToken,
      });
      setNotice('Session revoked and recorded in audit ledger.');
      await load();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to revoke session');
    }
  };

  return (
    <AdminControlShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <TechnicalLabel>
              {mode === 'audit' ? 'IMMUTABLE COMPLIANCE TRAIL' : 'OWNER PERIMETER & SESSIONS'}
            </TechnicalLabel>
            <h1 className="mt-1 font-display text-3xl font-extrabold uppercase text-ink">
              {mode === 'audit' ? 'Audit Ledger.' : 'Security Centre.'}
            </h1>
          </div>
          {mode === 'audit' ? (
            <Cpu className="h-6 w-6 text-accent" />
          ) : (
            <ShieldCheck className="h-6 w-6 text-accent" />
          )}
        </div>

        {notice && (
          <p role="status" className="font-mono text-xs text-accent">
            {notice}
          </p>
        )}

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <GlassPlate className="space-y-3 p-5">
            <span className="font-mono text-[10px] text-inkSubtle">
              ACTIVE SESSIONS ({sessions.length})
            </span>
            <div className="max-h-96 space-y-2 overflow-y-auto">
              {sessions.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-canvas p-3 text-xs"
                >
                  <div>
                    <p className="font-mono text-ink">
                      {s.email} {s.is_owner ? '(OWNER)' : ''}
                    </p>
                    <p className="font-mono text-[10px] text-inkSubtle">
                      {s.revoked_at ? 'REVOKED' : 'ACTIVE'}
                    </p>
                  </div>
                  {!s.revoked_at && (
                    <button
                      type="button"
                      onClick={() => void handleRevoke(s.id)}
                      className="rounded-full bg-rose-500/15 px-3 py-1 font-mono text-[10px] text-rose-300"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          </GlassPlate>

          <GlassPlate className="space-y-3 p-5">
            <span className="font-mono text-[10px] text-inkSubtle">
              AUDIT EVENTS ({logs.length})
            </span>
            <div className="max-h-96 space-y-2 overflow-y-auto font-mono text-xs">
              {logs.map((l) => (
                <div key={l.id} className="rounded-xl bg-canvas p-3">
                  <div className="flex justify-between text-accent">
                    <span>{l.action}</span>
                    <span>{l.target_type}</span>
                  </div>
                  <p className="mt-1 text-[10px] text-inkMuted">
                    By: {l.actor_email ?? 'system'} · Target: {l.target_id.slice(0, 18)}
                  </p>
                </div>
              ))}
            </div>
          </GlassPlate>
        </div>
      </div>
    </AdminControlShell>
  );
}
