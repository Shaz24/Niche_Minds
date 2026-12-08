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
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-on-surface">
            Explore communities
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Quiet, focused circles organized by shared curiosity.
          </p>
        </div>

        <label className="relative flex items-center">
          <Search className="w-5 h-5 text-on-surface-variant absolute left-4 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter communities by topic, language, or keyword..."
            className="w-full rounded-full bg-surface-container-low border border-outline-variant pl-12 pr-4 py-3 text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none"
          />
        </label>

        <div className="flex flex-wrap gap-2">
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
        <Card className="p-6 text-body-md text-on-surface-variant">Loading communities...</Card>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="w-5 h-5" />}
          title="No communities found"
          description="Try clearing your search or choosing another interest category."
        />
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
          {filtered.map((community) => (
            <Card
              key={community.id}
              className="h-full overflow-hidden flex flex-col justify-between hover:border-primary/60 transition-colors duration-state-change"
            >
              <Link to={`/communities/${community.id}`} className="block">
                {community.cover_url && (
                  <img
                    src={community.cover_url}
                    alt={`${community.name} cover`}
                    className="w-full h-32 object-cover"
                  />
                )}
                <div className="p-5 flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-title text-title-md text-on-surface hover:text-secondary">
                      {community.name}
                    </h2>
                    <Badge>{community.category}</Badge>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                    {community.member_count} members • {community.channels.length} channels
                  </p>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty">
                    {community.description}
                  </p>
                </div>
              </Link>
              <footer className="px-5 pb-5 pt-3 border-t border-outline-variant/50 flex items-center justify-between">
                <span className="font-label text-label-md text-secondary">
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
        <div className="max-w-5xl mx-auto px-gutter-md md:px-gutter-lg py-12">{content}</div>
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
      <Card className="p-5 flex flex-col gap-3">
        <h2 className="font-headline text-title-md text-on-surface">Community rules</h2>
        {community.rules.length === 0 ? (
          <p className="font-body text-body-sm text-on-surface-variant">
            Be curious, respectful, and cite sources when making factual claims.
          </p>
        ) : (
          <ul className="flex flex-col gap-2 font-body text-body-sm text-on-surface-variant">
            {community.rules.map((r, i) => (
              <li key={r}>
                {i + 1}. {r}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="p-5 flex flex-col gap-3">
        <h2 className="font-headline text-title-md text-on-surface">
          Members ({community.member_count})
        </h2>
        <div className="flex flex-col gap-2.5">
          {members.slice(0, 6).map((m) => (
            <Link
              key={m.id}
              to={`/profile/${m.username}`}
              className="flex items-center gap-2.5 hover:text-secondary"
            >
              <UserAvatar src={m.avatar_url} name={m.full_name} size="sm" />
              <span className="font-label text-label-md text-on-surface truncate">
                {m.full_name}
              </span>
            </Link>
          ))}
        </div>
      </Card>
    </>
  ) : null;

  return (
    <AppShell rightSidebarExtras={sidebarExtras}>
      {isLoading || !community ? (
        <Card className="p-6 text-body-md text-on-surface-variant">
          {isLoading ? 'Loading community...' : 'Community not found.'}
        </Card>
      ) : (
        <>
          <Link to="/communities" className="font-label text-label-md text-secondary hover:underline">
            ← Back to communities
          </Link>

          <Card className="rounded-xl overflow-hidden">
            {community.cover_url && (
              <img
                src={community.cover_url}
                alt={`${community.name} cover`}
                className="w-full h-44 object-cover"
              />
            )}
            <div className="p-6 flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-xl flex flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <h1 className="font-headline text-headline-md text-on-surface">
                    {community.name}
                  </h1>
                  <Badge>{community.category}</Badge>
                </div>
                <p className="font-body text-body-sm text-secondary tabular-nums">
                  {community.member_count} members • {community.channels.length} channels •{' '}
                  {community.languages}
                </p>
                <p className="font-body text-body-md text-on-surface-variant mt-1">
                  {community.description}
                </p>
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

          <section className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-title-lg text-on-surface">Discussions</h2>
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
                className="w-full rounded bg-surface-container-low border border-outline-variant px-3 py-2.5 text-body-md text-on-surface"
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
                className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface"
              />
              <textarea
                rows={4}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your thoughts..."
                className="w-full rounded bg-surface-container-low border border-outline-variant p-3 text-body-md text-on-surface"
              />
              <div className="flex justify-end gap-3">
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
