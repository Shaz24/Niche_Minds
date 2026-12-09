import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CornerDownRight, Flag, Lightbulb } from 'lucide-react';
import { DiscussionComment, ReportCategory } from '../../types/database';
import { useAuth } from '../../contexts/AuthContext';
import { formatRelativeTime } from '../../lib/utils';
import { createComment, toggleCommentReaction } from '../../services/discussion.service';
import { submitReport } from '../../services/moderation.service';
import { Button, Modal, UserAvatar } from '../ui/primitives';
import { LinkedText } from '../ui/LinkedText';

export function CommentTree({
  comments,
  discussionId,
}: {
  comments: DiscussionComment[];
  discussionId: string;
}) {
  return (
    <div className="flex flex-col gap-4">
      {comments.map((comment) => (
        <CommentNode key={comment.id} comment={comment} discussionId={discussionId} />
      ))}
    </div>
  );
}

function CommentNode({
  comment,
  discussionId,
}: {
  comment: DiscussionComment;
  discussionId: string;
}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportCategory, setReportCategory] = useState<ReportCategory>('spam');
  const [reportReason, setReportReason] = useState('');
  const [reportSent, setReportSent] = useState(false);

  const canNest = comment.depth < 3;

  const reactMutation = useMutation({
    mutationFn: () =>
      toggleCommentReaction(comment.id, user!.id, Boolean(comment.has_reacted)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', discussionId] });
    },
  });

  const replyMutation = useMutation({
    mutationFn: () =>
      createComment({
        discussion_id: discussionId,
        author_id: user!.id,
        parent_id: comment.id,
        depth: comment.depth + 1,
        content: replyContent,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', discussionId] });
      queryClient.invalidateQueries({ queryKey: ['discussion', discussionId] });
      setReplyContent('');
      setReplyOpen(false);
    },
  });

  const reportMutation = useMutation({
    mutationFn: () =>
      submitReport({
        reporter_id: user!.id,
        target_type: 'comment',
        target_id: comment.id,
        category: reportCategory,
        reason: reportReason,
      }),
    onSuccess: () => {
      setReportSent(true);
      setReportReason('');
    },
  });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <Link to={`/profile/${comment.author?.username ?? ''}`}>
          <UserAvatar
            src={comment.author?.avatar_url}
            name={comment.author?.full_name ?? 'Member'}
            size="sm"
          />
        </Link>
        <div
          className={`flex-1 rounded-xl p-4 flex flex-col gap-2 border ${
            comment.depth > 0
              ? 'bg-[#0B0F1A]/80 border-white/10 border-l-2 border-l-[#7DA0FF]/60'
              : 'bg-white/[0.03] border-white/10'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <Link
              to={`/profile/${comment.author?.username ?? ''}`}
              className="font-label text-label-md text-white hover:text-[#7DA0FF]"
            >
              {comment.author?.full_name ?? 'Curious Mind'}{' '}
              <span className="font-mono text-[11px] text-[#9AAAC2] font-normal">
                • {formatRelativeTime(comment.created_at)}
              </span>
            </Link>
            {user && user.id !== comment.author_id && (
              <button
                type="button"
                aria-label="Report comment"
                onClick={() => {
                  setReportSent(false);
                  setReportOpen(true);
                }}
                className="text-[#9AAAC2] hover:text-[#FF5F54]"
              >
                <Flag className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <p className="font-body text-body-md text-[#9AAAC2] whitespace-pre-wrap break-words">
            <LinkedText text={comment.content} />
          </p>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              disabled={!user || reactMutation.isPending}
              onClick={() => reactMutation.mutate()}
              className={`inline-flex items-center gap-1 font-mono text-[11px] ${
                comment.has_reacted
                  ? 'text-[#7DA0FF]'
                  : 'text-[#9AAAC2] hover:text-[#7DA0FF]'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span className="tabular-nums">{comment.reaction_count}</span>
            </button>

            {canNest && user && (
              <button
                type="button"
                onClick={() => setReplyOpen((v) => !v)}
                className="inline-flex items-center gap-1 font-mono text-[11px] text-[#9AAAC2] hover:text-white"
              >
                <CornerDownRight className="w-3.5 h-3.5" />
                <span>Reply</span>
              </button>
            )}
          </div>

          {replyOpen && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!replyContent.trim()) return;
                replyMutation.mutate();
              }}
              className="flex flex-col gap-2 pt-2"
            >
              <textarea
                rows={2}
                required
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Write a thoughtful reply..."
                className="w-full rounded-xl bg-[#0B0F1A] border border-white/10 p-2.5 text-body-sm text-white focus:border-[#7DA0FF] focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="secondary" onClick={() => setReplyOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={replyMutation.isPending}>
                  Post reply
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>

      {comment.replies && comment.replies.length > 0 && (
        <div className="pl-5 md:pl-8 flex flex-col gap-3">
          {comment.replies.map((child) => (
            <CommentNode key={child.id} comment={child} discussionId={discussionId} />
          ))}
        </div>
      )}

      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="Report comment">
        {reportSent ? (
          <div className="flex flex-col gap-3">
            <p className="text-body-md text-[#2FC941]">Comment reported for moderation review.</p>
            <Button size="sm" variant="secondary" onClick={() => setReportOpen(false)}>
              Close
            </Button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              reportMutation.mutate();
            }}
            className="flex flex-col gap-3"
          >
            <select
              value={reportCategory}
              onChange={(e) => setReportCategory(e.target.value as ReportCategory)}
              className="w-full rounded-xl bg-[#0B0F1A] border border-white/10 px-3 py-2 text-body-md text-white"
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
              placeholder="Reason..."
              className="w-full rounded-xl bg-[#0B0F1A] border border-white/10 p-3 text-body-md text-white"
            />
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="secondary" onClick={() => setReportOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" variant="danger" disabled={reportMutation.isPending}>
                Submit report
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
