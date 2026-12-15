import { Gift, Ticket } from 'lucide-react';
import { useArenaStore } from '../../hooks/useArenaStore';
import { HairlineRule, TimecodeBadge } from '../../components/common/Container';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';
import { GlassPlate } from '../../components/cards/SurfacePlate';
import { ActionButton } from '../../components/buttons/ActionButton';
import { StudentWorkspaceShell } from '../../layouts/StudentWorkspaceShell';

export function StudentGiveawaysPage() {
  const { giveaways, myTickets } = useArenaStore();

  const joined = myTickets
    .map((ticket) => ({
      ticket,
      campaign: giveaways.find((g) => g.id === ticket.giveawayId),
    }))
    .filter((entry) => Boolean(entry.campaign));

  return (
    <StudentWorkspaceShell>
      <div className="space-y-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-3">
            <TimecodeBadge label="STUDENT WORKSPACE // MY GIVEAWAYS" />
            <TechnicalLabel>ACTIVE ENTRIES &amp; DRAW TICKETS</TechnicalLabel>
            <h1 className="font-display text-[clamp(1.8rem,6vw,3.1rem)] font-extrabold uppercase leading-tight text-ink">
              My Giveaways.
            </h1>
          </div>
          <ActionButton to="/giveaways" size="sm" showArrow>
            Browse Active Drops
          </ActionButton>
        </div>

        <HairlineRule label={`REGISTERED TICKETS (${joined.length})`} code="AUDIT LOGGED" />

        {joined.length === 0 ? (
          <GlassPlate className="space-y-4 p-10 text-center">
            <Gift className="mx-auto h-10 w-10 text-accent" aria-hidden="true" />
            <h2 className="font-heading text-xl font-bold text-ink">
              You haven&apos;t entered any giveaways yet.
            </h2>
            <p className="mx-auto max-w-md text-sm text-inkMuted">
              Explore active LUT packs, MOGRT bundles, presets, and 1-on-1 mentorship drops in the Rewards Vault.
            </p>
            <ActionButton to="/giveaways" showArrow>
              Explore Giveaways
            </ActionButton>
          </GlassPlate>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {joined.map(({ ticket, campaign }) => (
              <GlassPlate key={ticket.ticketCode} variant="chamfer" highlight className="space-y-3 p-6">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-accent">{campaign!.category}</span>
                  <span className="text-inkSubtle">{campaign!.status}</span>
                </div>
                <h2 className="font-heading text-xl font-bold text-ink">{campaign!.title}</h2>
                <div
                  className="flex items-center justify-between rounded-xl px-4 py-3 font-mono text-xs text-accent"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border-strong)',
                  }}
                >
                  <span className="inline-flex items-center gap-2 font-bold">
                    <Ticket className="h-4 w-4" aria-hidden="true" />
                    {ticket.ticketCode}
                  </span>
                  <span>Draw {new Date(campaign!.endsAtIso).toLocaleDateString()}</span>
                </div>
              </GlassPlate>
            ))}
          </div>
        )}
      </div>
    </StudentWorkspaceShell>
  );
}
