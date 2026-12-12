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

const inputCls = 'editorial-input px-4 py-2 text-body-md';

function AdminNav() {
  return (
    <div className="flex flex-wrap gap-2 pb-4 border-b border-[var(--border-hairline)]">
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
        <p className="font-mono text-[11px] uppercase tracking-widest text-[#7DA0FF]">
          ADMIN TELEMETRY
        </p>
        <h1 className="font-headline text-headline-md text-white">
          Admin &amp; Moderation Dashboard
        </h1>
        <AdminNav />
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
        <Card className="p-5 flex flex-col gap-2">
          <Flag className="w-5 h-5 text-[#7DA0FF]" />
          <p className="font-display text-headline-md text-white tabular-nums">
            {pendingReports.length}
          </p>
          <p className="font-mono text-[11px] text-[#9AAAC2]">Open reports</p>
        </Card>
        <Card className="p-5 flex flex-col gap-2">
          <ShieldAlert className="w-5 h-5 text-[#65C9FF]" />
          <p className="font-display text-headline-md text-white tabular-nums">{users.length}</p>
          <p className="font-mono text-[11px] text-[#9AAAC2]">Registered profiles</p>
        </Card>
        <Card className="p-5 flex flex-col gap-2">
          <Users className="w-5 h-5 text-[#2FC941]" />
          <p className="font-display text-headline-md text-white tabular-nums">
            {communities.length}
          </p>
          <p className="font-mono text-[11px] text-[#9AAAC2]">Active communities</p>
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
        <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent)]">
          MODERATION QUEUE
        </p>
        <h1 className="font-headline text-headline-md text-[var(--ink-primary)]">
          Moderation Reports
        </h1>
        <AdminNav />
      </header>

      {isLoading ? (
        <Card className="p-6 text-body-md text-[var(--ink-muted)]">Loading reports...</Card>
      ) : reports.length === 0 ? (
        <Card className="p-6 text-body-md text-[var(--ink-muted)]">No reports submitted.</Card>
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
              <p className="font-body text-body-md text-[var(--ink-primary)]">{rep.reason}</p>
              <p className="font-mono text-[11px] text-[var(--ink-muted)]">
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
        <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent)]">
          USER REGISTRY
        </p>
        <h1 className="font-headline text-headline-md text-[var(--ink-primary)]">
          User Moderation
        </h1>
        <AdminNav />
      </header>

      {isLoading ? (
        <Card className="p-6 text-body-md text-[var(--ink-muted)]">Loading users...</Card>
      ) : (
        <div className="flex flex-col gap-3">
          {users.map((u) => (
            <Card key={u.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-label text-label-lg text-[var(--ink-primary)]">
                  {u.full_name}{' '}
                  <span className="font-mono text-[12px] text-[var(--ink-muted)]">
                    @{u.username}
                  </span>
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
        <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent)]">
          COMMUNITY REGISTRY
        </p>
        <h1 className="font-headline text-headline-md text-[var(--ink-primary)]">
          Manage Communities
        </h1>
        <AdminNav />
      </header>

      <Card className="p-6 flex flex-col gap-4">
        <h2 className="font-title text-title-md text-[var(--ink-primary)]">
          Create community (Admin only)
        </h2>
        <form onSubmit={handleSubmit(onCreate)} className="flex flex-col gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <input type="text" {...register('name')} placeholder="Community name" className={inputCls} />
              {errors.name && <span className="text-body-sm text-[#FF5F54]">{errors.name.message}</span>}
            </div>
            <div>
              <input type="text" {...register('slug')} placeholder="slug-name" className={inputCls} />
              {errors.slug && <span className="text-body-sm text-[#FF5F54]">{errors.slug.message}</span>}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              {...register('category')}
              placeholder="Category (e.g., Space, AI)"
              className={inputCls}
            />
            <input
              type="text"
              {...register('languages')}
              placeholder="Languages"
              className={inputCls}
            />
          </div>
          <input
            type="text"
            {...register('channelsText')}
            placeholder="Channels (comma separated)"
            className={inputCls}
          />
          <textarea
            rows={2}
            {...register('description')}
            placeholder="Description"
            className={inputCls}
          />
          <textarea
            rows={2}
            {...register('rulesText')}
            placeholder="Community rules (one per line)"
            className={inputCls}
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
              <p className="font-title text-title-md text-[var(--ink-primary)]">{c.name}</p>
              <p className="font-mono text-[11px] text-[var(--ink-muted)]">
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
