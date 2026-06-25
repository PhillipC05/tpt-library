'use client';

import { useCallback, useEffect, useState } from 'react';
import { Card, Input, EmptyState } from '@tpt/ui';
import type { User } from '@tpt/api-client';
import { getAuthedClient } from '../lib/api';

const PAGE_SIZE = 20;

type RolePermission = {
  role: string;
  permissions: string[];
};

const rolePermissions: RolePermission[] = [
  { role: 'ADMINISTRATOR', permissions: ['Full system access', 'All permissions (wildcard)'] },
  { role: 'LIBRARIAN', permissions: ['catalog:read/write', 'patrons:read/write', 'circulation:read/write', 'holds:manage', 'fines:read', 'payments:create', 'events:manage'] },
  { role: 'PATRON', permissions: ['catalog:read', 'account:read', 'account:update', 'holds:create', 'events:register'] },
];

const roleColors: Record<string, string> = {
  ADMINISTRATOR: 'bg-red-100 text-red-700',
  LIBRARIAN: 'bg-blue-100 text-blue-700',
  PATRON: 'bg-slate-100 text-slate-600',
};

const statusColors: Record<string, string> = {
  active: 'bg-green-100 text-green-700',
  ACTIVE: 'bg-green-100 text-green-700',
  inactive: 'bg-slate-100 text-slate-500',
  suspended: 'bg-yellow-100 text-yellow-700',
  SUSPENDED: 'bg-yellow-100 text-yellow-700',
};

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('all');

  const fetchUsers = useCallback(() => {
    setLoading(true);
    setError('');
    getAuthedClient().users.list({ page, pageSize: PAGE_SIZE })
      .then((res) => { setUsers(res.data); setTotal(res.total); })
      .catch(() => setError('Failed to load users.'))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const filtered = users.filter((u) => {
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = selectedRole === 'all' || u.role === selectedRole;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Users & Roles</h1>
        <p className="mt-1 text-sm text-slate-500">Manage user accounts, roles, and permissions.</p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Input
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-72"
        />
        <select
          value={selectedRole}
          onChange={(e) => setSelectedRole(e.target.value)}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="all">All Roles</option>
          <option value="ADMINISTRATOR">Administrator</option>
          <option value="LIBRARIAN">Librarian</option>
          <option value="PATRON">Patron</option>
        </select>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div role="status" className="space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded bg-slate-200" />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white">
          {filtered.length === 0 ? (
            <EmptyState title="No users found" description="Try adjusting your search or filter." />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="px-4 py-3 text-left font-medium text-slate-600">Name</th>
                      <th className="px-4 py-3 text-left font-medium text-slate-600">Email</th>
                      <th className="px-4 py-3 text-left font-medium text-slate-600">Role</th>
                      <th className="px-4 py-3 text-left font-medium text-slate-600">Status</th>
                      <th className="px-4 py-3 text-left font-medium text-slate-600">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium text-slate-900">{u.name}</td>
                        <td className="px-4 py-3 text-slate-600">{u.email}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${roleColors[u.role] || 'bg-slate-100 text-slate-500'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[u.status] || 'bg-slate-100 text-slate-500'}`}>
                            {u.status}
                          </span>
                        </td>
                        <td className="text-sm text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-500">
                <span>
                  Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total} users
                </span>
                {totalPages > 1 && (
                  <nav aria-label="Pagination" className="flex gap-1">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="rounded px-2 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    >
                      ‹ Prev
                    </button>
                    <span className="px-2 py-1">
                      {page} / {totalPages}
                    </span>
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="rounded px-2 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    >
                      Next ›
                    </button>
                  </nav>
                )}
              </div>
            </>
          )}
        </div>
      )}

      <Card className="border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Role Permissions</h2>
        <div className="mt-4 space-y-4">
          {rolePermissions.map((rp) => (
            <div key={rp.role} className="rounded-lg border border-slate-100 bg-slate-50 p-4">
              <div className="flex items-center gap-2">
                <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${roleColors[rp.role]}`}>
                  {rp.role}
                </span>
              </div>
              <ul className="mt-2 space-y-1">
                {rp.permissions.map((p) => (
                  <li key={p} className="text-sm text-slate-600 font-mono">{p}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
