import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Check,
  Flag,
  Lightbulb,
  MessageSquare,
  Pencil,
  Share2,
  Trash2,
} from 'lucide-react';
import { Discussion, ReportCategory } from '../../types/database';
import { useAuth } from '../../contexts/AuthContext';
import { formatRelativeTime } from '../../lib/utils';
import {
  deleteDiscussion,
  toggleDiscussionReaction,
  updateDiscussion,
} from '../../services/discussion.service';
import { submitReport } from '../../services/moderation.service';
import { Badge, Button, Card, Modal, UserAvatar } from '../ui/primitives';
import { LinkedText } from '../ui/LinkedText';

export function DiscussionCard({
  discussion,
  expanded = false,
  onDeleted,
}: {
  discussion: Discussion;
  expanded?: boolean;
  onDeleted?: () => void;
}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [copied, setCopied] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState(discussion.title);
  const [editContent, setEditContent] = useState(discussion.content);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportCat, setReportCat] = useState<ReportCategory>('spam');
  const [reportReason, setReportReason] = useState('');
  const [reportSent, setReportSent] = useState(false);

  const isAuthor = user?.id === discussion.author_id;

  const reactMutation = useMutation({
    mutationFn: () =>
      toggleDiscussionReaction(discussion.id, user!.id, Boolean(discussion.has_reacted)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discussions'] });
      queryClient.invalidateQueries({ queryKey: ['discussion', discussion.id] });
    },
  });

  const editMutation = useMutation({
    mutationFn: () => updateDiscussion(discussion.id, { title: editTitle, content: editContent }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discussions'] });
      queryClient.invalidateQueries({ queryKey: ['discussion', discussion.id] });
      setEditOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteDiscussion(discussion.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discussions'] });
      onDeleted?.();
    },
  });

  const reportMutation = useMutation({
    mutationFn: () =>
      submitReport({
        reporter_id: user!.id,
        target_type: 'discussion',
        target_id: discussion.id,
        category: reportCat,
        reason: reportReason,
      }),
    onSuccess: () => {
      setReportSent(true);
      setReportReason('');
    },
  });

  const handleShare = async () => {
    const url = `${window.location.origin}/discussions/${discussion.id}`;
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Card className="p-5 lg:p-6 flex flex-col gap-4 hover:border-white/20 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link to={`/profile/${discussion.author?.username ?? ''}`}>
            <UserAvatar
              src={discussion.author?.avatar_url}
              name={discussion.author?.full_name ?? 'Member'}
              size="md"
            />
          </Link>
          <div className="min-w-0">
            <Link
              to={`/profile/${discussion.author?.username ?? ''}`}
              className="font-label text-label-lg text-white hover:text-[#7DA0FF] truncate block"
            >
              {discussion.author?.full_name ?? 'Curious Mind'}
            </Link>
            <p className="font-mono text-[11px] text-[#9AAAC2] truncate">
              <Link to={`/communities/${discussion.community_id}`} className="text-[#7DA0FF] hover:underline">
                {discussion.community?.name ?? 'Community'}
              </Link>{' '}
              • {discussion.channel} • {formatRelativeTime(discussion.created_at)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isAuthor && (
            <>
              <Button
                variant="secondary"
                size="icon"
                aria-label="Edit discussion"
                onClick={() => {
                  setEditTitle(discussion.title);
                  setEditContent(discussion.content);
                  setEditOpen(true);
                }}
              >
                <Pencil className="w-4 h-4" />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                aria-label="Delete discussion"
                onClick={() => deleteMutation.mutate()}
                disabled={deleteMutation.isPending}
              >
                <Trash2 className="w-4 h-4 text-[#FF5F54]" />
              </Button>
            </>
          )}
          {user && !isAuthor && (
            <Button
              variant="secondary"
              size="icon"
              aria-label="Report discussion"
              onClick={() => {
                setReportSent(false);
                setReportOpen(true);
              }}
            >
              <Flag className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {expanded ? (
          <h1 className="font-headline text-headline-sm text-white">{discussion.title}</h1>
        ) : (
          <Link to={`/discussions/${discussion.id}`} className="group">
            <h3 className="font-title text-title-lg text-white group-hover:text-[#7DA0FF] transition-colors">
              {discussion.title}
            </h3>
          </Link>
        )}

        <p
          className={`font-body text-body-md text-[#9AAAC2] whitespace-pre-wrap break-words text-pretty ${
            expanded ? 'max-w-prose' : 'line-clamp-3'
          }`}
        >
          <LinkedText text={discussion.content} />
        </p>

        {discussion.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {discussion.tags.map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
          </div>
        )}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={!user || reactMutation.isPending}
            onClick={() => reactMutation.mutate()}
            aria-pressed={discussion.has_reacted}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-[12px] transition-colors duration-state-change ${
              discussion.has_reacted
                ? 'bg-[#121D3B] text-[#9AABFF] border border-[#7DA0FF]/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                : 'bg-white/[0.04] text-[#9AAAC2] border border-white/10 hover:text-white hover:border-white/25'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span className="tabular-nums">{discussion.reaction_count}</span>
          </button>

          <Link
            to={`/discussions/${discussion.id}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-[#9AAAC2] hover:text-white font-mono text-[12px]"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="tabular-nums">{discussion.comment_count} replies</span>
          </Link>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-[#9AAAC2] hover:text-white font-mono text-[12px]"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#2FC941]" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Share'}</span>
          </button>
        </div>

        {!expanded && (
          <Link
            to={`/discussions/${discussion.id}`}
            className="font-mono text-[12px] text-[#7DA0FF] hover:underline"
          >
            Read thread →
          </Link>
        )}
      </footer>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit discussion">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            editMutation.mutate();
          }}
          className="flex flex-col gap-4"
        >
          <input
            type="text"
            required
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="w-full rounded-xl bg-[#0B0F1A] border border-white/10 px-4 py-2.5 text-body-md text-white"
          />
          <textarea
            rows={4}
            required
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full rounded-xl bg-[#0B0F1A] border border-white/10 p-3 text-body-md text-white"
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" size="sm" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={editMutation.isPending}>
              Save changes
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Report discussion"
        subtitle="Select a category for moderator review."
      >
        {reportSent ? (
          <div className="flex flex-col gap-4">
            <p className="text-body-md text-[#2FC941]">
              Report submitted. Moderators will review this thread shortly.
            </p>
            <div className="flex justify-end">
              <Button size="sm" variant="secondary" onClick={() => setReportOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              reportMutation.mutate();
            }}
            className="flex flex-col gap-4"
          >
            <select
              value={reportCat}
              onChange={(e) => setReportCat(e.target.value as ReportCategory)}
              className="w-full rounded-xl bg-[#0B0F1A] border border-white/10 px-3 py-2.5 text-body-md text-white"
            >
              <option value="spam">Spam</option>
              <option value="harassment">Harassment</option>
              <option value="hate_speech">Hate speech</option>
              <option value="misinformation">Misinformation</option>
              <option value="inappropriate_content">Inappropriate content</option>
              <option value="threats">Threats</option>
              <option value="other">Other</option>
            </select>
            <textarea
              rows={3}
              required
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Briefly describe the issue..."
              className="w-full rounded-xl bg-[#0B0F1A] border border-white/10 p-3 text-body-md text-white"
            />
            <div className="flex justify-end gap-3">
              <Button variant="secondary" size="sm" onClick={() => setReportOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="danger" size="sm" disabled={reportMutation.isPending}>
                Submit report
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </Card>
  );
}
