import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageSquarePlus, Search, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { AppShell } from '../../components/layout/AppShell';
import { PublicLayout } from '../../components/layout/PublicLayout';
import {
  getCommunityById,
  joinCommunity,
  leaveCommunity,
  listCommunities,
  listCommunityMembers,
} from '../../services/community.service';
import { createDiscussion, listDiscussions } from '../../services/discussion.service';
import { DiscussionCard } from '../../components/discussions/DiscussionCard';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FilterChip,
  Modal,
  UserAvatar,
} from '../../components/ui/primitives';

const CATEGORY_GRADIENTS: Record<string, string> = {
  Space: 'from-indigo-600/35 via-sky-500/20 to-slate-900/40',
  Psychology: 'from-rose-500/30 via-purple-500/20 to-slate-900/30',
  Technology: 'from-blue-600/30 via-cyan-500/20 to-slate-900/35',
  History: 'from-amber-600/30 via-orange-500/20 to-slate-900/35',
  Philosophy: 'from-violet-600/30 via-indigo-500/20 to-slate-900/35',
  Fitness: 'from-emerald-600/30 via-teal-500/20 to-slate-900/35',
  'Artificial Intelligence': 'from-indigo-600/35 via-fuchsia-500/20 to-slate-900/35',
  Gaming: 'from-purple-600/35 via-pink-500/20 to-slate-900/35',
  Mythology: 'from-amber-500/35 via-violet-600/25 to-slate-900/35',
  Literature: 'from-teal-600/30 via-indigo-500/20 to-slate-900/35',
  Science: 'from-cyan-600/30 via-blue-600/20 to-slate-900/35',
  Movies: 'from-fuchsia-600/30 via-rose-500/20 to-slate-900/35',
  Economics: 'from-emerald-600/30 via-sky-500/20 to-slate-900/35',
};

function CommunityBanner({
  name,
  category,
  coverUrl,
  heightClass = 'h-24',
}: {
  name: string;
  category: string;
  coverUrl: string | null;
  heightClass?: string;
}) {
  if (coverUrl) {
    return (
      <img
        src={coverUrl}
        alt={`${name} cover`}
        className={`w-full ${heightClass} object-cover`}
      />
    );
  }
  const gradient = CATEGORY_GRADIENTS[category] ?? 'from-indigo-500/30 via-sky-500/15 to-slate-900/30';
  return (
    <div
      className={`w-full ${heightClass} bg-gradient-to-br ${gradient} border-b border-[var(--border-hairline)] px-5 flex items-end pb-3 relative overflow-hidden`}
    >
      <span className="font-mono text-[10px] uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-[var(--bg-card)]/85 backdrop-blur-sm border border-[var(--border-hairline)] text-[var(--ink-primary)]">
        {category}
      </span>
    </div>
  );
}

export function CommunitiesExplorePage() {
  const { user, isConfigured } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const { data: communities = [], isLoading } = useQuery({
    queryKey: ['communities', user?.id],
    queryFn: () => listCommunities(user?.id),
    enabled: isConfigured,
  });

  const joinMutation = useMutation({
    mutationFn: ({ id, isMember }: { id: string; isMember: boolean }) =>
      isMember ? leaveCommunity(id, user!.id) : joinCommunity(id, user!.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['communities', user?.id] }),
  });

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(communities.map((c) => c.category)))],
    [communities]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return communities.filter((c) => {
      const catMatch = selectedCategory === 'All' || c.category === selectedCategory;
      const qMatch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.languages.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [communities, search, selectedCategory]);

  const content = (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 pb-5 border-b border-[var(--border-hairline)]">
        <div>
          <h1 className="font-headline text-[24px] sm:text-[28px] font-semibold text-[var(--ink-primary)]">
            Explore communities
          </h1>
          <p className="text-[14px] text-[var(--ink-muted)] mt-0.5">
            Quiet, focused circles organized around shared curiosity.
          </p>
        </div>

        <label className="relative flex items-center">
          <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter communities by topic, language, or keyword..."
            className="editorial-input pl-10 pr-4 py-2.5 text-[14px]"
          />
        </label>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <FilterChip
              key={cat}
              label={cat}
              selected={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
            />
          ))}
        </div>
      </header>

      {isLoading ? (
        <Card className="p-6 text-[14px] text-[var(--ink-muted)]">Loading communities...</Card>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="w-5 h-5" />}
          title="No matching communities"
          description="Try clearing your search or switching category filters."
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSearch('');
                setSelectedCategory('All');
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((community) => (
            <Card
              key={community.id}
              className="h-full overflow-hidden flex flex-col justify-between hover:border-[var(--border-strong)] transition-colors"
            >
              <Link to={`/communities/${community.id}`} className="block">
                <CommunityBanner
                  name={community.name}
                  category={community.category}
                  coverUrl={community.cover_url}
                  heightClass="h-24"
                />
                <div className="p-5 flex flex-col gap-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-[16px] font-semibold text-[var(--ink-primary)] hover:text-[var(--accent)]">
                      {community.name}
                    </h2>
                    <Badge>{community.category}</Badge>
                  </div>
                  <p className="font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                    {community.member_count} members • {community.channels.length} channels
                  </p>
                  <p className="text-[13.5px] text-[var(--ink-muted)] line-clamp-2 pt-1">
                    {community.description}
                  </p>
                </div>
              </Link>
              <footer className="px-5 pb-4 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between">
                <span className="font-mono text-[11px] text-[var(--accent)]">
                  {community.languages}
                </span>
                <Button
                  size="sm"
                  variant={community.is_member ? 'success' : 'primary'}
                  disabled={joinMutation.isPending}
                  onClick={() => {
                    if (!user) {
                      navigate('/login');
                      return;
                    }
                    joinMutation.mutate({
                      id: community.id,
                      isMember: Boolean(community.is_member),
                    });
                  }}
                >
                  {community.is_member ? 'Joined' : 'Join'}
                </Button>
              </footer>
            </Card>
          ))}
        </section>
      )}
    </div>
  );

  if (!user) {
    return (
      <PublicLayout>
        <div className="max-w-5xl mx-auto px-4 lg:px-6 py-10">{content}</div>
      </PublicLayout>
    );
  }

  return <AppShell>{content}</AppShell>;
}

export function CommunityDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [activeChannel, setActiveChannel] = useState<string>('all');
  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [channel, setChannel] = useState('# general');

  const { data: community, isLoading } = useQuery({
    queryKey: ['community', id, user?.id],
    queryFn: () => getCommunityById(id!, user?.id),
    enabled: Boolean(id),
  });

  const { data: members = [] } = useQuery({
    queryKey: ['community-members', community?.id],
    queryFn: () => listCommunityMembers(community!.id),
    enabled: Boolean(community?.id),
  });

  const { data: discussions = [] } = useQuery({
    queryKey: ['discussions', 'community', community?.id, activeChannel, user?.id],
    queryFn: () =>
      listDiscussions({
        communityId: community!.id,
        channel: activeChannel,
        userId: user?.id,
      }),
    enabled: Boolean(community?.id),
  });

  const joinMutation = useMutation({
    mutationFn: () =>
      community?.is_member
        ? leaveCommunity(community.id, user!.id)
        : joinCommunity(community!.id, user!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community', id, user?.id] });
      queryClient.invalidateQueries({ queryKey: ['communities', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['community-members', community?.id] });
    },
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createDiscussion({
        community_id: community!.id,
        author_id: user!.id,
        channel,
        title,
        content,
        tags: [community!.category],
      }),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['discussions'] });
      setTitle('');
      setContent('');
      setComposerOpen(false);
      navigate(`/discussions/${created.id}`);
    },
  });

  const sidebarExtras = community ? (
    <>
      <Card className="p-4 flex flex-col gap-2.5">
        <h2 className="text-[13px] font-semibold text-[var(--ink-primary)]">
          Community guidelines
        </h2>
        {community.rules.length === 0 ? (
          <p className="text-[13px] text-[var(--ink-muted)]">
            Be curious, respectful, and cite sources when making factual claims.
          </p>
        ) : (
          <ul className="flex flex-col gap-2 text-[13px] text-[var(--ink-muted)]">
            {community.rules.map((r, i) => (
              <li key={r}>
                <span className="font-mono text-[var(--accent)] mr-1.5">0{i + 1}.</span>
                {r}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="p-4 flex flex-col gap-3">
        <h2 className="text-[13px] font-semibold text-[var(--ink-primary)]">
          Members ({community.member_count})
        </h2>
        <div className="flex flex-col gap-2">
          {members.slice(0, 6).map((m) => (
            <Link
              key={m.id}
              to={`/profile/${m.username}`}
              className="flex items-center gap-2.5 text-[13px] text-[var(--ink-secondary)] hover:text-[var(--accent)]"
            >
              <UserAvatar src={m.avatar_url} name={m.full_name} size="sm" />
              <span className="font-medium truncate">{m.full_name}</span>
            </Link>
          ))}
        </div>
      </Card>
    </>
  ) : null;

  return (
    <AppShell rightSidebarExtras={sidebarExtras}>
      {isLoading || !community ? (
        <Card className="p-6 text-[14px] text-[var(--ink-muted)]">
          {isLoading ? 'Loading community...' : 'Community not found.'}
        </Card>
      ) : (
        <>
          <Link to="/communities" className="text-[13px] font-medium text-[var(--accent)] hover:underline">
            ← Back to communities
          </Link>

          <Card className="overflow-hidden">
            <CommunityBanner
              name={community.name}
              category={community.category}
              coverUrl={community.cover_url}
              heightClass="h-36"
            />
            <div className="p-6 flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-xl flex flex-col gap-1.5">
                <div className="flex items-center gap-2.5">
                  <h1 className="font-headline text-[24px] font-semibold text-[var(--ink-primary)]">
                    {community.name}
                  </h1>
                  <Badge>{community.category}</Badge>
                </div>
                <p className="font-mono text-[11px] text-[var(--accent)] tabular-nums">
                  {community.member_count} members • {community.channels.length} channels •{' '}
                  {community.languages}
                </p>
                <p className="text-[14px] text-[var(--ink-muted)] mt-1">{community.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant={community.is_member ? 'success' : 'primary'}
                  disabled={joinMutation.isPending}
                  onClick={() => joinMutation.mutate()}
                >
                  {community.is_member ? 'Joined' : 'Join community'}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setChannel(community.channels[0] ?? '# general');
                    setComposerOpen(true);
                  }}
                >
                  <MessageSquarePlus className="w-4 h-4" />
                  <span>New post</span>
                </Button>
              </div>
            </div>
          </Card>

          <section className="flex flex-wrap items-center gap-2">
            <FilterChip
              label="All channels"
              selected={activeChannel === 'all'}
              onClick={() => setActiveChannel('all')}
            />
            {community.channels.map((ch) => (
              <FilterChip
                key={ch}
                label={ch}
                selected={activeChannel === ch}
                onClick={() => setActiveChannel(ch)}
              />
            ))}
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-[15px] font-semibold text-[var(--ink-primary)]">Discussions</h2>
            {discussions.length === 0 ? (
              <EmptyState
                icon={<MessageSquarePlus className="w-5 h-5" />}
                title="No discussions in this channel yet"
                description="Start the first conversation in this community."
                action={<Button onClick={() => setComposerOpen(true)}>Start discussion</Button>}
              />
            ) : (
              discussions.map((d) => <DiscussionCard key={d.id} discussion={d} />)
            )}
          </section>

          <Modal
            open={composerOpen}
            onClose={() => setComposerOpen(false)}
            title={`New discussion in ${community.name}`}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createMutation.mutate();
              }}
              className="flex flex-col gap-4"
            >
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="editorial-input px-3 py-2.5 text-[14px]"
              >
                {community.channels.map((ch) => (
                  <option key={ch} value={ch}>
                    {ch}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Discussion title"
                className="editorial-input px-3.5 py-2.5 text-[14px]"
              />
              <textarea
                rows={4}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your thoughts..."
                className="editorial-input p-3 text-[14px]"
              />
              <div className="flex justify-end gap-2.5">
                <Button variant="secondary" size="sm" onClick={() => setComposerOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={createMutation.isPending}>
                  Publish
                </Button>
              </div>
            </form>
          </Modal>
        </>
      )}
    </AppShell>
  );
}
