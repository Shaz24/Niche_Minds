import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Flag, ShieldAlert, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { AccountStatus, ReportStatus } from '../../types/database';
import { communityAdminSchema } from '../../lib/validators';
import { AppShell } from '../../components/layout/AppShell';
import { createCommunity, listCommunities } from '../../services/community.service';
import {
  listAllReports,
  listUsersForAdmin,
  updateReportStatus,
  updateUserModerationStatus,
} from '../../services/moderation.service';
import { Badge, Button, Card } from '../../components/ui/primitives';

type AdminCommunityForm = z.infer<typeof communityAdminSchema>;

function AdminNav() {
  return (
    <div className="flex flex-wrap gap-2 pb-4 border-b border-outline-variant/50">
      <Link to="/admin">
        <Button size="sm" variant="secondary">
          Overview
        </Button>
      </Link>
      <Link to="/admin/reports">
        <Button size="sm" variant="secondary">
          Reports
        </Button>
      </Link>
      <Link to="/admin/users">
        <Button size="sm" variant="secondary">
          Users
        </Button>
      </Link>
      <Link to="/admin/communities">
        <Button size="sm" variant="secondary">
          Communities
        </Button>
      </Link>
    </div>
  );
}

export function AdminDashboardPage() {
  const { data: reports = [] } = useQuery({ queryKey: ['admin-reports'], queryFn: listAllReports });
  const { data: users = [] } = useQuery({ queryKey: ['admin-users'], queryFn: listUsersForAdmin });
  const { data: communities = [] } = useQuery({
    queryKey: ['communities'],
    queryFn: () => listCommunities(),
  });

  const pendingReports = reports.filter((r) => r.status === 'pending' || r.status === 'under_review');

  return (
    <AppShell>
      <header className="flex flex-col gap-3">
        <h1 className="font-headline text-headline-md text-on-surface">
          Admin &amp; Moderation Dashboard
        </h1>
        <AdminNav />
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
        <Card className="p-5 flex flex-col gap-2">
          <Flag className="w-5 h-5 text-secondary" />
          <p className="font-headline text-headline-md text-on-surface tabular-nums">
            {pendingReports.length}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant">Open reports</p>
        </Card>
        <Card className="p-5 flex flex-col gap-2">
          <ShieldAlert className="w-5 h-5 text-secondary" />
          <p className="font-headline text-headline-md text-on-surface tabular-nums">
            {users.length}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant">Registered profiles</p>
        </Card>
        <Card className="p-5 flex flex-col gap-2">
          <Users className="w-5 h-5 text-secondary" />
          <p className="font-headline text-headline-md text-on-surface tabular-nums">
            {communities.length}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant">Active communities</p>
        </Card>
      </div>
    </AppShell>
  );
}

export function AdminReportsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: reports = [], isLoading } = useQuery({
    queryKey: ['admin-reports'],
    queryFn: listAllReports,
  });

  const updateMutation = useMutation({
    mutationFn: (params: {
      reportId: string;
      status: ReportStatus;
      removeTarget?: { type: 'user' | 'discussion' | 'comment'; id: string };
    }) =>
      updateReportStatus({
        reportId: params.reportId,
        status: params.status,
        reviewedBy: user!.id,
        removeTarget: params.removeTarget,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
      queryClient.invalidateQueries({ queryKey: ['discussions'] });
    },
  });

  return (
    <AppShell>
      <header className="flex flex-col gap-3">
        <h1 className="font-headline text-headline-md text-on-surface">Moderation Reports</h1>
        <AdminNav />
      </header>

      {isLoading ? (
        <Card className="p-6 text-body-md text-on-surface-variant">Loading reports...</Card>
      ) : reports.length === 0 ? (
        <Card className="p-6 text-body-md text-on-surface-variant">No reports submitted.</Card>
      ) : (
        <div className="flex flex-col gap-3">
          {reports.map((rep) => (
            <Card key={rep.id} className="p-5 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="error">{rep.category}</Badge>
                  <Badge variant="muted">{rep.target_type}</Badge>
                </div>
                <Badge variant={rep.status === 'resolved' ? 'success' : 'primary'}>
                  {rep.status}
                </Badge>
              </div>
              <p className="font-body text-body-md text-on-surface">{rep.reason}</p>
              <p className="font-body text-body-sm text-on-surface-variant">
                Reported by @{rep.reporter?.username ?? 'member'}
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    updateMutation.mutate({ reportId: rep.id, status: 'under_review' })
                  }
                >
                  Mark under review
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => updateMutation.mutate({ reportId: rep.id, status: 'dismissed' })}
                >
                  Dismiss
                </Button>
                {(rep.target_type === 'discussion' || rep.target_type === 'comment') && (
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() =>
                      updateMutation.mutate({
                        reportId: rep.id,
                        status: 'resolved',
                        removeTarget: { type: rep.target_type, id: rep.target_id },
                      })
                    }
                  >
                    Remove content &amp; resolve
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}

export function AdminUsersPage() {
  const queryClient = useQueryClient();
  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: listUsersForAdmin,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: AccountStatus }) =>
      updateUserModerationStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  return (
    <AppShell>
      <header className="flex flex-col gap-3">
        <h1 className="font-headline text-headline-md text-on-surface">User Moderation</h1>
        <AdminNav />
      </header>

      {isLoading ? (
        <Card className="p-6 text-body-md text-on-surface-variant">Loading users...</Card>
      ) : (
        <div className="flex flex-col gap-3">
          {users.map((u) => (
            <Card key={u.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-label text-label-lg text-on-surface">
                  {u.full_name} <span className="text-on-surface-variant">@{u.username}</span>
                </p>
                <div className="flex gap-2 mt-1">
                  <Badge variant="muted">{u.role}</Badge>
                  <Badge variant={u.account_status === 'active' ? 'success' : 'error'}>
                    {u.account_status}
                  </Badge>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => statusMutation.mutate({ id: u.id, status: 'active' })}
                >
                  Activate
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => statusMutation.mutate({ id: u.id, status: 'suspended' })}
                >
                  Suspend
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => statusMutation.mutate({ id: u.id, status: 'banned' })}
                >
                  Ban
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}

export function AdminCommunitiesPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: communities = [] } = useQuery({
    queryKey: ['communities'],
    queryFn: () => listCommunities(),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AdminCommunityForm>({
    resolver: zodResolver(communityAdminSchema),
    defaultValues: {
      languages: 'English & Odia',
      channelsText: '# general, # resources',
      is_private: false,
    },
  });

  const onCreate = async (values: AdminCommunityForm) => {
    await createCommunity({
      name: values.name,
      slug: values.slug,
      category: values.category,
      description: values.description,
      languages: values.languages,
      channels: values.channelsText.split(',').map((s) => s.trim()).filter(Boolean),
      rules: values.rulesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      is_private: values.is_private,
      created_by: user!.id,
    });
    queryClient.invalidateQueries({ queryKey: ['communities'] });
    reset();
  };

  return (
    <AppShell>
      <header className="flex flex-col gap-3">
        <h1 className="font-headline text-headline-md text-on-surface">Manage Communities</h1>
        <AdminNav />
      </header>

      <Card className="p-6 flex flex-col gap-4">
        <h2 className="font-title text-title-md text-on-surface">Create community (Admin only)</h2>
        <form onSubmit={handleSubmit(onCreate)} className="flex flex-col gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <input
                type="text"
                {...register('name')}
                placeholder="Community name"
                className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2 text-body-md text-on-surface"
              />
              {errors.name && <span className="text-body-sm text-error">{errors.name.message}</span>}
            </div>
            <div>
              <input
                type="text"
                {...register('slug')}
                placeholder="slug-name"
                className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2 text-body-md text-on-surface"
              />
              {errors.slug && <span className="text-body-sm text-error">{errors.slug.message}</span>}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              {...register('category')}
              placeholder="Category (e.g., Space, AI)"
              className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2 text-body-md text-on-surface"
            />
            <input
              type="text"
              {...register('languages')}
              placeholder="Languages"
              className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2 text-body-md text-on-surface"
            />
          </div>
          <input
            type="text"
            {...register('channelsText')}
            placeholder="Channels (comma separated)"
            className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2 text-body-md text-on-surface"
          />
          <textarea
            rows={2}
            {...register('description')}
            placeholder="Description"
            className="w-full rounded bg-surface-container-low border border-outline-variant p-3 text-body-md text-on-surface"
          />
          <textarea
            rows={2}
            {...register('rulesText')}
            placeholder="Community rules (one per line)"
            className="w-full rounded bg-surface-container-low border border-outline-variant p-3 text-body-md text-on-surface"
          />
          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={isSubmitting}>
              Create community
            </Button>
          </div>
        </form>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {communities.map((c) => (
          <Card key={c.id} className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className="font-title text-title-md text-on-surface">{c.name}</p>
              <p className="font-body text-body-sm text-on-surface-variant">
                {c.category} • {c.member_count} members
              </p>
            </div>
            <Link to={`/communities/${c.id}`}>
              <Button size="sm" variant="secondary">
                Open
              </Button>
            </Link>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
