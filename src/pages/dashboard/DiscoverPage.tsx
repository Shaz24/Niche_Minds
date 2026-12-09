import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MessageSquarePlus, Search } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { AppShell } from '../../components/layout/AppShell';
import { discussionSchema } from '../../lib/validators';
import { joinCommunity, leaveCommunity, listCommunities } from '../../services/community.service';
import { createDiscussion, listDiscussions } from '../../services/discussion.service';
import { DiscussionCard } from '../../components/discussions/DiscussionCard';
import { Badge, Button, Card, EmptyState, FilterChip, Modal } from '../../components/ui/primitives';

type NewDiscussionForm = z.infer<typeof discussionSchema>;

export function DiscoverPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [selectedInterest, setSelectedInterest] = useState<string>('All');
  const [searchInput, setSearchInput] = useState('');
  const [composerOpen, setComposerOpen] = useState(false);

  const { data: communities = [] } = useQuery({
    queryKey: ['communities', user?.id],
    queryFn: () => listCommunities(user?.id),
  });

  const { data: discussions = [], isLoading: discussionsLoading } = useQuery({
    queryKey: ['discussions', 'discover', user?.id],
    queryFn: () => listDiscussions({ sort: 'latest', userId: user?.id, limit: 25 }),
  });

  const joinMutation = useMutation({
    mutationFn: ({ id, isMember }: { id: string; isMember: boolean }) =>
      isMember ? leaveCommunity(id, user!.id) : joinCommunity(id, user!.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['communities', user?.id] }),
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<NewDiscussionForm>({
    resolver: zodResolver(discussionSchema),
    defaultValues: {
      community_id: communities[0]?.id ?? '',
      channel: '# general',
      title: '',
      content: '',
      tags: [],
    },
  });

  const selectedCommunityId = watch('community_id');
  const activeCommunityObj = communities.find((c) => c.id === selectedCommunityId) ?? communities[0];

  const onCreateDiscussion = async (values: NewDiscussionForm) => {
    const created = await createDiscussion({
      community_id: values.community_id,
      author_id: user!.id,
      channel: values.channel,
      title: values.title,
      content: values.content,
      tags: values.tags,
    });
    queryClient.invalidateQueries({ queryKey: ['discussions'] });
    reset();
    setComposerOpen(false);
    navigate(`/discussions/${created.id}`);
  };

  const userInterestNames = useMemo(
    () => profile?.interests?.map((i) => i.name) ?? [],
    [profile?.interests]
  );

  const recommendedCommunities = useMemo(() => {
    if (userInterestNames.length === 0) return communities.slice(0, 4);
    const interestSet = new Set(userInterestNames.map((n) => n.toLowerCase()));
    return [...communities]
      .sort((a, b) => {
        const aMatch = interestSet.has(a.category.toLowerCase()) ? 1 : 0;
        const bMatch = interestSet.has(b.category.toLowerCase()) ? 1 : 0;
        return bMatch - aMatch;
      })
      .slice(0, 4);
  }, [communities, userInterestNames]);

  const filteredDiscussions = useMemo(() => {
    if (selectedInterest === 'All') return discussions;
    const key = selectedInterest.toLowerCase();
    return discussions.filter(
      (d) =>
        d.community?.category.toLowerCase() === key ||
        d.tags.some((t) => t.toLowerCase() === key)
    );
  }, [discussions, selectedInterest]);

  return (
    <AppShell>
      <header className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#7DA0FF]">
              DISCOVER FEED
            </p>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-white">
              Welcome back, {profile?.full_name.split(' ')[0] ?? 'friend'}
            </h1>
            <p className="font-body text-body-md text-[#9AAAC2]">
              {userInterestNames.length > 0
                ? `Curated around ${userInterestNames.slice(0, 3).join(', ')}.`
                : 'Explore communities and start calm, thoughtful discussions.'}
            </p>
          </div>
          <Button onClick={() => setComposerOpen(true)}>
            <MessageSquarePlus className="w-4 h-4" />
            <span>Start discussion</span>
          </Button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (searchInput.trim()) {
              navigate(`/search?q=${encodeURIComponent(searchInput.trim())}`);
            }
          }}
        >
          <label className="relative flex items-center">
            <Search className="w-5 h-5 text-[#9AAAC2] absolute left-4 pointer-events-none" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search people, communities, discussions, or interests..."
              className="w-full rounded-full bg-[#0B0F1A] border border-white/10 pl-12 pr-4 py-3 text-body-md text-white placeholder:text-[#9AAAC2]/55 focus:border-[#7DA0FF] focus:outline-none"
            />
          </label>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <FilterChip
            label="All"
            selected={selectedInterest === 'All'}
            onClick={() => setSelectedInterest('All')}
          />
          {userInterestNames.map((name) => (
            <FilterChip
              key={name}
              label={name}
              selected={selectedInterest === name}
              onClick={() => setSelectedInterest(name)}
            />
          ))}
        </div>
      </header>

      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-title-lg text-white">Recommended communities</h2>
          <Link to="/communities" className="font-mono text-[12px] text-[#7DA0FF] hover:underline">
            See all →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {recommendedCommunities.slice(0, 2).map((c) => (
            <Card key={c.id} className="p-5 flex flex-col justify-between gap-4 hover:border-[#7DA0FF]/45 transition-colors">
              <div className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    to={`/communities/${c.id}`}
                    className="font-title text-title-md text-white hover:text-[#7DA0FF]"
                  >
                    {c.name}
                  </Link>
                  <Badge>{c.category}</Badge>
                </div>
                <p className="font-mono text-[11px] text-[#9AAAC2] tabular-nums">
                  {c.member_count} members • {c.languages}
                </p>
                <p className="font-body text-body-md text-[#9AAAC2] line-clamp-2">
                  {c.description}
                </p>
              </div>
              <footer className="flex items-center justify-between pt-3 border-t border-white/10">
                <Link
                  to={`/communities/${c.id}`}
                  className="font-mono text-[11px] text-[#7DA0FF] hover:underline"
                >
                  Open room
                </Link>
                <Button
                  size="sm"
                  variant={c.is_member ? 'success' : 'primary'}
                  disabled={joinMutation.isPending}
                  onClick={() => joinMutation.mutate({ id: c.id, isMember: Boolean(c.is_member) })}
                >
                  {c.is_member ? 'Joined' : 'Join'}
                </Button>
              </footer>
            </Card>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-title-lg text-white">Recent discussions</h2>
          <Link to="/discussions" className="font-mono text-[12px] text-[#7DA0FF] hover:underline">
            All discussions →
          </Link>
        </div>

        {discussionsLoading ? (
          <Card className="p-6 text-body-md text-[#9AAAC2]">Loading discussions...</Card>
        ) : filteredDiscussions.length === 0 ? (
          <EmptyState
            icon={<MessageSquarePlus className="w-5 h-5" />}
            title="No discussions in this topic yet"
            description="Start the first thoughtful conversation for your community."
            action={<Button onClick={() => setComposerOpen(true)}>Start discussion</Button>}
          />
        ) : (
          filteredDiscussions.map((d) => <DiscussionCard key={d.id} discussion={d} />)
        )}
      </section>

      <Modal
        open={composerOpen}
        onClose={() => setComposerOpen(false)}
        title="Start a discussion"
        subtitle="Share a question or topic for deep conversation."
      >
        <form onSubmit={handleSubmit(onCreateDiscussion)} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
              Community
            </span>
            <select
              {...register('community_id')}
              className="w-full rounded-xl bg-[#0B0F1A] border border-white/10 px-3 py-2.5 text-body-md text-white"
            >
              <option value="">Select community...</option>
              {communities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.community_id && (
              <span className="text-body-sm text-[#FF5F54]">{errors.community_id.message}</span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
              Channel
            </span>
            <select
              {...register('channel')}
              className="w-full rounded-xl bg-[#0B0F1A] border border-white/10 px-3 py-2.5 text-body-md text-white"
            >
              {(activeCommunityObj?.channels ?? ['# general']).map((ch) => (
                <option key={ch} value={ch}>
                  {ch}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
              Title
            </span>
            <input
              type="text"
              {...register('title')}
              placeholder="What would you like to explore?"
              className="w-full rounded-xl bg-[#0B0F1A] border border-white/10 px-4 py-2.5 text-body-md text-white"
            />
            {errors.title && (
              <span className="text-body-sm text-[#FF5F54]">{errors.title.message}</span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
              Thoughts
            </span>
            <textarea
              rows={4}
              {...register('content')}
              placeholder="Give context so others can reply thoughtfully..."
              className="w-full rounded-xl bg-[#0B0F1A] border border-white/10 p-3 text-body-md text-white"
            />
            {errors.content && (
              <span className="text-body-sm text-[#FF5F54]">{errors.content.message}</span>
            )}
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setComposerOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting}>
              {isSubmitting ? 'Publishing...' : 'Publish'}
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
