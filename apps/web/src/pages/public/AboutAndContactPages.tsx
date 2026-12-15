import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, Send, ShieldCheck } from 'lucide-react';
import { BRAND } from '@2bhk/shared';
import { Container, HairlineRule, TimecodeBadge } from '../../components/common/Container';
import { TechnicalLabel } from '../../components/typography/EditorialTypography';
import { GlassPlate } from '../../components/cards/SurfacePlate';
import { ActionButton } from '../../components/buttons/ActionButton';

export function AboutPage() {
  return (
    <main className="py-12">
      <Container className="space-y-12">
        <div className="space-y-4">
          <TimecodeBadge label="STUDIO MANIFESTO // ABOUT US" />
          <TechnicalLabel>{BRAND.name} · {BRAND.tagline}</TechnicalLabel>
          <h1 className="font-display text-4xl font-extrabold uppercase text-ink sm:text-5xl">
            Not Just Tutorials. A Creative Production Universe.
          </h1>
          <p className="max-w-3xl text-base text-inkMuted sm:text-lg">
            {BRAND.name} was founded with one mission: replace passive, scattered video tutorials
            with an authentic studio pipeline combining structured masterclasses, raw production
            footage, mentor critiques, creative battles, and authorized AI guidance.
          </p>
        </div>

        <HairlineRule label="FOUR CREATIVE PILLARS" code={BRAND.campaignTitle} />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {[
            {
              code: '01',
              title: 'Software Depth Across 8 Tools',
              body: 'Dedicated paths for Premiere Pro, After Effects, Photoshop, Illustrator, DaVinci Resolve, Audition, Blender, and CapCut.',
            },
            {
              code: '02',
              title: 'Real Raw Footage & Grading Rubrics',
              body: 'Students work with camera-original clips and structured feedback cycles mirroring real agency and post-house delivery.',
            },
            {
              code: '03',
              title: 'Community Arena & Transparent Giveaways',
              body: 'Monthly edit challenges, public portfolios, and auditable giveaway drops keep creative momentum high.',
            },
            {
              code: '04',
              title: 'Owner-Controlled Dynamic Architecture',
              body: 'Built cleanly with four distinct dark themes, multi-font typography, and encrypted owner-only controls.',
            },
          ].map((pillar) => (
            <GlassPlate key={pillar.code} variant="chamfer" className="p-7">
              <span className="font-mono text-xs font-bold text-accent">{pillar.code}</span>
              <h2 className="mt-2 font-heading text-xl font-bold text-ink">{pillar.title}</h2>
              <p className="mt-2 text-sm text-inkMuted">{pillar.body}</p>
            </GlassPlate>
          ))}
        </div>
      </Container>
    </main>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Cohort & Enrollment Inquiry');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please share at least 10 characters in your message.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <main className="py-12">
      <Container className="space-y-10">
        <div className="space-y-4">
          <TimecodeBadge label="STUDIO DESK // CONTACT" />
          <TechnicalLabel>REACH THE 2BHK VERSE</TechnicalLabel>
          <h1 className="font-display text-4xl font-extrabold uppercase text-ink sm:text-5xl">
            Contact Studio.
          </h1>
          <p className="max-w-2xl text-base text-inkMuted">
            Questions about cohorts, team training, brand collaborations, or giveaway rules? Send a note directly to our desk.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <GlassPlate variant="chamfer" highlight className="p-7 sm:p-9 lg:col-span-7">
            {submitted ? (
              <div role="status" className="space-y-4 py-6">
                <CheckCircle2 className="h-10 w-10 text-accent" aria-hidden="true" />
                <h2 className="font-heading text-2xl font-bold text-ink">
                  Inquiry Recorded (Preview Mode)
                </h2>
                <p className="text-sm text-inkMuted">
                  Thanks, {name}. Your message under <strong>{topic}</strong> has been validated locally. Live email routing connects in Phase 9.
                </p>
                <ActionButton
                  variant="outline"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                    setMessage('');
                  }}
                >
                  Send Another Message
                </ActionButton>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="mb-1.5 block font-mono text-xs text-inkMuted">
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-xl px-4 py-3 text-sm text-ink placeholder:text-inkSubtle focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="mb-1.5 block font-mono text-xs text-inkMuted">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="w-full rounded-xl px-4 py-3 text-sm text-ink placeholder:text-inkSubtle focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-topic" className="mb-1.5 block font-mono text-xs text-inkMuted">
                    Inquiry Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full rounded-xl px-4 py-3 text-sm text-ink focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <option>Cohort & Enrollment Inquiry</option>
                    <option>Team / Studio Licensing</option>
                    <option>Giveaway & Challenge Rules</option>
                    <option>Creator Partnerships</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className="mb-1.5 block font-mono text-xs text-inkMuted">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us what you are looking to learn or build..."
                    className="w-full rounded-xl px-4 py-3 text-sm text-ink placeholder:text-inkSubtle focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  />
                </div>

                {error && (
                  <p role="alert" className="font-mono text-xs text-rose-400">
                    {error}
                  </p>
                )}

                <ActionButton
                  type="submit"
                  size="lg"
                  icon={<Send className="h-4 w-4" aria-hidden="true" />}
                >
                  Send Message
                </ActionButton>
              </form>
            )}
          </GlassPlate>

          <div className="space-y-5 lg:col-span-5">
            <GlassPlate className="space-y-3 p-6">
              <div className="flex items-center gap-2 font-mono text-xs text-accent">
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>DIRECT STUDIO EMAIL</span>
              </div>
              <p className="font-heading text-lg font-bold text-ink">{BRAND.supportEmail}</p>
              <p className="text-sm text-inkMuted">
                Mon–Sat · 10:00 AM – 7:00 PM IST. Average response time under 24 hours.
              </p>
            </GlassPlate>

            <GlassPlate className="space-y-3 p-6">
              <div className="flex items-center gap-2 font-mono text-xs text-accent">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>SECURITY & OWNERSHIP</span>
              </div>
              <p className="text-sm text-inkMuted">
                Administration, pricing updates, and global design customizations are strictly protected for the verified owner account only.
              </p>
            </GlassPlate>
          </div>
        </div>
      </Container>
    </main>
  );
}
