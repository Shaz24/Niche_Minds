import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Compass,
  CompassIcon,
  MessageSquareText,
  Sparkles,
  UserPlus,
  UserSearch,
  Users,
  Brain,
} from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Badge, Button, Card } from '../../components/ui/primitives';
import { isSupabaseConfigured } from '../../integrations/supabase/client';
import { listCommunities } from '../../services/community.service';

export function LandingPage() {
  const { data: communities = [] } = useQuery({
    queryKey: ['public-communities'],
    queryFn: () => listCommunities(),
    enabled: isSupabaseConfigured,
  });

  const featured = communities.slice(0, 3);

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg pt-12 md:pt-16 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container border border-outline-variant w-fit">
            <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
            <span className="font-label text-label-md text-secondary">
              Free &amp; interest-first • Launching across Odisha
            </span>
          </div>

          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
            Find your kind of curious.
          </h1>

          <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
            A quiet, ad-free space for college students and young professionals who crave real
            conversations over noisy feeds. Connect through shared fascinations—from astrophysics
            and AI to Odia literature and philosophy.
          </p>

          <div className="flex flex-wrap items-center gap-gutter-md pt-2">
            <Link to="/signup">
              <Button size="lg" className="shadow-[0_0_24px_rgba(57,139,255,0.32)]">
                <Compass className="w-4 h-4" />
                <span>Find Your People</span>
              </Button>
            </Link>

            <Link to="/communities">
              <Button variant="secondary" size="lg">
                <span>Explore Communities</span>
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-gutter-md pt-4 border-t border-outline-variant/60 max-w-lg">
            <div>
              <p className="font-headline text-headline-sm text-on-surface tabular-nums">
                {communities.length > 0 ? `${communities.length}+` : '8+'}
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">Niche communities</p>
            </div>
            <div>
              <p className="font-headline text-headline-sm text-on-surface tabular-nums">100%</p>
              <p className="font-body text-body-sm text-on-surface-variant">Free, zero ads</p>
            </div>
            <div>
              <p className="font-headline text-headline-sm text-on-surface tabular-nums">3</p>
              <p className="font-body text-body-sm text-on-surface-variant">Languages (EN/HI/OR)</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative rounded-xl bg-surface-container/80 backdrop-blur-xl border border-outline-variant p-3 shadow-[0_16px_48px_rgba(0,0,0,0.45)]">
            <img
              src="/images/hero_curious_minds.jpg"
              alt="Interconnected glassmorphic nodes representing curious minds"
              className="w-full aspect-video object-cover rounded-lg"
            />
            <div className="mt-3 p-4 rounded-md bg-surface-container-low/90 border border-outline-variant/60 flex items-center justify-between gap-4">
              <div>
                <p className="font-label text-label-md text-secondary">
                  Community-first conversations
                </p>
                <p className="font-title text-title-md text-on-surface">
                  Can local-first AI models preserve regional languages like Odia?
                </p>
              </div>
              <Badge>AI Explorers</Badge>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Communities */}
      <section className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Featured communities
            </h2>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              Thoughtful spaces organized by curiosity, never by clout.
            </p>
          </div>
          <Link to="/communities" className="font-label text-label-lg text-secondary hover:underline">
            Browse all communities
          </Link>
        </div>

        {featured.length === 0 ? (
          <Card className="p-6 text-body-md text-on-surface-variant">
            Communities appear here once connected to your Supabase database (seeded via{' '}
            <code className="font-mono text-secondary">supabase/seed.sql</code>).
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {featured.map((community) => (
              <Card
                key={community.id}
                className="h-full p-6 flex flex-col justify-between gap-5 hover:border-primary/60 transition-colors duration-state-change"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-title text-title-lg text-on-surface">{community.name}</h3>
                      <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                        {community.member_count} members
                      </p>
                    </div>
                    <Badge>{community.category}</Badge>
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty">
                    {community.description}
                  </p>
                </div>
                <footer className="flex items-center justify-between pt-3 border-t border-outline-variant/60">
                  <span className="font-label text-label-md text-secondary">
                    {community.languages}
                  </span>
                  <Link to={`/communities/${community.id}`}>
                    <Button size="sm">Open</Button>
                  </Link>
                </footer>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* How it works summary */}
      <section className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-12 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        <div className="lg:col-span-7 flex flex-col gap-4 justify-center">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Built for people who hate noisy feeds.
          </h2>
          <p className="font-body text-body-lg text-on-surface-variant max-w-prose">
            No swiping, no algorithmic traps, and no vanity metrics. Niche Minds matches you by
            shared interests, what you can talk about for hours, and preferred languages.
          </p>
          <div className="pt-2">
            <Link to="/how-it-works" className="font-label text-label-lg text-secondary hover:underline">
              See how Niche Minds works →
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-md bg-surface-container-low border border-outline-variant p-6 flex flex-col gap-5">
          <div className="flex items-start gap-4">
            <span className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-title text-title-md text-on-surface">Select your curiosities</h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Pick topics you care about and share what you can talk about for hours.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <span className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-title text-title-md text-on-surface">Join niche communities</h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Enter focused rooms in English, Hindi, or Odia without influencer noise.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <span className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
              <MessageSquareText className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-title text-title-md text-on-surface">Start meaningful threads</h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Build genuine connections with peers who understand your niche.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Free CTA */}
      <section className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-12">
        <div className="rounded-xl bg-surface-container border border-primary/40 p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-[0_0_32px_rgba(57,139,255,0.12)]">
          <div className="max-w-xl">
            <h2 className="font-headline text-headline-md text-on-surface">
              Always free. Built for depth, not clicks.
            </h2>
            <p className="font-body text-body-md text-on-surface-variant mt-2">
              No subscriptions, no swiping, no algorithmic traps. Join curious minds across
              Bhubaneswar, Cuttack, Rourkela, and beyond.
            </p>
          </div>
          <Link to="/signup">
            <Button className="shrink-0">Create free account</Button>
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}

export function AboutPage() {
  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-gutter-md md:px-gutter-lg py-16 flex flex-col gap-gutter-xl">
        <section className="flex flex-col gap-4 max-w-3xl">
          <Badge variant="muted" className="w-fit px-3.5 py-1 text-secondary">
            Our mission
          </Badge>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
            Built for the curious ones who felt out of place.
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant text-pretty">
            Niche Minds started in Odisha with a simple observation: smart, introspective students
            and young professionals often have nobody in their immediate circle who wants to talk
            about astrophysics, Odia literature, systems thinking, or philosophy for hours.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          <Card className="h-full p-6 flex flex-col gap-3">
            <Brain className="w-6 h-6 text-secondary" />
            <h2 className="font-headline text-headline-sm text-on-surface">Why Niche Minds exists</h2>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Conventional social platforms reward outrage, selfies, and viral brevity. We built a
              calm, ad-free sanctuary where shared intellectual curiosity is the only currency.
            </p>
          </Card>

          <Card className="h-full p-6 flex flex-col gap-3">
            <Users className="w-6 h-6 text-secondary" />
            <h2 className="font-headline text-headline-sm text-on-surface">
              Community-first philosophy
            </h2>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              No influencer hierarchies, no follower counts, and no algorithmic traps. Every room is
              shaped by its members in English, Hindi, and Odia.
            </p>
          </Card>
        </section>

        <section className="rounded-xl bg-surface-container-low border border-outline-variant p-8 flex flex-col gap-6">
          <h2 className="font-headline text-headline-md text-on-surface">Platform values</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            <div className="flex flex-col gap-2">
              <h3 className="font-title text-title-md text-on-surface">Interests over appearance</h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Profiles highlight what you can talk about for hours, not curated photos.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="font-title text-title-md text-on-surface">Depth over likes</h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Threaded discussions encourage thoughtful replies rather than quick reactions.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="font-title text-title-md text-on-surface">Always free</h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Zero paywalls, zero subscriptions, and zero ad-driven engagement loops.
              </p>
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}

const HOW_STEPS = [
  {
    icon: UserPlus,
    title: '1. Create your profile',
    body: 'Sign up for free and tell us what you can talk about for hours, along with your preferred languages (English, Hindi, or Odia).',
  },
  {
    icon: Sparkles,
    title: '2. Select your interests',
    body: 'Choose from Technology, AI, Space, Philosophy, Literature, History, and more—or propose a custom niche tag.',
  },
  {
    icon: UserSearch,
    title: '3. Discover people',
    body: 'See peers across Bhubaneswar, Cuttack, Rourkela, and beyond ranked by transparent weighted interest compatibility.',
  },
  {
    icon: Users,
    title: '4. Join communities',
    body: 'Step into focused, well-moderated rooms with clear rules and dedicated discussion channels.',
  },
  {
    icon: MessageSquareText,
    title: '5. Start meaningful conversations',
    body: 'Publish threaded questions, exchange nested replies in real time, and build genuine connections.',
  },
];

export function HowItWorksPage() {
  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-gutter-md md:px-gutter-lg py-16 flex flex-col gap-gutter-xl">
        <section className="max-w-2xl flex flex-col gap-3">
          <Badge variant="muted" className="w-fit px-3.5 py-1 text-secondary">
            5 simple steps
          </Badge>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
            From quiet curiosity to real conversation.
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            No algorithms to game, no swiping—just five intentional steps to find your intellectual
            circle.
          </p>
        </section>

        <section className="flex flex-col gap-gutter-md">
          {HOW_STEPS.map((step) => {
            const StepIcon = step.icon;
            return (
              <Card key={step.title} className="p-6 flex items-start gap-5">
                <span className="w-11 h-11 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <StepIcon className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="font-title text-title-lg text-on-surface">{step.title}</h2>
                  <p className="font-body text-body-md text-on-surface-variant mt-1">{step.body}</p>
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
          <h1 className="font-headline text-headline-lg text-on-surface">Help &amp; FAQ</h1>
          <p className="font-body text-body-lg text-on-surface-variant mt-1">
            Common questions about Niche Minds.
          </p>
        </header>

        <div className="flex flex-col gap-4">
          <details open className="rounded-md bg-surface-container/90 border border-outline-variant p-5">
            <summary className="font-title text-title-md text-on-surface cursor-pointer">
              Is Niche Minds really free?
            </summary>
            <p className="font-body text-body-md text-on-surface-variant mt-2">
              Yes. Niche Minds is 100% free with no subscriptions, no paywalls, and no ad-driven feeds.
            </p>
          </details>
          <details className="rounded-md bg-surface-container/90 border border-outline-variant p-5">
            <summary className="font-title text-title-md text-on-surface cursor-pointer">
              Is this a dating app?
            </summary>
            <p className="font-body text-body-md text-on-surface-variant mt-2">
              No. There is no swiping or appearance-based matching. Connections are scored purely on
              shared interests, conversation topics, languages, and location relevance.
            </p>
          </details>
          <details className="rounded-md bg-surface-container/90 border border-outline-variant p-5">
            <summary className="font-title text-title-md text-on-surface cursor-pointer">
              Which languages are supported?
            </summary>
            <p className="font-body text-body-md text-on-surface-variant mt-2">
              You can select English, Hindi, and Odia in onboarding and settings.
            </p>
          </details>
        </div>
      </div>
    </PublicLayout>
  );
}

export function PrivacyTermsPage() {
  return (
    <PublicLayout>
      <div className="max-w-3xl mx-auto px-gutter-md md:px-gutter-lg py-16 flex flex-col gap-gutter-lg">
        <h1 className="font-headline text-headline-lg text-on-surface">
          Privacy Policy &amp; Terms of Service
        </h1>
        <Card className="p-6 flex flex-col gap-3">
          <h2 className="font-title text-title-lg text-on-surface">1. Your privacy comes first</h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-prose">
            Private email addresses remain strictly within authentication storage and are never
            exposed on public profiles. We never sell personal data or run third-party ad trackers.
          </p>
        </Card>
        <Card className="p-6 flex flex-col gap-3">
          <h2 className="font-title text-title-lg text-on-surface">2. Community conduct</h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-prose">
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
    <main className="min-h-screen flex flex-col items-center justify-center px-gutter-md text-center gap-5">
      <span className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-surface-container border border-outline-variant text-secondary">
        <CompassIcon className="w-8 h-8" />
      </span>
      <p className="font-label text-label-lg text-secondary tabular-nums">404</p>
      <h1 className="font-headline text-headline-lg text-on-surface">
        This curiosity trail doesn&apos;t exist.
      </h1>
      <p className="font-body text-body-md text-on-surface-variant max-w-md">
        The discussion or community you were looking for may have moved or been archived.
      </p>
      <Link to="/discover">
        <Button size="lg">Return to Discover</Button>
      </Link>
    </main>
  );
}
