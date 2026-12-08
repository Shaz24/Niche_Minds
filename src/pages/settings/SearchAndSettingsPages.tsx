import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, Upload } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import { PreferredLanguage } from '../../types/database';
import { AppShell } from '../../components/layout/AppShell';
import { globalSearch } from '../../services/search.service';
import {
  listAllInterests,
  updateProfile,
  updateUserInterestsAndLanguages,
  uploadAvatar,
} from '../../services/profile.service';
import { updatePassword } from '../../services/auth.service';
import { listBlockedUsers, unblockUser } from '../../services/moderation.service';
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
        <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-on-surface">
          Search Niche Minds
        </h1>
        <label className="relative flex items-center">
          <Search className="w-5 h-5 text-on-surface-variant absolute left-4 pointer-events-none" />
          <input
            type="search"
            value={queryText}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Search people, communities, discussions, or interests..."
            className="w-full rounded-full bg-surface-container-low border border-outline-variant pl-12 pr-4 py-3 text-body-md text-on-surface focus:border-primary focus:outline-none"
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
          title="Search across Niche Minds"
          description="Type an interest, city, community name, or discussion keyword."
        />
      ) : isFetching ? (
        <Card className="p-6 text-body-md text-on-surface-variant">Searching...</Card>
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
              <h2 className="font-title text-title-md text-on-surface">Communities</h2>
              {data!.communities.map((c) => (
                <Link key={c.id} to={`/communities/${c.id}`}>
                  <Card className="p-4 flex items-center justify-between gap-4 hover:border-primary/60">
                    <div>
                      <p className="font-title text-title-md text-on-surface">{c.name}</p>
                      <p className="font-body text-body-sm text-on-surface-variant">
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
              <h2 className="font-title text-title-md text-on-surface">People</h2>
              {data!.people.map((p) => (
                <Link key={p.id} to={`/profile/${p.username}`}>
                  <Card className="p-4 flex items-center gap-3 hover:border-primary/60">
                    <UserAvatar src={p.avatar_url} name={p.full_name} />
                    <div>
                      <p className="font-label text-label-lg text-on-surface">{p.full_name}</p>
                      <p className="font-body text-body-sm text-on-surface-variant">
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
              <h2 className="font-title text-title-md text-on-surface">Discussions</h2>
              {data!.discussions.map((d) => (
                <DiscussionCard key={d.id} discussion={d} />
              ))}
            </section>
          )}

          {(scope === 'all' || scope === 'interests') && (data?.interests.length ?? 0) > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="font-title text-title-md text-on-surface">Interests</h2>
              <div className="flex flex-wrap gap-2">
                {data!.interests.map((i) => (
                  <button
                    key={i.id}
                    type="button"
                    onClick={() => handleQueryChange(i.name)}
                    className="px-3.5 py-1.5 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-md"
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
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const { data: allInterests = [] } = useQuery({
    queryKey: ['interests'],
    queryFn: listAllInterests,
  });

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
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-on-surface">
            Settings &amp; Edit Profile
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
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
        <div className="rounded bg-surface-container-high border border-success/50 p-3 text-body-sm text-success">
          {statusMessage}
        </div>
      )}
      {errorMessage && (
        <div role="alert" className="rounded bg-error/10 border border-error/40 p-3 text-body-sm text-error">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSaveProfile} className="flex flex-col gap-5">
        <Card className="p-6 flex flex-col gap-4">
          <h2 className="font-title text-title-md text-on-surface">Profile details</h2>

          <div className="flex items-center gap-4">
            <UserAvatar
              src={profile?.avatar_url}
              name={fullName || profile?.full_name || 'User'}
              size="xl"
            />
            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-high border border-outline-variant font-label text-label-md text-on-surface hover:border-primary">
              <Upload className="w-4 h-4" />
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
              <span className="font-label text-label-md text-on-surface">Full name</span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Username</span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface"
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
                className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">State</span>
              <input
                type="text"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Country</span>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              What can you talk about for hours?
            </span>
            <input
              type="text"
              value={topics}
              onChange={(e) => setTopics(e.target.value)}
              className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Bio</span>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded bg-surface-container-low border border-outline-variant p-3 text-body-md text-on-surface"
            />
          </label>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-on-surface">Languages</span>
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

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-on-surface">Interests</span>
            <div className="flex flex-wrap gap-2">
              {allInterests.map((item) => (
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
        </Card>

        <Card className="p-6 flex flex-col gap-4">
          <h2 className="font-title text-title-md text-on-surface">Privacy &amp; notifications</h2>
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="font-label text-label-lg text-on-surface">
                Discoverable by shared interests
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                Allow matched peers to see your profile in Discover People.
              </p>
            </div>
            <input
              type="checkbox"
              checked={isDiscoverable}
              onChange={(e) => setIsDiscoverable(e.target.checked)}
              className="rounded bg-surface-container-low border-outline-variant text-primary"
            />
          </label>
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="font-label text-label-lg text-on-surface">Email digest</p>
              <p className="font-body text-body-sm text-on-surface-variant">
                Receive a calm daily summary of replies.
              </p>
            </div>
            <input
              type="checkbox"
              checked={emailDigest}
              onChange={(e) => setEmailDigest(e.target.checked)}
              className="rounded bg-surface-container-low border-outline-variant text-primary"
            />
          </label>
          <div className="flex justify-end pt-2">
            <Button type="submit">Save all changes</Button>
          </div>
        </Card>
      </form>

      <Card className="p-6 flex flex-col gap-4">
        <h2 className="font-title text-title-md text-on-surface">Change password</h2>
        <form onSubmit={handlePasswordChange} className="flex flex-wrap gap-3">
          <input
            type="password"
            minLength={8}
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 8 chars)"
            className="flex-1 min-w-[220px] rounded bg-surface-container-low border border-outline-variant px-4 py-2 text-body-md text-on-surface"
          />
          <Button type="submit" variant="secondary" size="sm">
            Update password
          </Button>
        </form>
      </Card>

      <Card className="p-6 flex flex-col gap-4">
        <h2 className="font-title text-title-md text-on-surface">Blocked users</h2>
        {blockedList.length === 0 ? (
          <p className="font-body text-body-md text-on-surface-variant">No blocked users.</p>
        ) : (
          blockedList.map((entry) => (
            <div
              key={entry.blocked_id}
              className="rounded bg-surface-container-low border border-outline-variant p-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <UserAvatar
                  src={entry.blocked_profile?.avatar_url}
                  name={entry.blocked_profile?.full_name ?? 'Member'}
                  size="sm"
                />
                <span className="font-label text-label-md text-on-surface">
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

      <Card className="p-6 border-error/40 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-title text-title-md text-error">Account deletion request</h2>
          <p className="font-body text-body-sm text-on-surface-variant">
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
    </AppShell>
  );
}
