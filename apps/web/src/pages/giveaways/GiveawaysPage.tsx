import { useMemo, useState, type FormEvent } from 'react';
import {
  Award,
  CheckCircle2,
  Gift,
  ShieldCheck,
  Ticket,
  X,
} from 'lucide-react';
import { GIVEAWAY_CATEGORIES, GiveawayEntrySchema } from '@2bhk/schemas';
import { SAMPLE_DATA_NOTICE } from '../../data/catalog';
import type { GiveawayCampaign } from '../../data/arenaData';
import { useArenaStore } from '../../hooks/useArenaStore';
import { Container, HairlineRule, TimecodeBadge } from '../../components/common/Container';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';
import { GlassPlate } from '../../components/cards/SurfacePlate';
import { ActionButton } from '../../components/buttons/ActionButton';

export function GiveawaysPage() {
  const { giveaways, myTickets, registerGiveawayEntry } = useArenaStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeModalCampaign, setActiveModalCampaign] =
    useState<GiveawayCampaign | null>(null);
  const [acceptedRules, setAcceptedRules] = useState(false);
  const [confirmEligibility, setConfirmEligibility] = useState(false);
  const [modalError, setModalError] = useState('');
  const [confirmedTicket, setConfirmedTicket] = useState<string | null>(null);

  const openCampaigns = useMemo(
    () =>
      giveaways.filter((g) => {
        if (g.status === 'COMPLETED') return false;
        if (selectedCategory !== 'All' && g.category !== selectedCategory) return false;
        return true;
      }),
    [giveaways, selectedCategory]
  );

  const completedHistory = useMemo(
    () => giveaways.filter((g) => g.status === 'COMPLETED'),
    [giveaways]
  );

  const openEntryModal = (campaign: GiveawayCampaign) => {
    setActiveModalCampaign(campaign);
    setAcceptedRules(false);
    setConfirmEligibility(false);
    setModalError('');
    setConfirmedTicket(null);
  };

  const handleConfirmEntry = (e: FormEvent) => {
    e.preventDefault();
    if (!activeModalCampaign) return;

    const parsed = GiveawayEntrySchema.safeParse({
      giveawayId: activeModalCampaign.id,
      acceptedRules,
      confirmRegionEligibility: confirmEligibility,
    });

    if (!parsed.success) {
      setModalError(parsed.error.issues[0]?.message ?? 'Eligibility confirmation required');
      return;
    }

    const res = registerGiveawayEntry(activeModalCampaign.id);
    if (!res.ok) {
      setModalError(res.error);
      return;
    }

    setModalError('');
    setConfirmedTicket(res.ticket.ticketCode);
  };

  return (
    <main className="py-12">
      <Container className="space-y-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-3">
            <TimecodeBadge label="REWARDS VAULT // AUDITED GIVEAWAYS" />
            <TechnicalLabel>7 CREATIVE REWARD CATEGORIES</TechnicalLabel>
            <h1 className="font-display text-[clamp(1.8rem,6vw,3.3rem)] font-extrabold uppercase leading-tight text-ink">
              Creator Giveaways.
            </h1>
            <p className="max-w-2xl text-sm text-inkMuted sm:text-base">
              Enter transparent studio drops across LUT packs, MOGRTs, presets, stock bundles, mentorships, and capsule merch—backed by deterministic winner audits.
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-inkSubtle">
              {SAMPLE_DATA_NOTICE}
            </p>
          </div>

          <ActionButton
            to="/student/giveaways"
            variant="outline"
            size="sm"
            icon={<Ticket className="h-4 w-4 text-accent" aria-hidden="true" />}
          >
            My Tickets ({myTickets.length})
          </ActionButton>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2">
          {(['All', ...GIVEAWAY_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              aria-pressed={selectedCategory === cat}
              className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors ${
                selectedCategory === cat
                  ? 'bg-accent font-bold text-accentFg'
                  : 'text-inkMuted hover:bg-hoverSurface hover:text-ink'
              }`}
              style={{ border: '1px solid var(--border-subtle)' }}
            >
              {cat}
            </button>
          ))}
        </div>

        <HairlineRule label={`ACTIVE DROPS (${openCampaigns.length})`} code="1 ENTRY / ACCOUNT" />

        {openCampaigns.length === 0 ? (
          <GlassPlate className="p-8 text-center">
            <p className="font-heading text-base font-bold text-ink">
              No active drops in {selectedCategory} right now — check Winner History below!
            </p>
          </GlassPlate>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {openCampaigns.map((drop, idx) => {
              const userTicket = myTickets.find((t) => t.giveawayId === drop.id);
              return (
                <GlassPlate
                  key={drop.id}
                  variant={idx % 2 === 0 ? 'chamfer' : 'rounded'}
                  highlight={Boolean(userTicket)}
                  className="flex flex-col justify-between p-6 sm:p-7"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase">
                      <span className="inline-flex items-center gap-1.5 text-accent">
                        <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                        {drop.category}
                      </span>
                      <span
                        className="rounded-full px-2.5 py-0.5 text-inkMuted"
                        style={{ border: '1px solid var(--border-subtle)' }}
                      >
                        {drop.status.replace('_', ' ')} · {drop.maxWinners} Winners
                      </span>
                    </div>

                    <h2 className="mt-3 font-display text-2xl font-extrabold text-ink">
                      {drop.title}
                    </h2>
                    <p className="mt-1 text-sm text-accent">{drop.bannerSubtitle}</p>

                    <ul className="mt-4 space-y-1.5 text-sm text-inkMuted">
                      {drop.prizeDetails.map((detail) => (
                        <li key={detail} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>

                    <div
                      className="mt-5 space-y-1 rounded-xl p-3.5 font-mono text-[11px] text-inkSubtle"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div>Window: {new Date(drop.startsAtIso).toLocaleDateString()} — {new Date(drop.endsAtIso).toLocaleDateString()}</div>
                      <div>Eligibility: {drop.eligibilityRules}</div>
                      <div>Audit Seed: {drop.seedHash} · Entries: {drop.entriesCount.toLocaleString()}</div>
                    </div>
                  </div>

                  <div className="mt-6">
                    {userTicket ? (
                      <div
                        className="flex items-center justify-between rounded-xl px-4 py-3 font-mono text-xs text-accent"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          border: '1px solid var(--border-strong)',
                        }}
                      >
                        <span className="inline-flex items-center gap-2 font-bold">
                          <Ticket className="h-4 w-4" aria-hidden="true" />
                          ENTERED // {userTicket.ticketCode}
                        </span>
                        <span className="text-[10px] text-inkSubtle">CONFIRMED</span>
                      </div>
                    ) : (
                      <ActionButton
                        onClick={() => openEntryModal(drop)}
                        className="w-full"
                        showArrow
                      >
                        Enter Giveaway
                      </ActionButton>
                    )}
                  </div>
                </GlassPlate>
              );
            })}
          </div>
        )}

        {/* AUDITED WINNER SELECTION & HISTORY */}
        <section aria-labelledby="winners-history-heading" className="space-y-6 pt-4">
          <HairlineRule label="AUDITED GIVEAWAY HISTORY" code="VERIFIABLE SEED DRAWS" />
          <h2
            id="winners-history-heading"
            className="font-display text-2xl font-extrabold uppercase text-ink sm:text-3xl"
          >
            Past Drops &amp; Winner Announcements.
          </h2>

          <div className="space-y-5">
            {completedHistory.map((item) => (
              <GlassPlate key={item.id} variant="chamfer" className="space-y-4 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] uppercase text-accent">
                      {item.category} · COMPLETED
                    </span>
                    <h3 className="font-heading text-xl font-bold text-ink">{item.title}</h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-inkSubtle">
                    <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
                    Seed: {item.seedHash}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {item.winners?.map((w) => (
                    <div
                      key={w.ticketCode}
                      className="rounded-xl p-4"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div className="flex items-center justify-between font-mono text-xs">
                        <span className="inline-flex items-center gap-1.5 font-bold text-accent">
                          <Award className="h-4 w-4" aria-hidden="true" />
                          {w.winnerName} ({w.winnerHandle})
                        </span>
                        <span className="text-inkSubtle">{w.ticketCode}</span>
                      </div>
                      <p className="mt-1.5 font-mono text-[11px] text-inkMuted">{w.auditNote}</p>
                    </div>
                  ))}
                </div>
              </GlassPlate>
            ))}
          </div>
        </section>
      </Container>

      {/* ENTRY REGISTRATION & CONFIRMATION MODAL */}
      {activeModalCampaign && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Giveaway entry registration"
          onClick={() => setActiveModalCampaign(null)}
        >
          <GlassPlate
            variant="chamfer"
            highlight
            className="w-full max-w-lg space-y-5 p-6 sm:p-8"
          >
            <div onClick={(e) => e.stopPropagation()} className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] uppercase text-accent">
                    {activeModalCampaign.category}
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-extrabold text-ink">
                    {activeModalCampaign.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModalCampaign(null)}
                  aria-label="Close giveaway modal"
                  className="rounded-full p-2 text-inkMuted hover:bg-hoverSurface hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {confirmedTicket ? (
                <div role="status" className="space-y-4 py-3 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-accent" aria-hidden="true" />
                  <h3 className="font-heading text-xl font-bold text-ink">
                    Entry Ticket Confirmed!
                  </h3>
                  <div
                    className="rounded-xl p-4 font-mono text-sm font-bold text-accent"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-strong)',
                    }}
                  >
                    {confirmedTicket}
                  </div>
                  <p className="text-xs text-inkMuted">
                    Saved inside your Student Giveaways hub. Duplicate entries for this drop are automatically blocked.
                  </p>
                  <div className="flex justify-center gap-3">
                    <ActionButton to="/student/giveaways" size="sm" showArrow>
                      View My Giveaways
                    </ActionButton>
                    <ActionButton
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveModalCampaign(null)}
                    >
                      Done
                    </ActionButton>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleConfirmEntry} className="space-y-4">
                  <p className="text-xs text-inkMuted">
                    {activeModalCampaign.eligibilityRules}
                  </p>

                  <label className="flex items-start gap-3 text-xs text-ink">
                    <input
                      type="checkbox"
                      checked={acceptedRules}
                      onChange={(e) => setAcceptedRules(e.target.checked)}
                      className="mt-0.5 accent-[var(--accent-primary)]"
                    />
                    <span>
                      I accept the official giveaway rules, one-entry-per-account policy, and distribution terms.
                    </span>
                  </label>

                  <label className="flex items-start gap-3 text-xs text-ink">
                    <input
                      type="checkbox"
                      checked={confirmEligibility}
                      onChange={(e) => setConfirmEligibility(e.target.checked)}
                      className="mt-0.5 accent-[var(--accent-primary)]"
                    />
                    <span>
                      I confirm my account satisfies the eligibility requirements listed for this drop.
                    </span>
                  </label>

                  {modalError && (
                    <p role="alert" className="font-mono text-xs text-rose-400">
                      {modalError}
                    </p>
                  )}

                  <div className="flex justify-end gap-2 pt-2">
                    <ActionButton
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveModalCampaign(null)}
                    >
                      Cancel
                    </ActionButton>
                    <ActionButton type="submit" size="sm" showArrow>
                      Confirm Entry
                    </ActionButton>
                  </div>
                </form>
              )}
            </div>
          </GlassPlate>
        </div>
      )}
    </main>
  );
}
