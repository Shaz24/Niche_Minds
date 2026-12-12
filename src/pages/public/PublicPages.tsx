import { Link } from 'react-router-dom';
import {
  Brain,
  Compass,
  MessageSquareText,
  Sparkles,
  UserPlus,
  UserSearch,
  Users,
} from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Badge, Button, Card } from '../../components/ui/primitives';

export function AboutPage() {
  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-gutter-md md:px-gutter-lg py-16 flex flex-col gap-gutter-xl">
        <section className="flex flex-col gap-4 max-w-3xl">
          <Badge className="w-fit px-3.5 py-1">OUR MISSION</Badge>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-[var(--ink-primary)] text-balance">
            Built for the curious ones who felt out of place.
          </h1>
          <p className="font-body text-body-lg text-[var(--ink-muted)] text-pretty">
            oneUPONzero started in Odisha with a simple observation: smart, introspective students
            and young professionals often have nobody in their immediate circle who wants to talk
            about astrophysics, Odia literature, systems thinking, or philosophy for hours.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          <Card className="h-full p-6 flex flex-col gap-3">
            <Brain className="w-6 h-6 text-[var(--accent)]" />
            <h2 className="font-headline text-headline-sm text-[var(--ink-primary)]">
              Why oneUPONzero exists
            </h2>
            <p className="font-body text-body-md text-[var(--ink-muted)] text-pretty">
              Conventional social platforms reward outrage, selfies, and viral brevity. We built a
              calm, ad-free sanctuary where shared intellectual curiosity is the only currency.
            </p>
          </Card>

          <Card className="h-full p-6 flex flex-col gap-3">
            <Users className="w-6 h-6 text-[#38BDF8]" />
            <h2 className="font-headline text-headline-sm text-[var(--ink-primary)]">
              Community-first philosophy
            </h2>
            <p className="font-body text-body-md text-[var(--ink-muted)] text-pretty">
              No influencer hierarchies, no follower counts, and no algorithmic traps. Every room is
              shaped by its members in English, Hindi, and Odia.
            </p>
          </Card>
        </section>

        <Card className="p-8 flex flex-col gap-6 bg-[var(--bg-elevated)]">
          <h2 className="font-headline text-headline-md text-[var(--ink-primary)]">
            Platform values
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            <div className="flex flex-col gap-2">
              <p className="font-mono text-[11px] text-[var(--accent)]">01 • IDENTITY</p>
              <h3 className="font-title text-title-md text-[var(--ink-primary)]">
                Interests over appearance
              </h3>
              <p className="font-body text-body-md text-[var(--ink-muted)]">
                Profiles highlight what you can talk about for hours, not curated photos.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <p className="font-mono text-[11px] text-[var(--accent)]">02 • CONVERSATION</p>
              <h3 className="font-title text-title-md text-[var(--ink-primary)]">Depth over likes</h3>
              <p className="font-body text-body-md text-[var(--ink-muted)]">
                Threaded discussions encourage thoughtful replies rather than quick reactions.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <p className="font-mono text-[11px] text-[var(--accent)]">03 • ACCESS</p>
              <h3 className="font-title text-title-md text-[var(--ink-primary)]">Always free</h3>
              <p className="font-body text-body-md text-[var(--ink-muted)]">
                Zero paywalls, zero subscriptions, and zero ad-driven engagement loops.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </PublicLayout>
  );
}

const HOW_STEPS = [
  {
    icon: UserPlus,
    num: 'STEP 01',
    title: 'Create your profile',
    body: 'Sign up for free and tell us what you can talk about for hours, along with your preferred languages (English, Hindi, or Odia).',
  },
  {
    icon: Sparkles,
    num: 'STEP 02',
    title: 'Select your interests',
    body: 'Choose from Technology, AI, Space, Philosophy, Literature, History, and more—or propose a custom niche tag.',
  },
  {
    icon: UserSearch,
    num: 'STEP 03',
    title: 'Discover people',
    body: 'See peers across Bhubaneswar, Cuttack, Rourkela, and beyond ranked by transparent weighted interest compatibility.',
  },
  {
    icon: Users,
    num: 'STEP 04',
    title: 'Join communities',
    body: 'Step into focused, well-moderated rooms with clear rules and dedicated discussion channels.',
  },
  {
    icon: MessageSquareText,
    num: 'STEP 05',
    title: 'Start meaningful conversations',
    body: 'Publish threaded questions, exchange nested replies in real time, and build genuine connections.',
  },
];

export function HowItWorksPage() {
  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-gutter-md md:px-gutter-lg py-16 flex flex-col gap-gutter-xl">
        <section className="max-w-2xl flex flex-col gap-3">
          <Badge className="w-fit px-3.5 py-1">5 SIMPLE STEPS</Badge>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-[var(--ink-primary)] text-balance">
            From quiet curiosity to real conversation.
          </h1>
          <p className="font-body text-body-lg text-[var(--ink-muted)]">
            No algorithms to game, no swiping—just five intentional steps to find your intellectual
            circle.
          </p>
        </section>

        <section className="flex flex-col gap-gutter-md">
          {HOW_STEPS.map((step) => {
            const StepIcon = step.icon;
            return (
              <Card key={step.title} className="p-6 flex items-start gap-5">
                <span className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] flex items-center justify-center shrink-0">
                  <StepIcon className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-mono text-[11px] text-[var(--accent)]">{step.num}</p>
                  <h2 className="font-title text-title-lg text-[var(--ink-primary)] mt-0.5">
                    {step.title}
                  </h2>
                  <p className="font-body text-body-md text-[var(--ink-muted)] mt-1">
                    {step.body}
                  </p>
                </div>
              </Card>
            );
          })}
        </section>

        <div className="flex flex-wrap gap-3">
          <Link to="/signup">
            <Button>Create free account</Button>
          </Link>
          <Link to="/discover">
            <Button variant="secondary">Open Discover</Button>
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}

export function HelpFaqPage() {
  return (
    <PublicLayout>
      <div className="max-w-3xl mx-auto px-gutter-md md:px-gutter-lg py-16 flex flex-col gap-gutter-lg w-full">
        <header>
          <Badge className="mb-3">SUPPORT</Badge>
          <h1 className="font-headline text-headline-lg text-[var(--ink-primary)]">
            Help &amp; FAQ
          </h1>
          <p className="font-body text-body-lg text-[var(--ink-muted)] mt-1">
            Common questions about oneUPONzero.
          </p>
        </header>

        <div className="flex flex-col gap-4">
          <Card className="p-5">
            <details open>
              <summary className="font-title text-title-md text-[var(--ink-primary)] cursor-pointer">
                Is oneUPONzero really free?
              </summary>
              <p className="font-body text-body-md text-[var(--ink-muted)] mt-2">
                Yes. oneUPONzero is 100% free with no subscriptions, no paywalls, and no ad-driven feeds.
              </p>
            </details>
          </Card>
          <Card className="p-5">
            <details>
              <summary className="font-title text-title-md text-[var(--ink-primary)] cursor-pointer">
                Is this a dating app?
              </summary>
              <p className="font-body text-body-md text-[var(--ink-muted)] mt-2">
                No. There is no swiping or appearance-based matching. Connections are scored purely on
                shared interests, conversation topics, languages, and location relevance.
              </p>
            </details>
          </Card>
          <Card className="p-5">
            <details>
              <summary className="font-title text-title-md text-[var(--ink-primary)] cursor-pointer">
                Which languages are supported?
              </summary>
              <p className="font-body text-body-md text-[var(--ink-muted)] mt-2">
                You can select English, Hindi, and Odia in onboarding and settings.
              </p>
            </details>
          </Card>
        </div>
      </div>
    </PublicLayout>
  );
}

export function PrivacyTermsPage() {
  return (
    <PublicLayout>
      <div className="max-w-3xl mx-auto px-gutter-md md:px-gutter-lg py-16 flex flex-col gap-gutter-lg">
        <div>
          <Badge className="mb-3">LEGAL &amp; PRIVACY</Badge>
          <h1 className="font-headline text-headline-lg text-[var(--ink-primary)]">
            Privacy Policy &amp; Terms of Service
          </h1>
        </div>
        <Card className="p-6 flex flex-col gap-3">
          <h2 className="font-title text-title-lg text-[var(--ink-primary)]">
            1. Your privacy comes first
          </h2>
          <p className="font-body text-body-md text-[var(--ink-muted)] max-w-prose">
            Private email addresses remain strictly within authentication storage and are never
            exposed on public profiles. We never sell personal data or run third-party ad trackers.
          </p>
        </Card>
        <Card className="p-6 flex flex-col gap-3">
          <h2 className="font-title text-title-lg text-[var(--ink-primary)]">
            2. Community conduct
          </h2>
          <p className="font-body text-body-md text-[var(--ink-muted)] max-w-prose">
            Treat fellow members with intellectual generosity. Harassment, hate speech, threats, or
            spam results in moderation review and potential suspension or ban.
          </p>
        </Card>
      </div>
    </PublicLayout>
  );
}

export function NotFoundPage() {
  return (
    <main className="min-h-screen bg-[var(--bg-canvas)] atmos-grid-bg flex flex-col items-center justify-center px-gutter-md text-center gap-5 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 w-[520px] h-[320px] rounded-full bg-[var(--accent-soft)] blur-[130px]"
      />
      <span className="relative inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)]">
        <Compass className="w-8 h-8" />
      </span>
      <p className="relative font-mono text-[12px] text-[var(--accent)] tracking-widest">
        ERROR 404
      </p>
      <h1 className="relative font-display text-headline-lg text-[var(--ink-primary)]">
        This curiosity trail doesn&apos;t exist.
      </h1>
      <p className="relative font-body text-body-md text-[var(--ink-muted)] max-w-md">
        The discussion or community you were looking for may have moved or been archived.
      </p>
      <Link to="/discover" className="relative">
        <Button size="lg">Return to Discover</Button>
      </Link>
    </main>
  );
}
