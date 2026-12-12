import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ExternalLink, Plus, Search, Sparkles } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';
import { createCustomInterest } from '../../services/profile.service';
import {
  OpenAlexTopicItem,
  searchOpenAlexTopics,
  trimTopicToMax50,
} from '../../services/openalex.service';
import { Interest } from '../../types/database';
import { Badge, Button, Modal } from '../ui/primitives';

export function OpenAlexTopicModal({
  open,
  onClose,
  userId,
  onAdded,
}: {
  open: boolean;
  onClose: () => void;
  userId: string;
  onAdded: (interest: Interest) => void;
}) {
  const queryClient = useQueryClient();
  const [topicInput, setTopicInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [addingId, setAddingId] = useState<string | null>(null);
  const debouncedQuery = useDebounce(topicInput, 300);

  const { data: openAlexResults = [], isFetching } = useQuery({
    queryKey: ['openalex-topics', debouncedQuery],
    queryFn: () => searchOpenAlexTopics(debouncedQuery, 8),
    enabled: open,
    staleTime: 60_000,
  });

  const addMutation = useMutation({
    mutationFn: ({
      name,
      category,
    }: {
      name: string;
      category?: string;
      sourceId?: string;
    }) => createCustomInterest(name, userId, category),
    onMutate: ({ sourceId }) => {
      setAddingId(sourceId ?? 'manual');
      setErrorMsg(null);
    },
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['interests'] });
      onAdded(created);
      setTopicInput('');
      onClose();
    },
    onError: (err) => {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to add topic');
    },
    onSettled: () => {
      setAddingId(null);
    },
  });

  const handleSelectOpenAlex = (topic: OpenAlexTopicItem) => {
    addMutation.mutate({
      name: trimTopicToMax50(topic.name),
      category: topic.field,
      sourceId: topic.id,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add or discover a topic"
      subtitle="Search 4,500+ OpenAlex topics with Wikipedia references, or add your own."
    >
      <div className="flex flex-col gap-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (topicInput.trim().length < 2) return;
            addMutation.mutate({ name: topicInput.trim() });
          }}
          className="flex flex-col gap-2"
        >
          <label className="relative flex items-center">
            <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              maxLength={50}
              placeholder="Search OpenAlex or enter custom topic..."
              className="editorial-input pl-10 pr-4 py-2.5 text-body-md"
            />
          </label>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] text-[var(--ink-muted)]">
              {topicInput.trim().length >= 2
                ? 'Pick an OpenAlex match below or add directly:'
                : 'Type any subject (e.g. Mythology, Quantum, Botany)'}
            </span>
            <Button
              type="submit"
              size="sm"
              disabled={topicInput.trim().length < 2 || addingId !== null}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{addingId === 'manual' ? 'Adding...' : 'Add custom'}</span>
            </Button>
          </div>
        </form>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl bg-[#FF5F54]/10 border border-[#FF5F54]/30 px-3 py-2 text-body-sm text-[#FF5F54]"
          >
            {errorMsg}
          </div>
        )}

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[var(--accent)]">
              <Sparkles className="w-3 h-3" />
              <span>OpenAlex Topic Index</span>
            </span>
            {isFetching && (
              <span className="font-mono text-[10px] text-[var(--ink-muted)]">Searching...</span>
            )}
          </div>

          <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
            {openAlexResults.map((topic) => (
              <div
                key={topic.id}
                className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] p-3 flex flex-col gap-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-label text-label-md text-[var(--ink-primary)]">
                      {topic.name}
                    </p>
                    <Badge variant="muted" className="mt-1">
                      {topic.field}
                    </Badge>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={addingId !== null}
                    onClick={() => handleSelectOpenAlex(topic)}
                    className="shrink-0"
                  >
                    {addingId === topic.id ? 'Adding...' : 'Add'}
                  </Button>
                </div>

                {topic.description && (
                  <p className="font-body text-[12px] text-[var(--ink-muted)] line-clamp-2">
                    {topic.description}
                  </p>
                )}

                {topic.wikipediaUrl && (
                  <a
                    href={topic.wikipediaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent)] hover:underline w-fit"
                  >
                    <span>Wikipedia reference</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
