import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageSquarePlus, Search } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import { buildCommentTree } from '../../lib/utils';
import { AppShell } from '../../components/layout/AppShell';
import { listCommunities } from '../../services/community.service';
import {
  createComment,
  createDiscussion,
  getDiscussionById,
  listComments,
  listDiscussions,
} from '../../services/discussion.service';
import { DiscussionCard } from '../../components/discussions/DiscussionCard';
import { CommentTree } from '../../components/discussions/CommentTree';
import { Button, Card, EmptyState, Modal } from '../../components/ui/primitives';

export function DiscussionsFeedPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [sort, setSort] = useState<'latest' | 'popular'>('latest');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  const [composerOpen, setComposerOpen] = useState(false);
  const [communityId, setCommunityId] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const { data: communities = [] } = useQuery({
    queryKey: ['communities', user?.id],
    queryFn: () => listCommunities(user?.id),
  });

  const { data: discussions = [], isLoading } = useQuery({
    queryKey: ['discussions', sort, debouncedSearch, user?.id],
    queryFn: () =>
      listDiscussions({
        sort,
        search: debouncedSearch,
        userId: user?.id,
        limit: 30,
      }),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createDiscussion({
        community_id: communityId || communities[0]?.id,
        author_id: user!.id,
        channel: '# general',
        title,
        content,
        tags: [],
      }),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['discussions'] });
      setTitle('');
      setContent('');
      setComposerOpen(false);
      navigate(`/discussions/${created.id}`);
    },
  });

  return (
    <AppShell>
      <header className="flex flex-col gap-4 pb-4 border-b border-outline-variant/50">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-on-surface">
              Discussion rooms
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Chronological and community-driven conversations.
            </p>
          </div>
          <Button onClick={() => setComposerOpen(true)}>
            <MessageSquarePlus className="w-4 h-4" />
            <span>New discussion</span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="relative flex-1 min-w-[220px] flex items-center">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-4 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search discussions..."
              className="w-full rounded-full bg-surface-container-low border border-outline-variant pl-11 pr-4 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
            />
          </label>

          <div
            role="tablist"
            aria-label="Sort discussions"
            className="inline-flex items-center gap-1 p-1 rounded-full bg-surface-container-low border border-outline-variant"
          >
            <button
              type="button"
              role="tab"
              aria-selected={sort === 'latest'}
              onClick={() => setSort('latest')}
              className={`px-4 py-1.5 rounded-full font-label text-label-md ${
                sort === 'latest'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Latest
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sort === 'popular'}
              onClick={() => setSort('popular')}
              className={`px-4 py-1.5 rounded-full font-label text-label-md ${
                sort === 'popular'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Popular
            </button>
          </div>
        </div>
      </header>

      {isLoading ? (
        <Card className="p-6 text-body-md text-on-surface-variant">Loading discussions...</Card>
      ) : discussions.length === 0 ? (
        <EmptyState
          icon={<MessageSquarePlus className="w-5 h-5" />}
          title="No discussions found"
          description="Be the first to start a thoughtful thread."
          action={<Button onClick={() => setComposerOpen(true)}>Start discussion</Button>}
        />
      ) : (
        <div className="flex flex-col gap-gutter-md">
          {discussions.map((d) => (
            <DiscussionCard key={d.id} discussion={d} />
          ))}
        </div>
      )}

      <Modal open={composerOpen} onClose={() => setComposerOpen(false)} title="Start a discussion">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="flex flex-col gap-4"
        >
          <select
            value={communityId || communities[0]?.id || ''}
            onChange={(e) => setCommunityId(e.target.value)}
            className="w-full rounded bg-surface-container-low border border-outline-variant px-3 py-2.5 text-body-md text-on-surface"
          >
            {communities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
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
            placeholder="Share your perspective..."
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
    </AppShell>
  );
}

export function DiscussionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [replyContent, setReplyContent] = useState('');

  const { data: discussion, isLoading } = useQuery({
    queryKey: ['discussion', id, user?.id],
    queryFn: () => getDiscussionById(id!, user?.id),
    enabled: Boolean(id),
  });

  const { data: flatComments = [] } = useQuery({
    queryKey: ['comments', id, user?.id],
    queryFn: () => listComments(id!, user?.id),
    enabled: Boolean(id),
  });

  const commentTree = useMemo(() => buildCommentTree(flatComments), [flatComments]);

  const replyMutation = useMutation({
    mutationFn: () =>
      createComment({
        discussion_id: id!,
        author_id: user!.id,
        parent_id: null,
        depth: 0,
        content: replyContent,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', id] });
      queryClient.invalidateQueries({ queryKey: ['discussion', id] });
      setReplyContent('');
    },
  });

  return (
    <AppShell activeDiscussionId={id}>
      <Link to="/discussions" className="font-label text-label-md text-secondary hover:underline">
        ← Back to discussions
      </Link>

      {isLoading ? (
        <Card className="p-6 text-body-md text-on-surface-variant">Loading thread...</Card>
      ) : !discussion ? (
        <Card className="p-6 text-body-md text-on-surface-variant">
          Discussion not found or removed.
        </Card>
      ) : (
        <>
          <DiscussionCard
            discussion={discussion}
            expanded
            onDeleted={() => navigate('/discussions')}
          />

          <Card className="p-5 lg:p-6 flex flex-col gap-5">
            <h2 className="font-headline text-title-lg text-on-surface">
              Replies ({flatComments.length})
            </h2>

            {user && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!replyContent.trim()) return;
                  replyMutation.mutate();
                }}
                className="flex flex-col gap-3"
              >
                <textarea
                  rows={3}
                  required
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder="Add a thoughtful reply... (use @username to mention someone)"
                  className="w-full rounded bg-surface-container-low border border-outline-variant p-3 text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none"
                />
                <div className="flex justify-end">
                  <Button type="submit" size="sm" disabled={replyMutation.isPending}>
                    {replyMutation.isPending ? 'Posting...' : 'Post reply'}
                  </Button>
                </div>
              </form>
            )}

            {commentTree.length === 0 ? (
              <p className="font-body text-body-md text-on-surface-variant">
                No replies yet — share the first thoughtful response.
              </p>
            ) : (
              <CommentTree comments={commentTree} discussionId={discussion.id} />
            )}
          </Card>
        </>
      )}
    </AppShell>
  );
}
