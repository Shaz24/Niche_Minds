import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Upload } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import { PreferredLanguage } from '../../types/database';
import { AppShell } from '../../components/layout/AppShell';
import { globalSearch } from '../../services/search.service';
import {
  createCustomInterest,
  listAllInterests,
  updateProfile,
  updateUserInterestsAndLanguages,
  uploadAvatar,
} from '../../services/profile.service';
import { updatePassword } from '../../services/auth.service';
import { listBlockedUsers, unblockUser } from '../../services/moderation.service';
import { DiscussionCard } from '../../components/discussions/DiscussionCard';
import { ThemeToggle } from '../../components/ui/ThemeToggle';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FilterChip,
  Modal,
  UserAvatar,
} from '../../components/ui/primitives';

const inputCls =
  'w-full rounded-xl bg-[#0B0F1A] border border-white/10 px-4 py-2.5 text-body-md text-white focus:border-[#7DA0FF] focus:outline-none';

export function GlobalSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [queryText, setQueryText] = useState(searchParams.get('q') ?? '');
  const [scope, setScope] = useState<'all' | 'people' | 'communities' | 'discussions' | 'interests'>('all');
  const debouncedQuery = useDebounce(queryText, 300);

  const { data, isFetching } = useQuery({
    queryKey: ['global-search', debouncedQuery],
    queryFn: () => globalSearch(debouncedQuery),
    enabled: debouncedQuery.trim().length > 0,
  });

  const handleQueryChange = (val: string) => {
    setQueryText(val);
    setSearchParams(val.trim() ? { q: val } : {});
  };

  const hasResults =
    (data?.people.length ?? 0) +
      (data?.communities.length ?? 0) +
      (data?.discussions.length ?? 0) +
      (data?.interests.length ?? 0) >
    0;

  return (
    <AppShell>
      <header className="flex flex-col gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#7DA0FF]">
            POSTGRESQL FULL-TEXT SEARCH
          </p>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-white">
            Search oneUPONzero
          </h1>
        </div>
        <label className="relative flex items-center">
          <Search className="w-5 h-5 text-[#9AAAC2] absolute left-4 pointer-events-none" />
          <input
            type="search"
            value={queryText}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Search people, communities, discussions, or interests..."
            className="w-full rounded-full bg-[#0B0F1A] border border-white/10 pl-12 pr-4 py-3 text-body-md text-white focus:border-[#7DA0FF] focus:outline-none"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          {(['all', 'people', 'communities', 'discussions', 'interests'] as const).map((tab) => (
            <FilterChip
              key={tab}
              label={tab === 'all' ? 'All results' : tab.charAt(0).toUpperCase() + tab.slice(1)}
              selected={scope === tab}
              onClick={() => setScope(tab)}
            />
          ))}
        </div>
      </header>

      {!debouncedQuery.trim() ? (
        <EmptyState
          icon={<Search className="w-5 h-5" />}
          title="Search across oneUPONzero"
          description="Type an interest, city, community name, or discussion keyword."
        />
      ) : isFetching ? (
        <Card className="p-6 text-body-md text-[#9AAAC2]">Searching...</Card>
      ) : !hasResults ? (
        <EmptyState
          icon={<Search className="w-5 h-5" />}
          title={`No results for "${debouncedQuery}"`}
          description="Try a broader topic like Space, Philosophy, or Odia."
        />
      ) : (
        <div className="flex flex-col gap-5">
          {(scope === 'all' || scope === 'communities') && (data?.communities.length ?? 0) > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#7DA0FF]">
                Communities
              </h2>
              {data!.communities.map((c) => (
                <Link key={c.id} to={`/communities/${c.id}`}>
                  <Card className="p-4 flex items-center justify-between gap-4 hover:border-[#7DA0FF]/50">
                    <div>
                      <p className="font-title text-title-md text-white">{c.name}</p>
                      <p className="font-mono text-[11px] text-[#9AAAC2]">
                        {c.member_count} members • {c.languages}
                      </p>
                    </div>
                    <Badge>{c.category}</Badge>
                  </Card>
                </Link>
              ))}
            </section>
          )}

          {(scope === 'all' || scope === 'people') && (data?.people.length ?? 0) > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#7DA0FF]">
                People
              </h2>
              {data!.people.map((p) => (
                <Link key={p.id} to={`/profile/${p.username}`}>
                  <Card className="p-4 flex items-center gap-3 hover:border-[#7DA0FF]/50">
                    <UserAvatar src={p.avatar_url} name={p.full_name} />
                    <div>
                      <p className="font-label text-label-lg text-white">{p.full_name}</p>
                      <p className="font-mono text-[11px] text-[#9AAAC2]">
                        @{p.username} • {p.city}
                      </p>
                    </div>
                  </Card>
                </Link>
              ))}
            </section>
          )}

          {(scope === 'all' || scope === 'discussions') && (data?.discussions.length ?? 0) > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#7DA0FF]">
                Discussions
              </h2>
              {data!.discussions.map((d) => (
                <DiscussionCard key={d.id} discussion={d} />
              ))}
            </section>
          )}

          {(scope === 'all' || scope === 'interests') && (data?.interests.length ?? 0) > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#7DA0FF]">
                Interests
              </h2>
              <div className="flex flex-wrap gap-2">
                {data!.interests.map((i) => (
                  <button
                    key={i.id}
                    type="button"
                    onClick={() => handleQueryChange(i.name)}
                    className="px-3.5 py-1.5 rounded-full bg-[#0F1A38] border border-[#7DA0FF]/35 text-[#7DA0FF] font-label text-label-md"
                  >
                    {i.name}
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </AppShell>
  );
}

export function SettingsPage() {
  const { user, profile, refreshProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [username, setUsername] = useState(profile?.username ?? '');
  const [city, setCity] = useState(profile?.city ?? '');
  const [stateName, setStateName] = useState(profile?.state ?? '');
  const [country, setCountry] = useState(profile?.country ?? 'India');
  const [topics, setTopics] = useState(profile?.conversation_topics ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [isDiscoverable, setIsDiscoverable] = useState(profile?.is_discoverable ?? true);
  const [emailDigest, setEmailDigest] = useState(profile?.email_digest ?? true);
  const [selectedInterestIds, setSelectedInterestIds] = useState<string[]>(
    profile?.interests?.map((i) => i.id) ?? []
  );
  const [languages, setLanguages] = useState<PreferredLanguage[]>(
    profile?.languages ?? ['English']
  );

  const [newPassword, setNewPassword] = useState('');
  const [interestSearch, setInterestSearch] = useState('');
  const [customTopicOpen, setCustomTopicOpen] = useState(false);
  const [customTopicName, setCustomTopicName] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const { data: allInterests = [] } = useQuery({
    queryKey: ['interests'],
    queryFn: listAllInterests,
  });

  const customTopicMutation = useMutation({
    mutationFn: (name: string) => createCustomInterest(name, user!.id),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['interests'] });
      setSelectedInterestIds((prev) => (prev.includes(created.id) ? prev : [...prev, created.id]));
      setCustomTopicName('');
      setCustomTopicOpen(false);
    },
    onError: (err) => {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to add custom topic');
    },
  });

  const groupedInterests = useMemo(() => {
    const q = interestSearch.trim().toLowerCase();
    const groups = new Map<string, typeof allInterests>();
    for (const item of allInterests) {
      if (q && !item.name.toLowerCase().includes(q) && !item.category.toLowerCase().includes(q)) {
        continue;
      }
      const list = groups.get(item.category) ?? [];
      list.push(item);
      groups.set(item.category, list);
    }
    return Array.from(groups.entries());
  }, [allInterests, interestSearch]);

  const { data: blockedList = [] } = useQuery({
    queryKey: ['blocked-users', user?.id],
    queryFn: () => listBlockedUsers(user!.id),
    enabled: Boolean(user?.id),
  });

  const unblockMutation = useMutation({
    mutationFn: (blockedId: string) => unblockUser(user!.id, blockedId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blocked-users', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['people-recommendations', user?.id] });
    },
  });

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      await updateProfile(user.id, {
        full_name: fullName,
        username: username.toLowerCase(),
        city,
        state: stateName,
        country,
        conversation_topics: topics,
        bio,
        is_discoverable: isDiscoverable,
        email_digest: emailDigest,
      });
      await updateUserInterestsAndLanguages(user.id, selectedInterestIds, languages);
      await refreshProfile();
      setStatusMessage('Profile and preferences updated.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to save profile');
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setErrorMessage(null);
    try {
      await uploadAvatar(user.id, file);
      await refreshProfile();
      setStatusMessage('Profile picture updated.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Avatar upload failed');
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      await updatePassword(newPassword);
      setNewPassword('');
      setStatusMessage('Password updated.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Password update failed');
    }
  };

  return (
    <AppShell>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#7DA0FF]">
            ACCOUNT &amp; PREFERENCES
          </p>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-white">
            Settings &amp; Edit Profile
          </h1>
          <p className="font-body text-body-md text-[#9AAAC2]">
            Manage your profile, interests, privacy, blocked users, and account security.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={async () => {
            await signOut();
            navigate('/');
          }}
        >
          Log out
        </Button>
      </header>

      {statusMessage && (
        <div className="rounded-xl bg-[#2FC941]/10 border border-[#2FC941]/40 p-3 text-body-sm text-[#2FC941]">
          {statusMessage}
        </div>
      )}
      {errorMessage && (
        <div role="alert" className="rounded-xl bg-[#FF5F54]/10 border border-[#FF5F54]/40 p-3 text-body-sm text-[#FF5F54]">
          {errorMessage}
        </div>
      )}

      <Card className="p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-title text-title-md text-white">Appearance</h2>
          <p className="font-body text-body-sm text-[#9AAAC2]">
            Switch between Dark Mode and Light Mode across oneUPONzero.
          </p>
        </div>
        <ThemeToggle />
      </Card>

      <form onSubmit={handleSaveProfile} className="flex flex-col gap-5">
        <Card className="p-6 flex flex-col gap-4">
          <h2 className="font-title text-title-md text-white">Profile details</h2>

          <div className="flex items-center gap-4">
            <UserAvatar
              src={profile?.avatar_url}
              name={fullName || profile?.full_name || 'User'}
              size="xl"
            />
            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.05] border border-white/15 font-label text-label-md text-white hover:border-[#7DA0FF]">
              <Upload className="w-4 h-4 text-[#7DA0FF]" />
              <span>Upload new image</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={handleAvatarUpload}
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
              <input type="text" value={city} onChange={(e) => setCity(e.target.value)} className={inputCls} />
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

          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
              What can you talk about for hours?
            </span>
            <input type="text" value={topics} onChange={(e) => setTopics(e.target.value)} className={inputCls} />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
              Bio
            </span>
            <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className={inputCls} />
          </label>

          <div className="flex flex-col gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
              Languages
            </span>
            <div className="flex flex-wrap gap-2">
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
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
                Interests &amp; topics ({selectedInterestIds.length} selected)
              </span>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => setCustomTopicOpen(true)}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add custom topic</span>
              </Button>
            </div>

            <label className="relative flex items-center">
              <Search className="w-4 h-4 text-[#9AAAC2] absolute left-3.5 pointer-events-none" />
              <input
                type="search"
                value={interestSearch}
                onChange={(e) => setInterestSearch(e.target.value)}
                placeholder="Filter topics (e.g. Mythology, Quantum Physics, Chess, Anime)..."
                className="w-full rounded-full bg-[#0B0F1A] border border-white/10 pl-10 pr-4 py-2 text-body-sm text-white focus:border-[#7DA0FF] focus:outline-none"
              />
            </label>

            {groupedInterests.length === 0 ? (
              <p className="font-body text-body-sm text-[#9AAAC2]">
                No matching topics found. Try adding a custom topic!
              </p>
            ) : (
              <div className="flex flex-col gap-4 max-h-[360px] overflow-y-auto pr-1">
                {groupedInterests.map(([category, items]) => (
                  <div key={category} className="flex flex-col gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#7DA0FF]">
                      {category}
                    </span>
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
              </div>
            )}
          </div>
        </Card>

        <Card className="p-6 flex flex-col gap-4">
          <h2 className="font-title text-title-md text-white">Privacy &amp; notifications</h2>
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="font-label text-label-lg text-white">Discoverable by shared interests</p>
              <p className="font-body text-body-sm text-[#9AAAC2]">
                Allow matched peers to see your profile in Discover People.
              </p>
            </div>
            <input
              type="checkbox"
              checked={isDiscoverable}
              onChange={(e) => setIsDiscoverable(e.target.checked)}
              className="rounded bg-[#0B0F1A] border-white/20 text-[#7DA0FF]"
            />
          </label>
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="font-label text-label-lg text-white">Email digest</p>
              <p className="font-body text-body-sm text-[#9AAAC2]">
                Receive a calm daily summary of replies.
              </p>
            </div>
            <input
              type="checkbox"
              checked={emailDigest}
              onChange={(e) => setEmailDigest(e.target.checked)}
              className="rounded bg-[#0B0F1A] border-white/20 text-[#7DA0FF]"
            />
          </label>
          <div className="flex justify-end pt-2">
            <Button type="submit">Save all changes</Button>
          </div>
        </Card>
      </form>

      <Card className="p-6 flex flex-col gap-4">
        <h2 className="font-title text-title-md text-white">Change password</h2>
        <form onSubmit={handlePasswordChange} className="flex flex-wrap gap-3">
          <input
            type="password"
            minLength={8}
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 8 chars)"
            className="flex-1 min-w-[220px] rounded-xl bg-[#0B0F1A] border border-white/10 px-4 py-2 text-body-md text-white"
          />
          <Button type="submit" variant="secondary" size="sm">
            Update password
          </Button>
        </form>
      </Card>

      <Card className="p-6 flex flex-col gap-4">
        <h2 className="font-title text-title-md text-white">Blocked users</h2>
        {blockedList.length === 0 ? (
          <p className="font-body text-body-md text-[#9AAAC2]">No blocked users.</p>
        ) : (
          blockedList.map((entry) => (
            <div
              key={entry.blocked_id}
              className="rounded-xl bg-[#0B0F1A] border border-white/10 p-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <UserAvatar
                  src={entry.blocked_profile?.avatar_url}
                  name={entry.blocked_profile?.full_name ?? 'Member'}
                  size="sm"
                />
                <span className="font-label text-label-md text-white">
                  {entry.blocked_profile?.full_name ?? entry.blocked_id}
                </span>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => unblockMutation.mutate(entry.blocked_id)}
              >
                Unblock
              </Button>
            </div>
          ))
        )}
      </Card>

      <Card className="p-6 border-[#FF5F54]/35 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-title text-title-md text-[#FF5F54]">Account deletion request</h2>
          <p className="font-body text-body-sm text-[#9AAAC2]">
            Request account deactivation and deletion review.
          </p>
        </div>
        <Button variant="danger" size="sm" onClick={() => setDeleteConfirmOpen(true)}>
          Request deletion
        </Button>
      </Card>

      <Modal
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        title="Confirm account deletion request?"
        subtitle="Your profile will be hidden from discovery and queued for deletion."
      >
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" size="sm" onClick={() => setDeleteConfirmOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={async () => {
              if (!user) return;
              await updateProfile(user.id, { account_status: 'deactivation_requested' });
              setDeleteConfirmOpen(false);
              await signOut();
              navigate('/');
            }}
          >
            Confirm request
          </Button>
        </div>
      </Modal>

      <Modal
        open={customTopicOpen}
        onClose={() => setCustomTopicOpen(false)}
        title="Add a custom topic"
        subtitle="Add any niche interest not already listed."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!customTopicName.trim()) return;
            customTopicMutation.mutate(customTopicName);
          }}
          className="flex flex-col gap-4"
        >
          <input
            type="text"
            value={customTopicName}
            onChange={(e) => setCustomTopicName(e.target.value)}
            placeholder="e.g. Vedic Astronomy, Jazz Harmony, Origami"
            maxLength={50}
            required
            className="w-full rounded-xl bg-[#0B0F1A] border border-white/10 px-4 py-2.5 text-body-md text-white focus:border-[#7DA0FF] focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setCustomTopicOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={customTopicMutation.isPending}>
              {customTopicMutation.isPending ? 'Adding...' : 'Add topic'}
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
