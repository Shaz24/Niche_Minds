import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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
import { getPeopleRecommendations, sendConnectionRequest } from '../../services/people.service';
import { Button, Card, FilterChip, Modal, UserAvatar } from '../../components/ui/primitives';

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
    <main className="min-h-screen max-w-3xl mx-auto px-gutter-md md:px-gutter-lg py-12 flex flex-col justify-between gap-gutter-lg">
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-md">
              Step {step} of 5
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">
              {step === 1 && 'Personal information'}
              {step === 2 && 'Select interests'}
              {step === 3 && 'Personal introduction'}
              {step === 4 && 'Language preferences'}
              {step === 5 && 'Ready to explore'}
            </span>
          </div>
          {step === 2 && (
            <span className="font-label text-label-md text-secondary tabular-nums">
              {selectedInterestIds.length} selected
            </span>
          )}
        </div>

        {errorMsg && (
          <div role="alert" className="rounded bg-error/10 border border-error/40 p-3 text-body-sm text-error">
            {errorMsg}
          </div>
        )}

        {step === 1 && (
          <Card className="p-6 flex flex-col gap-5">
            <div>
              <h1 className="font-headline text-headline-md text-on-surface">
                Tell us who you are
              </h1>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                Your name, handle, and city help nearby curious people connect with you.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <UserAvatar src={avatarUrl} name={fullName || 'Niche Mind'} size="xl" />
              <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-high border border-outline-variant font-label text-label-md text-on-surface hover:border-primary">
                <Upload className="w-4 h-4" />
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
                <span className="font-label text-label-md text-on-surface">Full name</span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Username</span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">City</span>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">State</span>
                <input
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Country</span>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
            </div>
          </Card>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-5">
            <div>
              <h1 className="font-headline text-headline-md text-on-surface">
                What sparks your curiosity?
              </h1>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                Select multiple interests so we can recommend communities and thoughtful people.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="relative flex-1 min-w-[220px] flex items-center">
                <Search className="w-4 h-4 text-on-surface-variant absolute left-4 pointer-events-none" />
                <input
                  type="search"
                  value={interestSearch}
                  onChange={(e) => setInterestSearch(e.target.value)}
                  placeholder="Search interests..."
                  className="w-full rounded-full bg-surface-container-low border border-outline-variant pl-11 pr-4 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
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
                  <h2 className="font-title text-title-md text-on-surface">{category}</h2>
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
              <h1 className="font-headline text-headline-md text-on-surface">
                Introduce your mind, not your resume.
              </h1>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                Share what excites you so like-minded people know how to start a conversation.
              </p>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                What can you talk about for hours?
              </span>
              <textarea
                rows={3}
                value={conversationTopics}
                onChange={(e) => setConversationTopics(e.target.value)}
                placeholder="e.g., Local-first AI for Odia, Samanta Chandrasekhar’s astronomy, and Stoic ethics"
                className="w-full rounded bg-surface-container-low border border-outline-variant p-3 text-body-md text-on-surface focus:border-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Short personal bio</span>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell others a little about your background and current curiosities..."
                className="w-full rounded bg-surface-container-low border border-outline-variant p-3 text-body-md text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
          </Card>
        )}

        {step === 4 && (
          <Card className="p-6 flex flex-col gap-5">
            <div>
              <h1 className="font-headline text-headline-md text-on-surface">
                Preferred languages
              </h1>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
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
              <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary-container border border-primary/50 text-success">
                <CheckCircle2 className="w-7 h-7" />
              </span>
              <h1 className="font-headline text-headline-lg text-on-surface">
                Welcome to Niche Minds, {fullName.split(' ')[0] || 'friend'}.
              </h1>
              <p className="font-body text-body-md text-on-surface-variant max-w-xl">
                Your preferences are saved. Join a couple of communities or send a connection
                request to get started.
              </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
              <Card className="p-5 flex flex-col gap-3">
                <h2 className="font-title text-title-md text-on-surface">Recommended communities</h2>
                {communities.slice(0, 3).map((c) => (
                  <div
                    key={c.id}
                    className="rounded bg-surface-container-low border border-outline-variant p-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-label text-label-md text-on-surface truncate">{c.name}</p>
                      <p className="font-body text-body-sm text-on-surface-variant">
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
                <h2 className="font-title text-title-md text-on-surface">Recommended people</h2>
                {recommendations.length === 0 ? (
                  <p className="font-body text-body-sm text-on-surface-variant">
                    More curious peers will appear here as members join.
                  </p>
                ) : (
                  recommendations.map((p) => (
                    <div
                      key={p.id}
                      className="rounded bg-surface-container-low border border-outline-variant p-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UserAvatar src={p.avatar_url} name={p.full_name} size="sm" />
                        <div className="min-w-0">
                          <p className="font-label text-label-md text-on-surface truncate">
                            {p.full_name}
                          </p>
                          <p className="font-body text-body-sm text-on-surface-variant">
                            {p.match_percentage}% match
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => connectMutation.mutate(p.id)}
                      >
                        Connect
                      </Button>
                    </div>
                  ))
                )}
              </Card>
            </div>
          </div>
        )}
      </div>

      <footer className="flex items-center justify-between pt-4 border-t border-outline-variant/60">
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
        {step === 5 && (
          <Button onClick={() => navigate('/discover')}>Go to Discover</Button>
        )}
      </footer>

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
            className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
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
