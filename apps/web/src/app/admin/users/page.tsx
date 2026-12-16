
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

export default function AdminUsersPage() {
  const [user, setUser] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadUsers() {
    try {
      const [meRes, list] = await Promise.all([
        apiFetch<{ user: any }>('/auth/me'),
        apiFetch<any[]>('/admin/users'),
      ]);

      setUser(meRes.user);
      setUsers(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function toggleStatus(targetId: string, currentActive: boolean) {
    try {
      await apiFetch(`/admin/users/${targetId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !currentActive }),
      });

      await loadUsers();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Action failed');
    }
  }

  const candidates = users.filter((u) => u.role === 'CANDIDATE').length;
  const recruiters = users.filter((u) => u.role === 'RECRUITER').length;
  const activeUsers = users.filter((u) => u.isActive).length;

  const summary = [
    { label: 'Total Users', value: users.length },
    { label: 'Candidates', value: candidates },
    { label: 'Recruiters', value: recruiters },
    { label: 'Active Accounts', value: activeUsers },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Header */}
        <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-indigo-600">
              Administration
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-2">
              User Management
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Manage candidates, recruiters, and platform account access.
            </p>
          </div>

          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition"
          >
            <span>←</span>
            Dashboard
          </Link>
        </section>

        {/* Statistics */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {summary.map((item) => (
            <div
              key={item.label}
              className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-sm"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {item.label}
              </p>
              <p className="text-3xl font-bold tracking-tight text-slate-900 mt-3">
                {item.value.toLocaleString()}
              </p>
            </div>
          ))}
        </section>

        {/* User Table */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-900">
              Platform Accounts
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Review account information and manage access permissions.
            </p>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm text-slate-500 mt-3">Loading users...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="p-12 text-center">
              <h3 className="font-semibold text-slate-900">No users found</h3>
              <p className="text-sm text-slate-500 mt-1">
                Registered platform accounts will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm min-w-[760px]">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      User
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Role
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Organization
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Account Status
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500 text-right">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => {
                    const name =
                      u.candidateProfile?.fullName ||
                      u.recruiterProfile?.fullName ||
                      'Platform Admin';

                    return (
                      <tr key={u.id} className="hover:bg-slate-50/70 transition">
                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-900">
                            {name}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {u.email}
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2.5 py-1 text-xs font-semibold rounded-md ${
                            u.role === 'ADMIN'
                              ? 'bg-purple-50 text-purple-700'
                              : u.role === 'RECRUITER'
                                ? 'bg-indigo-50 text-indigo-700'
                                : 'bg-slate-100 text-slate-700'
                          }`}>
                            {u.role}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-slate-600">
                          {u.recruiterProfile?.company?.name || '—'}
                        </td>

                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full ${
                            u.isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-red-50 text-red-700'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              u.isActive ? 'bg-emerald-500' : 'bg-red-500'
                            }`} />
                            {u.isActive ? 'Active' : 'Deactivated'}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-right">
                          {u.role !== 'ADMIN' && (
                            <button
                              onClick={() => toggleStatus(u.id, u.isActive)}
                              className={`text-xs font-semibold px-3 py-2 rounded-lg border transition ${
                                u.isActive
                                  ? 'border-red-200 text-red-600 hover:bg-red-50'
                                  : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                              }`}
                            >
                              {u.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                          )}

                          {u.role === 'ADMIN' && (
                            <span className="text-xs text-slate-400 font-medium">
                              Protected Account
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
