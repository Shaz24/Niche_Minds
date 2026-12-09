import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ban, Flag, UserCheck, UserMinus, UserPlus, UserSearch } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotificationPopup } from '../../contexts/NotificationPopupContext';
import { ReportCategory } from '../../types/database';
import { AppShell } from '../../components/layout/AppShell';
import {
  formatConnectionError,
  getConnectionRelation,
  getPeopleRecommendations,
  listConnections,
  removeConnection,
  respondConnectionRequest,
  sendConnectionRequest,
} from '../../services/people.service';
import { getProfileByUsername } from '../../services/profile.service';
import { blockUser, submitReport } from '../../services/moderation.service';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FilterChip,
  Modal,
  UserAvatar,
} from '../../components/ui/primitives';

export function PeoplePage() {
  const { user } = useAuth();
  const { pushPopup } = useNotificationPopup();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('tab');
  const [tab, setTab] = useState<'discover' | 'requests' | 'connected'>(
    initialTab === 'requests' || initialTab === 'connected' ? initialTab : 'discover'
  );
  const [langFilter, setLangFilter] = useState<'All' | 'English' | 'Hindi' | 'Odia'>('All');
  const [busyTargetId, setBusyTargetId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    const paramTab = searchParams.get('tab');
    if (paramTab === 'requests' || paramTab === 'connected' || paramTab === 'discover') {
      setTab(paramTab);
    }
  }, [searchParams]);

  const selectTab = (nextTab: 'discover' | 'requests' | 'connected') => {
    setTab(nextTab);
    setActionError(null);
    if (nextTab === 'discover') {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ tab: nextTab }, { replace: true });
    }
  };

  const { data: recommendations = [], isLoading } = useQuery({
    queryKey: ['people-recommendations', user?.id],
    queryFn: () => getPeopleRecommendations(user!.id, 40),
    enabled: Boolean(user?.id),
  });

  const { data: connections = [] } = useQuery({
    queryKey: ['connections', user?.id],
    queryFn: () => listConnections(user!.id),
    enabled: Boolean(user?.id),
  });

  const connectMutation = useMutation({
    mutationFn: (addresseeId: string) => sendConnectionRequest(user!.id, addresseeId),
    onMutate: (addresseeId) => {
      setBusyTargetId(addresseeId);
      setActionError(null);
    },
    onSuccess: (connection) => {
      queryClient.invalidateQueries({ queryKey: ['connections', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['notifications', user?.id] });
      pushPopup({
        label: connection.status === 'accepted' ? 'CONNECTED' : 'CONNECTION',
        title:
          connection.status === 'accepted'
            ? 'You are now connected!'
            : 'Connection request sent',
        tone: 'success',
      });
    },
    onError: (err) => {
      setActionError(formatConnectionError(err));
    },
    onSettled: () => {
      setBusyTargetId(null);
    },
  });

  const respondMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'accepted' | 'rejected' }) =>
      respondConnectionRequest(id, status),
    onMutate: ({ id }) => {
      setBusyTargetId(id);
      setActionError(null);
    },
    onSuccess: (connection) => {
      queryClient.invalidateQueries({ queryKey: ['connections', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['notifications', user?.id] });
      pushPopup({
        label: connection.status === 'accepted' ? 'CONNECTED' : 'REQUEST UPDATED',
        title:
          connection.status === 'accepted'
            ? 'Connection request accepted'
            : 'Connection request declined',
        tone: connection.status === 'accepted' ? 'success' : 'info',
      });
    },
    onError: (err) => {
      setActionError(formatConnectionError(err));
    },
    onSettled: () => {
      setBusyTargetId(null);
    },
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => removeConnection(id),
    onMutate: (id) => {
      setBusyTargetId(id);
      setActionError(null);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connections', user?.id] });
    },
    onError: (err) => {
      setActionError(formatConnectionError(err));
    },
    onSettled: () => {
      setBusyTargetId(null);
    },
  });

  const incomingRequests = connections.filter(
    (c) => c.addressee_id === user?.id && c.status === 'pending'
  );
  const outgoingRequests = connections.filter(
    (c) => c.requester_id === user?.id && c.status === 'pending'
  );
  const acceptedConnections = connections.filter((c) => c.status === 'accepted');

  const filteredRecs = recommendations.filter(
    (p) => langFilter === 'All' || p.languages.includes(langFilter)
  );

  const sidebarExtras = (
    <Card className="p-5 flex flex-col gap-3">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-widest text-[#7DA0FF]">Language</p>
        <h2 className="font-headline text-title-md text-white">Filter by language</h2>
      </div>
      <div className="flex flex-wrap gap-2">
        {(['All', 'English', 'Odia', 'Hindi'] as const).map((lang) => (
          <FilterChip
            key={lang}
            label={lang}
            selected={langFilter === lang}
            onClick={() => setLangFilter(lang)}
          />
        ))}
      </div>
    </Card>
  );

  return (
    <AppShell rightSidebarExtras={sidebarExtras}>
      <header className="flex flex-col gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#7DA0FF]">
            WEIGHTED COMPATIBILITY
          </p>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-white">
            Discover people
          </h1>
          <p className="font-body text-body-md text-[#9AAAC2]">
            Ranked by shared interests (60%), conversation topics (25%), language (10%), and
            location (5%).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <FilterChip
            label="Recommended"
            selected={tab === 'discover'}
            onClick={() => selectTab('discover')}
          />
          <FilterChip
            label={`Requests (${incomingRequests.length})`}
            selected={tab === 'requests'}
            onClick={() => selectTab('requests')}
          />
          <FilterChip
            label={`Connections (${acceptedConnections.length})`}
            selected={tab === 'connected'}
            onClick={() => selectTab('connected')}
          />
        </div>
        {actionError && (
          <div className="rounded-xl bg-[#FF5F54]/10 border border-[#FF5F54]/30 px-4 py-2.5 text-body-sm text-[#FF5F54]">
            {actionError}
          </div>
        )}
      </header>

      {tab === 'discover' && (
        <>
          {isLoading ? (
            <Card className="p-6 text-body-md text-[#9AAAC2]">Finding curious peers...</Card>
          ) : filteredRecs.length === 0 ? (
            <EmptyState
              icon={<UserSearch className="w-5 h-5" />}
              title="No matching peers yet"
              description="Update your interests or language preferences in Settings to broaden discovery."
            />
          ) : (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              {filteredRecs.map((person) => {
                const relation = getConnectionRelation(connections, user?.id, person.id);
                const isCardBusy =
                  busyTargetId === person.id ||
                  (relation.row ? busyTargetId === relation.row.id : false);
                return (
                  <Card
                    key={person.id}
                    className="p-5 flex flex-col justify-between gap-4 hover:border-[#7DA0FF]/45 transition-colors"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
                        <span className="font-mono text-[10px] uppercase tracking-widest text-[#9AAAC2]">
                          Member Profile
                        </span>
                        <Link
                          to={`/profile/${person.username}`}
                          className="font-mono text-[11px] text-[#7DA0FF] hover:underline"
                        >
                          Open profile →
                        </Link>
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <Link to={`/profile/${person.username}`} className="flex items-center gap-3 min-w-0">
                          <UserAvatar src={person.avatar_url} name={person.full_name} size="lg" />
                          <div className="min-w-0">
                            <h2 className="font-title text-title-md text-white truncate">
                              {person.full_name}
                            </h2>
                            <p className="font-mono text-[11px] text-[#9AAAC2] truncate">
                              @{person.username} • {person.city || 'India'}
                            </p>
                          </div>
                        </Link>
                        <Badge variant="primary" className="tabular-nums shrink-0">
                          {person.match_percentage}% match
                        </Badge>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {person.shared_interests.slice(0, 4).map((tag) => (
                          <Badge key={tag}>{tag}</Badge>
                        ))}
                      </div>

                      {person.conversation_topics && (
                        <div className="rounded-xl bg-[#0B0F1A] border border-white/10 p-3">
                          <p className="font-mono text-[10px] uppercase tracking-wider text-[#65C9FF] mb-1">
                            Can talk about for hours
                          </p>
                          <p className="font-body text-body-sm text-[#9AAAC2] line-clamp-2">
                            {person.conversation_topics}
                          </p>
                        </div>
                      )}
                    </div>

                    <footer className="flex items-center justify-between gap-2 pt-3 border-t border-white/10">
                      <span className="font-mono text-[11px] text-[#9AAAC2]">
                        {person.shared_communities_count} shared communities
                      </span>

                      {(relation.state === 'none' || relation.state === 'rejected') && (
                        <Button
                          size="sm"
                          disabled={isCardBusy}
                          onClick={() => connectMutation.mutate(person.id)}
                        >
                          <UserPlus className="w-4 h-4" />
                          <span>{isCardBusy ? 'Sending...' : 'Connect'}</span>
                        </Button>
                      )}
                      {relation.state === 'outgoing_pending' && relation.row && (
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="secondary" disabled>
                            Pending
                          </Button>
                          <Button
                            size="sm"
                            variant="tertiary"
                            disabled={isCardBusy}
                            onClick={() => removeMutation.mutate(relation.row!.id)}
                          >
                            Cancel
                          </Button>
                        </div>
                      )}
                      {relation.state === 'incoming_pending' && relation.row && (
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            disabled={isCardBusy}
                            onClick={() =>
                              respondMutation.mutate({ id: relation.row!.id, status: 'accepted' })
                            }
                          >
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={isCardBusy}
                            onClick={() =>
                              respondMutation.mutate({ id: relation.row!.id, status: 'rejected' })
                            }
                          >
                            Decline
                          </Button>
                        </div>
                      )}
                      {relation.state === 'accepted' && <Badge variant="success">Connected</Badge>}
                    </footer>
                  </Card>
                );
              })}
            </section>
          )}
        </>
      )}

      {tab === 'requests' && (
        <section className="flex flex-col gap-5">
          <div className="flex flex-col gap-3">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#7DA0FF]">
              Incoming requests ({incomingRequests.length})
            </p>
            {incomingRequests.length === 0 ? (
              <EmptyState
                icon={<UserPlus className="w-5 h-5" />}
                title="No incoming requests"
                description="Incoming connection requests from fellow curious minds will appear here."
              />
            ) : (
              incomingRequests.map((req) => (
                <Card key={req.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
                  <Link
                    to={`/profile/${req.requester?.username ?? ''}`}
                    className="flex items-center gap-3 min-w-0"
                  >
                    <UserAvatar
                      src={req.requester?.avatar_url}
                      name={req.requester?.full_name ?? 'Member'}
                    />
                    <div className="min-w-0">
                      <p className="font-label text-label-lg text-white truncate">
                        {req.requester?.full_name}
                      </p>
                      <p className="font-mono text-[11px] text-[#9AAAC2]">
                        @{req.requester?.username} • {req.requester?.city || 'India'}
                      </p>
                    </div>
                  </Link>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      disabled={busyTargetId === req.id}
                      onClick={() => respondMutation.mutate({ id: req.id, status: 'accepted' })}
                    >
                      {busyTargetId === req.id ? 'Saving...' : 'Accept'}
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busyTargetId === req.id}
                      onClick={() => respondMutation.mutate({ id: req.id, status: 'rejected' })}
                    >
                      Decline
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </div>

          {outgoingRequests.length > 0 && (
            <div className="flex flex-col gap-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
                Sent requests ({outgoingRequests.length})
              </p>
              {outgoingRequests.map((req) => (
                <Card key={req.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
                  <Link
                    to={`/profile/${req.addressee?.username ?? ''}`}
                    className="flex items-center gap-3 min-w-0"
                  >
                    <UserAvatar
                      src={req.addressee?.avatar_url}
                      name={req.addressee?.full_name ?? 'Member'}
                    />
                    <div className="min-w-0">
                      <p className="font-label text-label-lg text-white truncate">
                        {req.addressee?.full_name}
                      </p>
                      <p className="font-mono text-[11px] text-[#9AAAC2]">
                        @{req.addressee?.username} • Pending response
                      </p>
                    </div>
                  </Link>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={busyTargetId === req.id}
                    onClick={() => removeMutation.mutate(req.id)}
                  >
                    {busyTargetId === req.id ? 'Canceling...' : 'Cancel request'}
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'connected' && (
        <section className="flex flex-col gap-3">
          {acceptedConnections.length === 0 ? (
            <EmptyState
              icon={<UserCheck className="w-5 h-5" />}
              title="No connections yet"
              description="Send connection requests to people who share your favorite discussion topics."
            />
          ) : (
            acceptedConnections.map((conn) => {
              const other = conn.requester_id === user?.id ? conn.addressee : conn.requester;
              if (!other) return null;
              return (
                <Card key={conn.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
                  <Link to={`/profile/${other.username}`} className="flex items-center gap-3">
                    <UserAvatar src={other.avatar_url} name={other.full_name} />
                    <div>
                      <p className="font-label text-label-lg text-white">{other.full_name}</p>
                      <p className="font-mono text-[11px] text-[#9AAAC2]">
                        @{other.username} • {other.city}
                      </p>
                    </div>
                  </Link>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => removeMutation.mutate(conn.id)}
                  >
                    <UserMinus className="w-4 h-4" />
                    <span>Remove</span>
                  </Button>
                </Card>
              );
            })
          )}
        </section>
      )}
    </AppShell>
  );
}

export function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const { user, profile: myProfile } = useAuth();
  const { pushPopup } = useNotificationPopup();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [reportOpen, setReportOpen] = useState(false);
  const [reportCat, setReportCat] = useState<ReportCategory>('harassment');
  const [reportReason, setReportReason] = useState('');
  const [reportSent, setReportSent] = useState(false);
  const [profileConnectError, setProfileConnectError] = useState<string | null>(null);

  const { data: viewedProfile, isLoading } = useQuery({
    queryKey: ['profile', username],
    queryFn: () => getProfileByUsername(username!),
    enabled: Boolean(username),
  });

  const { data: connections = [] } = useQuery({
    queryKey: ['connections', user?.id],
    queryFn: () => listConnections(user!.id),
    enabled: Boolean(user?.id),
  });

  const isSelf = viewedProfile?.id === user?.id;
  const relation = viewedProfile
    ? getConnectionRelation(connections, user?.id, viewedProfile.id)
    : { row: undefined, state: 'none' as const };

  const sharedInterestNames = useMemo(() => {
    if (!viewedProfile || !myProfile || isSelf) return [];
    const mySet = new Set((myProfile.interests ?? []).map((i) => i.id));
    return (viewedProfile.interests ?? []).filter((i) => mySet.has(i.id)).map((i) => i.name);
  }, [viewedProfile, myProfile, isSelf]);

  const connectMutation = useMutation({
    mutationFn: () => sendConnectionRequest(user!.id, viewedProfile!.id),
    onMutate: () => setProfileConnectError(null),
    onSuccess: (connection) => {
      queryClient.invalidateQueries({ queryKey: ['connections', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['notifications', user?.id] });
      pushPopup({
        label: connection.status === 'accepted' ? 'CONNECTED' : 'CONNECTION',
        title:
          connection.status === 'accepted'
            ? `Connected with ${viewedProfile?.full_name ?? 'member'}`
            : `Connection request sent to ${viewedProfile?.full_name ?? 'member'}`,
        tone: 'success',
      });
    },
    onError: (err) => setProfileConnectError(formatConnectionError(err)),
  });

  const respondMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'accepted' | 'rejected' }) =>
      respondConnectionRequest(id, status),
    onMutate: () => setProfileConnectError(null),
    onSuccess: (connection) => {
      queryClient.invalidateQueries({ queryKey: ['connections', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['notifications', user?.id] });
      pushPopup({
        label: connection.status === 'accepted' ? 'CONNECTED' : 'REQUEST UPDATED',
        title:
          connection.status === 'accepted'
            ? `Connected with ${viewedProfile?.full_name ?? 'member'}`
            : 'Connection request declined',
        tone: connection.status === 'accepted' ? 'success' : 'info',
      });
    },
    onError: (err) => setProfileConnectError(formatConnectionError(err)),
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => removeConnection(id),
    onMutate: () => setProfileConnectError(null),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['connections', user?.id] }),
    onError: (err) => setProfileConnectError(formatConnectionError(err)),
  });

  const blockMutation = useMutation({
    mutationFn: () => blockUser(user!.id, viewedProfile!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['people-recommendations', user?.id] });
      navigate('/settings');
    },
  });

  const reportMutation = useMutation({
    mutationFn: () =>
      submitReport({
        reporter_id: user!.id,
        target_type: 'user',
        target_id: viewedProfile!.id,
        category: reportCat,
        reason: reportReason,
      }),
    onSuccess: () => {
      setReportSent(true);
      setReportReason('');
    },
  });

  return (
    <AppShell>
      {isLoading ? (
        <Card className="p-6 text-body-md text-[#9AAAC2]">Loading profile...</Card>
      ) : !viewedProfile ? (
        <Card className="p-6 text-body-md text-[#9AAAC2]">Profile not found.</Card>
      ) : (
        <Card className="p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <UserAvatar src={viewedProfile.avatar_url} name={viewedProfile.full_name} size="xl" />
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#7DA0FF]">
                  CURIOUS MIND PROFILE
                </p>
                <h1 className="font-headline text-headline-md text-white">
                  {viewedProfile.full_name}
                </h1>
                <p className="font-mono text-[12px] text-[#9AAAC2]">
                  @{viewedProfile.username} •{' '}
                  {[viewedProfile.city, viewedProfile.state, viewedProfile.country]
                    .filter(Boolean)
                    .join(', ')}
                </p>
                <p className="font-mono text-[11px] text-[#9AAAC2]/80 mt-1">
                  Joined{' '}
                  {new Date(viewedProfile.created_at).toLocaleDateString('en-IN', {
                    month: 'short',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {isSelf ? (
                <Link to="/settings">
                  <Button variant="secondary" size="sm">
                    Edit profile &amp; settings
                  </Button>
                </Link>
              ) : (
                <>
                  {(relation.state === 'none' || relation.state === 'rejected') && (
                    <Button
                      size="sm"
                      disabled={connectMutation.isPending}
                      onClick={() => connectMutation.mutate()}
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>{connectMutation.isPending ? 'Sending...' : 'Connect'}</span>
                    </Button>
                  )}
                  {relation.state === 'outgoing_pending' && relation.row && (
                    <>
                      <Button size="sm" variant="secondary" disabled>
                        Request sent
                      </Button>
                      <Button
                        size="sm"
                        variant="tertiary"
                        disabled={removeMutation.isPending}
                        onClick={() => removeMutation.mutate(relation.row!.id)}
                      >
                        Cancel
                      </Button>
                    </>
                  )}
                  {relation.state === 'incoming_pending' && relation.row && (
                    <>
                      <Button
                        size="sm"
                        disabled={respondMutation.isPending}
                        onClick={() =>
                          respondMutation.mutate({ id: relation.row!.id, status: 'accepted' })
                        }
                      >
                        <UserCheck className="w-4 h-4" />
                        <span>Accept</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={respondMutation.isPending}
                        onClick={() =>
                          respondMutation.mutate({ id: relation.row!.id, status: 'rejected' })
                        }
                      >
                        Decline
                      </Button>
                    </>
                  )}
                  {relation.state === 'accepted' && relation.row && (
                    <>
                      <Badge variant="success">Connected</Badge>
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={removeMutation.isPending}
                        onClick={() => removeMutation.mutate(relation.row!.id)}
                      >
                        <UserMinus className="w-4 h-4" />
                        <span>Remove</span>
                      </Button>
                    </>
                  )}
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setReportSent(false);
                      setReportOpen(true);
                    }}
                  >
                    <Flag className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => blockMutation.mutate()}
                    disabled={blockMutation.isPending}
                  >
                    <Ban className="w-4 h-4" />
                    <span>Block</span>
                  </Button>
                </>
              )}
            </div>
          </div>

          {profileConnectError && (
            <div className="rounded-xl bg-[#FF5F54]/10 border border-[#FF5F54]/30 px-4 py-2.5 text-body-sm text-[#FF5F54]">
              {profileConnectError}
            </div>
          )}

          {viewedProfile.bio && (
            <p className="font-body text-body-md text-[#9AAAC2] max-w-prose">
              {viewedProfile.bio}
            </p>
          )}

          {viewedProfile.conversation_topics && (
            <div className="rounded-xl bg-[#0B0F1A] border border-white/10 p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#65C9FF] mb-1">
                What I can talk about for hours
              </p>
              <p className="font-body text-body-md text-white">
                {viewedProfile.conversation_topics}
              </p>
            </div>
          )}

          {!isSelf && sharedInterestNames.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#7DA0FF]">
                Shared interests ({sharedInterestNames.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {sharedInterestNames.map((name) => (
                  <Badge key={name} variant="primary">
                    {name}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
              Interests &amp; languages
            </p>
            <div className="flex flex-wrap gap-2">
              {(viewedProfile.interests ?? []).map((i) => (
                <Badge key={i.id}>{i.name}</Badge>
              ))}
              {(viewedProfile.languages ?? []).map((lang) => (
                <Badge key={lang} variant="muted">
                  {lang}
                </Badge>
              ))}
            </div>
          </div>
        </Card>
      )}

      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="Report user">
        {reportSent ? (
          <div className="flex flex-col gap-3">
            <p className="text-body-md text-[#2FC941]">User report submitted for moderator review.</p>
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
              value={reportCat}
              onChange={(e) => setReportCat(e.target.value as ReportCategory)}
              className="w-full rounded-xl bg-[#0B0F1A] border border-white/10 px-3 py-2 text-body-md text-white"
            >
              <option value="harassment">Harassment</option>
              <option value="hate_speech">Hate speech</option>
              <option value="spam">Spam</option>
              <option value="threats">Threats</option>
              <option value="other">Other</option>
            </select>
            <textarea
              rows={3}
              required
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Describe the issue..."
              className="w-full rounded-xl bg-[#0B0F1A] border border-white/10 p-3 text-body-md text-white"
            />
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="secondary" onClick={() => setReportOpen(false)}>
                Cancel
              </Button>
              <Button size="sm" type="submit" variant="danger" disabled={reportMutation.isPending}>
                Submit report
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </AppShell>
  );
}
