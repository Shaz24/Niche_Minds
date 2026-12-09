import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Plus, Search, Upload } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { PreferredLanguage } from '../../types/database';
import {
  createCustomInterest,
  listAllInterests,
  updateProfile,
  updateUserInterestsAndLanguages,
  uploadAvatar,
} from '../../services/profile.service';
import { joinCommunity, listCommunities } from '../../services/community.service';
import {
  formatConnectionError,
  getConnectionRelation,
  getPeopleRecommendations,
  listConnections,
  sendConnectionRequest,
} from '../../services/people.service';
import { Badge, Button, Card, FilterChip, Modal, UserAvatar } from '../../components/ui/primitives';
import { ThemeToggle } from '../../components/ui/ThemeToggle';

const inputCls =
  'w-full rounded-xl bg-[#0B0F1A] border border-white/10 px-4 py-2.5 text-body-md text-white placeholder:text-[#9AAAC2]/50 focus:border-[#7DA0FF] focus:outline-none';

export function OnboardingPage() {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [username, setUsername] = useState(profile?.username ?? '');
  const [city, setCity] = useState(profile?.city || 'Bhubaneswar');
  const [stateName, setStateName] = useState(profile?.state || 'Odisha');
  const [country, setCountry] = useState(profile?.country || 'India');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? null);

  const [selectedInterestIds, setSelectedInterestIds] = useState<string[]>(
    profile?.interests?.map((i) => i.id) ?? []
  );
  const [interestSearch, setInterestSearch] = useState('');
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [customInterestName, setCustomInterestName] = useState('');

  const [conversationTopics, setConversationTopics] = useState(profile?.conversation_topics ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [languages, setLanguages] = useState<PreferredLanguage[]>(
    profile?.languages && profile.languages.length > 0 ? profile.languages : ['English']
  );

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const { data: interests = [] } = useQuery({
    queryKey: ['interests'],
    queryFn: listAllInterests,
  });

  const { data: communities = [] } = useQuery({
    queryKey: ['communities', user?.id],
    queryFn: () => listCommunities(user?.id),
    enabled: step === 5,
  });

  const { data: recommendations = [] } = useQuery({
    queryKey: ['people-recommendations', user?.id],
    queryFn: () => getPeopleRecommendations(user!.id, 4),
    enabled: step === 5 && Boolean(user?.id),
  });

  const { data: connections = [] } = useQuery({
    queryKey: ['connections', user?.id],
    queryFn: () => listConnections(user!.id),
    enabled: step === 5 && Boolean(user?.id),
  });

  const [pendingConnectId, setPendingConnectId] = useState<string | null>(null);
  const [connectError, setConnectError] = useState<string | null>(null);

  const customInterestMutation = useMutation({
    mutationFn: (name: string) => createCustomInterest(name, user!.id),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['interests'] });
      setSelectedInterestIds((prev) => [...prev, created.id]);
      setCustomInterestName('');
      setCustomModalOpen(false);
    },
  });

  const joinMutation = useMutation({
    mutationFn: (communityId: string) => joinCommunity(communityId, user!.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['communities', user?.id] }),
  });

  const connectMutation = useMutation({
    mutationFn: (targetId: string) => sendConnectionRequest(user!.id, targetId),
    onMutate: (targetId) => {
      setPendingConnectId(targetId);
      setConnectError(null);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connections', user?.id] });
    },
    onError: (err) => {
      setConnectError(formatConnectionError(err));
    },
    onSettled: () => {
      setPendingConnectId(null);
    },
  });

  const groupedInterests = useMemo(() => {
    const q = interestSearch.trim().toLowerCase();
    const groups = new Map<string, typeof interests>();
    for (const item of interests) {
      if (q && !item.name.toLowerCase().includes(q) && !item.category.toLowerCase().includes(q)) {
        continue;
      }
      const list = groups.get(item.category) ?? [];
      list.push(item);
      groups.set(item.category, list);
    }
    return Array.from(groups.entries());
  }, [interests, interestSearch]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setErrorMsg(null);
    try {
      const url = await uploadAvatar(user.id, file);
      setAvatarUrl(url);
      await refreshProfile();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Image upload failed');
    }
  };

  const handleCompleteOnboarding = async () => {
    if (!user) return;
    setErrorMsg(null);
    setSaving(true);
    try {
      await updateProfile(user.id, {
        full_name: fullName,
        username: username.toLowerCase(),
        city,
        state: stateName,
        country,
        conversation_topics: conversationTopics,
        bio,
        onboarding_completed: true,
      });
      await updateUserInterestsAndLanguages(user.id, selectedInterestIds, languages);
      await refreshProfile();
      setStep(5);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save onboarding preferences');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#070A12] atmos-grid-bg relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[820px] h-[380px] rounded-full bg-[#3156C4]/22 blur-[140px]"
      />

      <div className="relative z-10 min-h-screen max-w-3xl mx-auto px-gutter-md md:px-gutter-lg py-12 flex flex-col justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Badge>STEP 0{step} / 05</Badge>
              <span className="font-mono text-[12px] text-[#9AAAC2]">
                {step === 1 && 'Personal information'}
                {step === 2 && 'Select interests'}
                {step === 3 && 'Personal introduction'}
                {step === 4 && 'Language preferences'}
                {step === 5 && 'Ready to explore'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              {step === 2 && (
                <span className="font-mono text-[12px] text-[#7DA0FF] tabular-nums">
                  {selectedInterestIds.length} selected
                </span>
              )}
              <ThemeToggle compact />
            </div>
          </div>

          <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-[#7DA0FF] to-[#65C9FF]"
              initial={false}
              animate={{ width: `${(step / 5) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>

          {errorMsg && (
            <div role="alert" className="rounded-xl bg-[#FF5F54]/10 border border-[#FF5F54]/40 p-3 text-body-sm text-[#FF5F54]">
              {errorMsg}
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22 }}
            >
              {step === 1 && (
                <Card className="p-6 flex flex-col gap-5">
                  <div>
                    <h1 className="font-headline text-headline-md text-white">
                      Tell us who you are
                    </h1>
                    <p className="font-body text-body-md text-[#9AAAC2] mt-1">
                      Your name, handle, and city help nearby curious people connect with you.
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <UserAvatar src={avatarUrl} name={fullName || 'Niche Mind'} size="xl" />
                    <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.05] border border-white/15 font-label text-label-md text-white hover:border-[#7DA0FF]">
                      <Upload className="w-4 h-4 text-[#7DA0FF]" />
                      <span>Upload profile image</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={handleAvatarChange}
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
                        Full name
                      </span>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className={inputCls}
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
                        Username
                      </span>
                      <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className={inputCls}
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
                        City
                      </span>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className={inputCls}
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
                        State
                      </span>
                      <input
                        type="text"
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        className={inputCls}
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
                        Country
                      </span>
                      <input
                        type="text"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className={inputCls}
                      />
                    </label>
                  </div>
                </Card>
              )}

              {step === 2 && (
                <div className="flex flex-col gap-5">
                  <div>
                    <h1 className="font-headline text-headline-md text-white">
                      What sparks your curiosity?
                    </h1>
                    <p className="font-body text-body-md text-[#9AAAC2] mt-1">
                      Select multiple interests so we can recommend communities and thoughtful people.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="relative flex-1 min-w-[220px] flex items-center">
                      <Search className="w-4 h-4 text-[#9AAAC2] absolute left-4 pointer-events-none" />
                      <input
                        type="search"
                        value={interestSearch}
                        onChange={(e) => setInterestSearch(e.target.value)}
                        placeholder="Search topics (e.g. Mythology, Quantum Physics, Chess, Anime)..."
                        className="w-full rounded-full bg-[#0B0F1A] border border-white/10 pl-11 pr-4 py-2.5 text-body-md text-white focus:border-[#7DA0FF] focus:outline-none"
                      />
                    </label>
                    <Button variant="secondary" size="sm" onClick={() => setCustomModalOpen(true)}>
                      <Plus className="w-4 h-4" />
                      <span>Request custom interest</span>
                    </Button>
                  </div>

                  <Card className="p-6 flex flex-col gap-6">
                    {groupedInterests.map(([category, items]) => (
                      <div key={category} className="flex flex-col gap-3">
                        <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#7DA0FF]">
                          {category}
                        </h2>
                        <div className="flex flex-wrap gap-2">
                          {items.map((item) => (
                            <FilterChip
                              key={item.id}
                              label={item.name}
                              selected={selectedInterestIds.includes(item.id)}
                              onClick={() =>
                                setSelectedInterestIds((prev) =>
                                  prev.includes(item.id)
                                    ? prev.filter((id) => id !== item.id)
                                    : [...prev, item.id]
                                )
                              }
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </Card>
                </div>
              )}

              {step === 3 && (
                <Card className="p-6 flex flex-col gap-5">
                  <div>
                    <h1 className="font-headline text-headline-md text-white">
                      Introduce your mind, not your resume.
                    </h1>
                    <p className="font-body text-body-md text-[#9AAAC2] mt-1">
                      Share what excites you so like-minded people know how to start a conversation.
                    </p>
                  </div>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
                      What can you talk about for hours?
                    </span>
                    <textarea
                      rows={3}
                      value={conversationTopics}
                      onChange={(e) => setConversationTopics(e.target.value)}
                      placeholder="e.g., Local-first AI for Odia, Samanta Chandrasekhar’s astronomy, and Stoic ethics"
                      className={inputCls}
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
                      Short personal bio
                    </span>
                    <textarea
                      rows={3}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Tell others a little about your background and current curiosities..."
                      className={inputCls}
                    />
                  </label>
                </Card>
              )}

              {step === 4 && (
                <Card className="p-6 flex flex-col gap-5">
                  <div>
                    <h1 className="font-headline text-headline-md text-white">
                      Preferred languages
                    </h1>
                    <p className="font-body text-body-md text-[#9AAAC2] mt-1">
                      Choose the languages you feel comfortable reading and conversing in.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {(['English', 'Hindi', 'Odia'] as PreferredLanguage[]).map((lang) => (
                      <FilterChip
                        key={lang}
                        label={lang}
                        selected={languages.includes(lang)}
                        onClick={() =>
                          setLanguages((prev) =>
                            prev.includes(lang)
                              ? prev.length > 1
                                ? prev.filter((l) => l !== lang)
                                : prev
                              : [...prev, lang]
                          )
                        }
                      />
                    ))}
                  </div>
                </Card>
              )}

              {step === 5 && (
                <div className="flex flex-col gap-gutter-lg">
                  <header className="flex flex-col items-center text-center gap-3">
                    <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#0F1A38] border border-[#2FC941]/45 text-[#2FC941]">
                      <CheckCircle2 className="w-7 h-7" />
                    </span>
                    <h1 className="font-headline text-headline-lg text-white">
                      Welcome to oneUPONzero, {fullName.split(' ')[0] || 'friend'}.
                    </h1>
                    <p className="font-body text-body-md text-[#9AAAC2] max-w-xl">
                      Your preferences are saved. Join communities or connect with peers below.
                    </p>
                  </header>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                    <Card className="p-5 flex flex-col gap-3">
                      <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#7DA0FF]">
                        Recommended communities
                      </h2>
                      {communities.slice(0, 3).map((c) => (
                        <div
                          key={c.id}
                          className="rounded-xl bg-[#0B0F1A] border border-white/10 p-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="font-label text-label-md text-white truncate">{c.name}</p>
                            <p className="font-mono text-[11px] text-[#9AAAC2]">
                              {c.member_count} members
                            </p>
                          </div>
                          <Button
                            size="sm"
                            variant={c.is_member ? 'success' : 'primary'}
                            disabled={c.is_member || joinMutation.isPending}
                            onClick={() => joinMutation.mutate(c.id)}
                          >
                            {c.is_member ? 'Joined' : 'Join'}
                          </Button>
                        </div>
                      ))}
                    </Card>

                    <Card className="p-5 flex flex-col gap-3">
                      <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#65C9FF]">
                        Recommended people
                      </h2>
                      {connectError && (
                        <p className="font-body text-[12px] text-[#FF5F54]">{connectError}</p>
                      )}
                      {recommendations.length === 0 ? (
                        <p className="font-body text-body-sm text-[#9AAAC2]">
                          More curious peers will appear here as members join.
                        </p>
                      ) : (
                        recommendations.map((p) => {
                          const relation = getConnectionRelation(connections, user?.id, p.id);
                          const isBusy = pendingConnectId === p.id;
                          return (
                            <div
                              key={p.id}
                              className="rounded-xl bg-[#0B0F1A] border border-white/10 p-3 flex items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <UserAvatar src={p.avatar_url} name={p.full_name} size="sm" />
                                <div className="min-w-0">
                                  <p className="font-label text-label-md text-white truncate">
                                    {p.full_name}
                                  </p>
                                  <p className="font-mono text-[11px] text-[#7DA0FF]">
                                    {p.match_percentage}% match
                                  </p>
                                </div>
                              </div>
                              {relation.state === 'accepted' ? (
                                <Badge variant="success">Connected</Badge>
                              ) : relation.state === 'outgoing_pending' ? (
                                <Button size="sm" variant="secondary" disabled>
                                  Pending
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  disabled={isBusy}
                                  onClick={() => connectMutation.mutate(p.id)}
                                >
                                  {isBusy ? 'Sending...' : 'Connect'}
                                </Button>
                              )}
                            </div>
                          );
                        })
                      )}
                    </Card>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <footer className="flex items-center justify-between pt-4 border-t border-white/10">
          {step > 1 && step < 5 ? (
            <Button variant="secondary" onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}>
              Back
            </Button>
          ) : (
            <div />
          )}

          {step < 4 && (
            <Button onClick={() => setStep((s) => (s + 1) as 2 | 3 | 4)}>Continue</Button>
          )}
          {step === 4 && (
            <Button disabled={saving} onClick={handleCompleteOnboarding}>
              {saving ? 'Saving...' : 'Save & view matches'}
            </Button>
          )}
          {step === 5 && <Button onClick={() => navigate('/discover')}>Go to Discover</Button>}
        </footer>
      </div>

      <Modal
        open={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        title="Request custom interest"
        subtitle="Add a niche topic you would like to explore."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!customInterestName.trim()) return;
            customInterestMutation.mutate(customInterestName.trim());
          }}
          className="flex flex-col gap-4"
        >
          <input
            type="text"
            required
            value={customInterestName}
            onChange={(e) => setCustomInterestName(e.target.value)}
            placeholder="e.g., Odia Classical Music"
            className={inputCls}
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" size="sm" onClick={() => setCustomModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={customInterestMutation.isPending}>
              Add interest
            </Button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
