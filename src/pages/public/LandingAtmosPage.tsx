import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  ChevronDown,
  Compass,
  Globe2,
  Layers,
  Lock,
  MessageSquareText,
  Network,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { isSupabaseConfigured } from '../../integrations/supabase/client';
import { listCommunities } from '../../services/community.service';
import { Badge, Button } from '../../components/ui/primitives';

type PreviewTab = 'overview' | 'communities' | 'matching' | 'discussions';

const PREVIEW_PROMPTS = [
  {
    id: 'nlp',
    question: 'Who shares my curiosity in local-first AI & Odia literature?',
    answer:
      'Found 14 curious minds in Bhubaneswar & Cuttack with 88–96% interest compatibility. AI Explorers and Philosophy Corner have active discussions tonight.',
    highlights: [
      { label: 'Ananya Panda • IIT Bhubaneswar', meta: '94% match • AI, Odia NLP, Cognitive Science' },
      { label: 'Meera Senapati • Ravenshaw Univ', meta: '89% match • Odia Literature, Stoic Ethics' },
    ],
  },
  {
    id: 'cosmos',
    question: 'What is active right now in Space & The Unknown?',
    answer:
      '3 active threads tonight, including a deep comparison of Samanta Chandrasekhar’s 19th-century Khandapada lunar tables against JPL Horizons orbital ephemeris.',
    highlights: [
      { label: 'Rohan Das • NIT Rourkela', meta: 'Moderator • Orbital Math & Backyard Telescopes' },
      { label: '# orbital-math • 14 thoughtful replies', meta: 'English • Zero algorithmic noise' },
    ],
  },
  {
    id: 'scoring',
    question: 'How does oneUPONzero match people without swiping?',
    answer:
      'Every match is calculated transparently in PostgreSQL: 60% shared interests, 25% conversation topics, 10% language compatibility, and 5% regional proximity.',
    highlights: [
      { label: 'Interests over appearance', meta: 'No appearance ranking or swipe decks' },
      { label: 'Safety built into every layer', meta: 'Supabase RLS, block controls & moderation' },
    ],
  },
];

const REGIONAL_SIGNALS = [
  { region: 'Bhubaneswar', metric: 'AI Explorers & Tech', status: 'Active circles' },
  { region: 'Rourkela', metric: 'Space & The Unknown', status: 'Live threads' },
  { region: 'Cuttack', metric: 'Philosophy & Odia Lit', status: 'Reading circles' },
  { region: 'Across India', metric: 'Psychology Lab', status: 'Open in EN/HI/OR' },
];

const FAQ_ITEMS = [
  {
    q: 'Is oneUPONzero really free?',
    a: 'Yes. oneUPONzero is 100% free with no subscriptions, no paywalls, and no ad-driven engagement loops.',
  },
  {
    q: 'Is this a dating app?',
    a: 'No. There is zero swiping and zero appearance-based matching. Connections are built purely around shared interests, conversation topics, and languages.',
  },
  {
    q: 'How does people matching work?',
    a: 'Our PostgreSQL matching engine scores compatibility transparently: 60% shared interests, 25% conversation topics ("What can you talk about for hours?"), 10% language overlap, and 5% city/state proximity.',
  },
  {
    q: 'Which languages are supported?',
    a: 'You can select English, Hindi, and Odia during onboarding and filter communities or peers by preferred language.',
  },
  {
    q: 'How are communities moderated and kept safe?',
    a: 'Every user can block accounts and report posts, comments, or profiles. Row Level Security hides blocked content at the database layer while moderators review reports.',
  },
];

function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function LandingAtmosPage() {
  const { user, isConfigured } = useAuth();
  const [now, setNow] = useState(() => new Date());
  const [previewTab, setPreviewTab] = useState<PreviewTab>('overview');
  const [activePromptIdx, setActivePromptIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const { data: communities = [] } = useQuery({
    queryKey: ['public-communities'],
    queryFn: () => listCommunities(),
    enabled: isSupabaseConfigured,
  });

  const formattedClock = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const formattedDate = now.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
  });

  const activePrompt = PREVIEW_PROMPTS[activePromptIdx];

  return (
    <div className="min-h-screen bg-[#070A12] text-on-surface font-body relative overflow-x-hidden">
      {/* Atmos Deep Cobalt Horizon Glows */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-48 left-1/2 -translate-x-1/2 w-[960px] h-[520px] rounded-full bg-[#3156C4]/25 blur-[140px]" />
        <div className="absolute top-[28%] -left-32 w-[480px] h-[480px] rounded-full bg-[#398BFF]/12 blur-[140px]" />
        <div className="absolute top-[55%] -right-32 w-[520px] h-[520px] rounded-full bg-[#65C9FF]/10 blur-[150px]" />
      </div>

      {!isConfigured && (
        <div className="relative z-40 bg-primary-container/90 border-b border-primary/50 px-gutter-md py-2 text-center font-body text-body-sm text-on-primary-container">
          Supabase env vars not set yet — add <code className="font-mono text-secondary">VITE_SUPABASE_URL</code> &amp;{' '}
          <code className="font-mono text-secondary">VITE_SUPABASE_ANON_KEY</code> to{' '}
          <code className="font-mono text-secondary">.env</code> to enable live data.
        </div>
      )}

      {/* Atmos Top Status + Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070A12]/80 backdrop-blur-xl">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#0F1A38] border border-[#7DA0FF]/40 text-[#7DA0FF]">
                <Network className="w-4 h-4" />
              </span>
              <span className="font-display font-semibold text-title-md text-white tracking-tight">
                oneUPONzero
              </span>
            </Link>

            <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 font-mono text-[11px] text-[#9AAAC2]">
              <span className="w-2 h-2 rounded-full bg-[#2FC941] animate-pulse" />
              <span>System active</span>
              <span className="text-white/30">•</span>
              <span className="tabular-nums">
                {formattedDate} • {formattedClock}
              </span>
            </div>
          </div>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
            <a
              href="#how-it-works"
              className="font-label text-label-md text-[#9AAAC2] hover:text-white transition-colors"
            >
              How it works
            </a>
            <Link
              to="/communities"
              className="font-label text-label-md text-[#9AAAC2] hover:text-white transition-colors"
            >
              Communities
            </Link>
            <Link
              to="/about"
              className="font-label text-label-md text-[#9AAAC2] hover:text-white transition-colors"
            >
              About
            </Link>
            <a
              href="#faq"
              className="font-label text-label-md text-[#9AAAC2] hover:text-white transition-colors"
            >
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {user ? (
              <Link to="/discover">
                <Button size="sm">Open Discover</Button>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-full font-label text-label-md text-[#9AAAC2] hover:text-white transition-colors"
                >
                  Log in
                </Link>
                <Link to="/signup">
                  <Button size="sm" className="shadow-[0_0_24px_rgba(125,160,255,0.35)]">
                    Find your people
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* Hero Section (Atmos Typography + Interactive Desktop Window) */}
        <section className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg pt-14 pb-20 flex flex-col gap-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 flex flex-col gap-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0F1A38]/80 border border-[#7DA0FF]/35 w-fit font-mono text-[12px] text-[#7DA0FF]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Unified space for curious minds • Odisha &amp; beyond</span>
              </div>
              <h1 className="font-display text-[40px] leading-[46px] sm:text-[56px] sm:leading-[62px] lg:text-[64px] lg:leading-[70px] tracking-[-0.03em] font-semibold text-white text-balance">
                Find your kind of{' '}
                <span className="bg-gradient-to-r from-[#7DA0FF] via-[#65C9FF] to-white bg-clip-text text-transparent">
                  curious.
                </span>
              </h1>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-5">
              <p className="font-body text-body-lg text-[#9AAAC2] text-pretty">
                oneUPONzero connects introverted college students and young builders through shared
                interests, calm communities, and threaded text discussions—built for people you
                can talk to for hours.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link to={user ? '/discover' : '/signup'}>
                  <Button size="lg" className="shadow-[0_0_28px_rgba(57,139,255,0.38)]">
                    <Compass className="w-4 h-4" />
                    <span>{user ? 'Open Discover' : 'Join oneUPONzero free'}</span>
                  </Button>
                </Link>
                <Link to="/communities">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="bg-white/[0.04] border-white/15 hover:border-[#7DA0FF]/60"
                  >
                    <span>Explore communities</span>
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Atmos-style Interactive macOS Window Preview */}
          <Reveal>
            <div className="rounded-2xl bg-[#0D111C]/90 backdrop-blur-2xl border border-white/12 shadow-[0_32px_90px_rgba(0,0,0,0.65),0_0_60px_rgba(49,86,196,0.22)] overflow-hidden">
              {/* Window Chrome */}
              <div className="h-11 px-4 border-b border-white/10 bg-white/[0.02] flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#FF5F54]" />
                  <span className="w-3 h-3 rounded-full bg-[#FFBE32]" />
                  <span className="w-3 h-3 rounded-full bg-[#2FC941]" />
                  <span className="ml-3 font-mono text-[11px] text-[#9AAAC2] hidden sm:inline">
                    oneUPONzero • Workspace v1.0
                  </span>
                </div>
                <span className="font-mono text-[11px] text-[#7DA0FF] hidden md:inline">
                  {formattedDate} • {formattedClock}
                </span>
              </div>

              {/* Window Body */}
              <div className="grid grid-cols-1 md:grid-cols-[210px_minmax(0,1fr)] min-h-[380px]">
                {/* Window Sidebar */}
                <div className="border-b md:border-b-0 md:border-r border-white/10 p-3 flex md:flex-col gap-1 overflow-x-auto">
                  {(
                    [
                      { id: 'overview', label: 'Overview', icon: Layers },
                      { id: 'communities', label: 'Communities', icon: Users },
                      { id: 'matching', label: 'People Match', icon: Sparkles },
                      { id: 'discussions', label: 'Discussions', icon: MessageSquareText },
                    ] as const
                  ).map((item) => {
                    const IconComp = item.icon;
                    const active = previewTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPreviewTab(item.id)}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-lg font-label text-label-md whitespace-nowrap transition-colors ${
                          active
                            ? 'bg-[#3156C4]/35 text-white border border-[#7DA0FF]/40'
                            : 'text-[#9AAAC2] hover:text-white hover:bg-white/[0.04]'
                        }`}
                      >
                        <IconComp className="w-4 h-4 text-[#7DA0FF]" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Window Content Area */}
                <div className="p-5 sm:p-7 flex flex-col justify-between gap-6">
                  <AnimatePresence mode="wait">
                    {previewTab === 'overview' && (
                      <motion.div
                        key="overview"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                        className="flex flex-col gap-6"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="font-mono text-[11px] uppercase tracking-wider text-[#7DA0FF]">
                              System Overview
                            </p>
                            <h2 className="font-headline text-headline-sm text-white mt-0.5">
                              Interest-driven discovery in real time
                            </h2>
                          </div>
                          <Badge variant="success">Live Supabase Sync</Badge>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4">
                            <p className="font-mono text-[11px] text-[#9AAAC2]">COMMUNITIES</p>
                            <p className="font-display text-headline-md text-white mt-1 tabular-nums">
                              {communities.length || 8}
                            </p>
                          </div>
                          <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4">
                            <p className="font-mono text-[11px] text-[#9AAAC2]">INTERESTS</p>
                            <p className="font-display text-headline-md text-white mt-1 tabular-nums">
                              15+
                            </p>
                          </div>
                          <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4">
                            <p className="font-mono text-[11px] text-[#9AAAC2]">LANGUAGES</p>
                            <p className="font-display text-headline-md text-[#65C9FF] mt-1">
                              EN · HI · OR
                            </p>
                          </div>
                          <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4">
                            <p className="font-mono text-[11px] text-[#9AAAC2]">ADS / SWIPING</p>
                            <p className="font-display text-headline-md text-[#2FC941] mt-1">
                              0%
                            </p>
                          </div>
                        </div>

                        <div className="rounded-xl bg-gradient-to-r from-[#0F1A38]/80 to-white/[0.03] border border-[#7DA0FF]/25 p-4 flex flex-wrap items-center justify-between gap-4">
                          <div>
                            <p className="font-label text-label-md text-white">
                              Built for depth, not clicks
                            </p>
                            <p className="font-body text-body-sm text-[#9AAAC2]">
                              Chronological threads, nested replies (depth 3), and weighted peer
                              matching.
                            </p>
                          </div>
                          <Link to="/signup">
                            <Button size="sm">Create free profile</Button>
                          </Link>
                        </div>
                      </motion.div>
                    )}

                    {previewTab === 'communities' && (
                      <motion.div
                        key="communities"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                      >
                        {(communities.length > 0
                          ? communities.slice(0, 4)
                          : [
                              {
                                id: '1',
                                name: 'Space & The Unknown',
                                category: 'Space',
                                languages: 'English',
                                member_count: 0,
                              },
                              {
                                id: '2',
                                name: 'AI Explorers',
                                category: 'Artificial Intelligence',
                                languages: 'English & Odia',
                                member_count: 0,
                              },
                              {
                                id: '3',
                                name: 'Psychology Lab',
                                category: 'Psychology',
                                languages: 'English & Odia',
                                member_count: 0,
                              },
                              {
                                id: '4',
                                name: 'Philosophy Corner',
                                category: 'Philosophy',
                                languages: 'Odia, Hindi & English',
                                member_count: 0,
                              },
                            ]
                        ).map((c) => (
                          <div
                            key={c.id}
                            className="rounded-xl bg-white/[0.04] border border-white/10 p-4 flex flex-col justify-between gap-2"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-title text-title-md text-white">{c.name}</p>
                              <Badge>{c.category}</Badge>
                            </div>
                            <p className="font-mono text-[11px] text-[#9AAAC2]">
                              {c.languages} • {c.member_count} members
                            </p>
                          </div>
                        ))}
                      </motion.div>
                    )}

                    {previewTab === 'matching' && (
                      <motion.div
                        key="matching"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                        className="flex flex-col gap-4"
                      >
                        <p className="font-mono text-[11px] text-[#7DA0FF]">
                          TRANSPARENT COMPATIBILITY SCORING
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {[
                            { pct: '60%', label: 'Shared interests' },
                            { pct: '25%', label: 'Conversation topics' },
                            { pct: '10%', label: 'Language match' },
                            { pct: '5%', label: 'Location relevance' },
                          ].map((w) => (
                            <div
                              key={w.label}
                              className="rounded-xl bg-white/[0.04] border border-white/10 p-4"
                            >
                              <p className="font-display text-headline-md text-[#7DA0FF]">
                                {w.pct}
                              </p>
                              <p className="font-body text-body-sm text-[#9AAAC2] mt-1">
                                {w.label}
                              </p>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {previewTab === 'discussions' && (
                      <motion.div
                        key="discussions"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                        className="rounded-xl bg-white/[0.04] border border-white/10 p-5 flex flex-col gap-3"
                      >
                        <span className="font-mono text-[11px] text-[#65C9FF]">
                          AI EXPLORERS • # ODIA-NLP
                        </span>
                        <h3 className="font-title text-title-lg text-white">
                          Can small, community-curated datasets outperform web-scale scraping for
                          Odia NLP?
                        </h3>
                        <p className="font-body text-body-md text-[#9AAAC2]">
                          Threaded replies update in real time via Supabase Realtime—never buried by
                          viral ranking algorithms.
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* How It Works (Atmos 3-Column Feature Strip) */}
        <section id="how-it-works" className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-20 border-t border-white/10">
          <Reveal className="max-w-2xl mb-12">
            <p className="font-mono text-[12px] uppercase tracking-wider text-[#7DA0FF] mb-2">
              How it works
            </p>
            <h2 className="font-display text-headline-lg text-white">
              From quiet curiosity to conversations that last hours.
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Share what excites you',
                body: 'Pick your curiosities across 15+ categories and answer: “What can you talk about for hours?”',
              },
              {
                step: '02',
                title: 'Discover aligned peers',
                body: 'Transparent weighted matching surfaces people who share your topics and languages—never swiping.',
              },
              {
                step: '03',
                title: 'Join calm discussions',
                body: 'Enter focused community channels and exchange nested replies with live Realtime updates.',
              },
            ].map((card, i) => (
              <Reveal key={card.step} delay={i * 0.08}>
                <div className="h-full rounded-2xl bg-white/[0.03] border border-white/10 p-6 flex flex-col gap-4 hover:border-[#7DA0FF]/50 transition-colors">
                  <span className="font-mono text-[12px] text-[#7DA0FF]">{card.step}</span>
                  <h3 className="font-headline text-title-lg text-white">{card.title}</h3>
                  <p className="font-body text-body-md text-[#9AAAC2]">{card.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Interactive Discovery & Prompt Showcase (Atmos Assistant Window) */}
        <section className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-20 border-t border-white/10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <Reveal className="lg:col-span-5 flex flex-col gap-5">
              <p className="font-mono text-[12px] uppercase tracking-wider text-[#65C9FF]">
                Interactive Discovery
              </p>
              <h2 className="font-display text-headline-lg text-white">
                Find people you actually want to talk to.
              </h2>
              <p className="font-body text-body-md text-[#9AAAC2]">
                Select a curiosity query to preview how oneUPONzero connects students and young
                professionals across Odisha and India.
              </p>

              <div className="flex flex-col gap-2.5 pt-2">
                {PREVIEW_PROMPTS.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActivePromptIdx(idx)}
                    className={`text-left px-4 py-3 rounded-xl border font-label text-label-md transition-all ${
                      activePromptIdx === idx
                        ? 'bg-[#0F1A38] border-[#7DA0FF]/60 text-white shadow-[0_0_24px_rgba(49,86,196,0.25)]'
                        : 'bg-white/[0.03] border-white/10 text-[#9AAAC2] hover:text-white hover:border-white/25'
                    }`}
                  >
                    {item.question}
                  </button>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-7">
              <div className="rounded-2xl bg-[#0D111C]/90 border border-white/12 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.55)] flex flex-col gap-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="font-mono text-[11px] text-[#7DA0FF]">
                    oneUPONzero • INTELLIGENCE
                  </span>
                  <span className="font-mono text-[11px] text-[#2FC941]">● Connected</span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePrompt.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.22 }}
                    className="flex flex-col gap-4"
                  >
                    <p className="font-title text-title-md text-white">{activePrompt.question}</p>
                    <p className="font-body text-body-md text-[#9AAAC2] leading-relaxed">
                      {activePrompt.answer}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {activePrompt.highlights.map((h) => (
                        <div
                          key={h.label}
                          className="rounded-xl bg-white/[0.04] border border-white/10 p-4"
                        >
                          <p className="font-label text-label-md text-white">{h.label}</p>
                          <p className="font-body text-body-sm text-[#7DA0FF] mt-1">{h.meta}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Live Communities Grid + Atmos Member Spotlight */}
        <section className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-20 border-t border-white/10">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-mono text-[12px] uppercase tracking-wider text-[#7DA0FF] mb-2">
                Community-first spaces
              </p>
              <h2 className="font-display text-headline-lg text-white">
                Explore active communities
              </h2>
            </div>
            <Link
              to="/communities"
              className="inline-flex items-center gap-1.5 font-label text-label-lg text-[#7DA0FF] hover:underline"
            >
              <span>Browse all communities</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {(communities.length > 0
              ? communities.slice(0, 4)
              : [
                  {
                    id: 'space',
                    name: 'Space & The Unknown',
                    category: 'Space',
                    description:
                      'Orbital mechanics, JWST spectroscopy, and Samanta Chandrasekhar’s astronomy.',
                    languages: 'English',
                    member_count: 0,
                  },
                  {
                    id: 'psych',
                    name: 'Psychology Lab',
                    category: 'Psychology',
                    description:
                      'Deep dives into memory, cognitive bias, and attention hygiene.',
                    languages: 'English & Odia',
                    member_count: 0,
                  },
                  {
                    id: 'tech',
                    name: 'Tech After Hours',
                    category: 'Technology',
                    description:
                      'Systems architecture, local-first software, and engineering craft.',
                    languages: 'English & Hindi',
                    member_count: 0,
                  },
                  {
                    id: 'phil',
                    name: 'Philosophy Corner',
                    category: 'Philosophy',
                    description:
                      'Slow reading circles on Upanishads, Buddhist logic, and Stoic ethics.',
                    languages: 'Odia, Hindi & EN',
                    member_count: 0,
                  },
                ]
            ).map((c, idx) => (
              <Reveal key={c.id} delay={idx * 0.06}>
                <Link
                  to={communities.length > 0 ? `/communities/${c.id}` : '/communities'}
                  className="h-full rounded-2xl bg-white/[0.03] border border-white/10 p-5 flex flex-col justify-between gap-4 hover:border-[#7DA0FF]/50 transition-colors"
                >
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-title text-title-md text-white">{c.name}</h3>
                      <Badge>{c.category}</Badge>
                    </div>
                    <p className="font-body text-body-sm text-[#9AAAC2] line-clamp-3">
                      {c.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between font-mono text-[11px] text-[#7DA0FF]">
                    <span>{c.languages}</span>
                    <span>{c.member_count} members</span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>

          {/* Regional Signals & Safety Pillars */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {REGIONAL_SIGNALS.map((sig) => (
              <div
                key={sig.region}
                className="rounded-xl bg-[#0F1A38]/40 border border-white/10 px-4 py-3.5 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-label text-label-md text-white">{sig.region}</p>
                  <p className="font-body text-body-sm text-[#9AAAC2]">{sig.metric}</p>
                </div>
                <span className="font-mono text-[11px] text-[#2FC941] shrink-0">{sig.status}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Trust & Security Strip */}
        <section className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 flex items-start gap-4">
              <Lock className="w-5 h-5 text-[#7DA0FF] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-title text-title-md text-white">Private by architecture</h3>
                <p className="font-body text-body-sm text-[#9AAAC2] mt-1">
                  Private email addresses are never exposed on public profiles. Supabase RLS protects
                  every row.
                </p>
              </div>
            </div>
            <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 flex items-start gap-4">
              <ShieldCheck className="w-5 h-5 text-[#65C9FF] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-title text-title-md text-white">Built-in safety controls</h3>
                <p className="font-body text-body-sm text-[#9AAAC2] mt-1">
                  Block users, hide blocked content automatically, and report inappropriate threads
                  to moderators.
                </p>
              </div>
            </div>
            <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 flex items-start gap-4">
              <Globe2 className="w-5 h-5 text-[#2FC941] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-title text-title-md text-white">Starting in Odisha</h3>
                <p className="font-body text-body-sm text-[#9AAAC2] mt-1">
                  Designed for students and young professionals in English, Hindi, and Odia.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Accordion (Atmos FAQ Section) */}
        <section id="faq" className="max-w-3xl mx-auto px-gutter-md lg:px-gutter-lg py-20 border-t border-white/10">
          <Reveal className="text-center mb-10">
            <p className="font-mono text-[12px] uppercase tracking-wider text-[#7DA0FF] mb-2">FAQ</p>
            <h2 className="font-display text-headline-lg text-white">
              Answers to common questions
            </h2>
          </Reveal>

          <div className="flex flex-col gap-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-xl bg-white/[0.03] border border-white/10 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                  >
                    <span className="font-title text-title-md text-white">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#9AAAC2] transition-transform duration-200 shrink-0 ${
                        isOpen ? 'rotate-180 text-[#7DA0FF]' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <p className="px-5 pb-4 font-body text-body-md text-[#9AAAC2]">{item.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>

        {/* Final CTA Banner */}
        <section className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg pb-24">
          <Reveal>
            <div className="rounded-2xl bg-gradient-to-br from-[#0F1A38] via-[#0D111C] to-[#090D16] border border-[#7DA0FF]/35 p-8 md:p-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-[0_0_50px_rgba(49,86,196,0.22)]">
              <div className="max-w-xl">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#65C9FF] mb-2">
                  Get started
                </p>
                <h2 className="font-display text-headline-lg text-white">
                  Start exploring your kind of curious today.
                </h2>
                <p className="font-body text-body-md text-[#9AAAC2] mt-2">
                  Free forever. Connect with thoughtful people across Bhubaneswar, Cuttack,
                  Rourkela, and beyond.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link to="/signup">
                  <Button size="lg">Create free account</Button>
                </Link>
                <Link to="/login">
                  <Button variant="secondary" size="lg">
                    Log in
                  </Button>
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      {/* Atmos Multi-Column Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#05070D]">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#0F1A38] border border-[#7DA0FF]/40 text-[#7DA0FF]">
                <Network className="w-4 h-4" />
              </span>
              <span className="font-display font-semibold text-title-md text-white">
                oneUPONzero
              </span>
            </div>
            <p className="font-body text-body-sm text-[#9AAAC2]">
              Find your kind of curious. Built for meaningful text conversations.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#7DA0FF]">
              Explore
            </p>
            <Link to="/" className="font-body text-body-sm text-[#9AAAC2] hover:text-white">
              Home
            </Link>
            <Link
              to="/communities"
              className="font-body text-body-sm text-[#9AAAC2] hover:text-white"
            >
              Communities
            </Link>
            <Link
              to="/how-it-works"
              className="font-body text-body-sm text-[#9AAAC2] hover:text-white"
            >
              How it works
            </Link>
            <Link to="/about" className="font-body text-body-sm text-[#9AAAC2] hover:text-white">
              About
            </Link>
          </div>

          <div className="flex flex-col gap-2.5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#7DA0FF]">
              Account
            </p>
            <Link to="/signup" className="font-body text-body-sm text-[#9AAAC2] hover:text-white">
              Create account
            </Link>
            <Link to="/login" className="font-body text-body-sm text-[#9AAAC2] hover:text-white">
              Log in
            </Link>
            <Link to="/discover" className="font-body text-body-sm text-[#9AAAC2] hover:text-white">
              Discover
            </Link>
          </div>

          <div className="flex flex-col gap-2.5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#7DA0FF]">
              Support &amp; Legal
            </p>
            <Link to="/help" className="font-body text-body-sm text-[#9AAAC2] hover:text-white">
              Help &amp; FAQ
            </Link>
            <Link to="/privacy" className="font-body text-body-sm text-[#9AAAC2] hover:text-white">
              Privacy &amp; Terms
            </Link>
          </div>
        </div>
        <div className="border-t border-white/10 py-5 px-gutter-md lg:px-gutter-lg max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono text-[11px] text-[#9AAAC2]">
            © 2026 oneUPONzero. All rights reserved.
          </p>
          <p className="font-mono text-[11px] text-[#9AAAC2]">
            Atmos-inspired interface • Supabase + React
          </p>
        </div>
      </footer>
    </div>
  );
}
