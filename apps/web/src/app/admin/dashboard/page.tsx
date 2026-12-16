
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

export default function AdminDashboard() {
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    Promise.all([
      apiFetch<{ user: any }>('/auth/me'),
      apiFetch<any>('/admin/dashboard'),
    ])
      .then(([meRes, dashStats]) => {
        setUser(meRes.user);
        setStats(dashStats);
      })
      .catch(() => {});
  }, []);

  const managementSections = [
    {
      number: '01',
      title: 'Users & Recruiters',
      description: 'Manage platform accounts and control user activation or deactivation.',
      href: '/admin/users',
      action: 'Manage accounts',
    },
    {
      number: '02',
      title: 'Companies',
      description: 'Review registered companies and manage their verification status.',
      href: '/admin/companies',
      action: 'Review companies',
    },
    {
      number: '03',
      title: 'All Job Listings',
      description: 'Monitor job posts and open, close, or archive listings across the platform.',
      href: '/admin/jobs',
      action: 'Manage listings',
    },
  ];

  const platformStats = [
    {
      label: 'Total Users',
      value: stats?.totalUsers ?? 0,
      detail: `${stats?.totalCandidates ?? 0} Candidates · ${stats?.totalRecruiters ?? 0} Recruiters`,
      detailColor: 'text-slate-500',
    },
    {
      label: 'Companies',
      value: stats?.totalCompanies ?? 0,
      detail: `${stats?.verifiedCompanies ?? 0} Verified`,
      detailColor: 'text-emerald-600',
    },
    {
      label: 'Job Listings',
      value: stats?.totalJobs ?? 0,
      detail: `${stats?.openJobs ?? 0} Currently Open`,
      detailColor: 'text-indigo-600',
    },
    {
      label: 'Applications',
      value: stats?.totalApplications ?? 0,
      detail: `${stats?.scheduledInterviews ?? 0} Upcoming Interviews`,
      detailColor: 'text-slate-500',
    },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Page Header */}
        <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-indigo-600">
              Administration
            </p>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-2">
              Admin Dashboard
            </h1>

            <p className="text-sm text-slate-500 mt-2">
              Monitor platform activity and manage users, companies, and job listings.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3 py-2 bg-white border border-slate-200 rounded-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-medium text-slate-600">
              Platform Overview
            </span>
          </div>
        </section>

        {/* Welcome Card */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Administration Panel
              </p>

              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">
                Welcome{user?.fullName ? `, ${user.fullName}` : ''}
              </h2>

              <p className="text-sm text-slate-500 mt-2 max-w-2xl">
                Manage the platform from one place. Review account activity,
                verify companies, and oversee job listings.
              </p>
            </div>

            <div className="hidden sm:flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100">
              <svg
                className="w-8 h-8 text-indigo-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12l2 2 4-4"
                />
              </svg>
            </div>
          </div>
        </section>

        {/* Platform Statistics */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Platform Overview
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Key statistics across the platform
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {platformStats.map((item) => (
              <div
                key={item.label}
                className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-sm"
              >
                <p className="text-xs font-semibold tracking-wide uppercase text-slate-500">
                  {item.label}
                </p>

                <p className="text-3xl font-bold tracking-tight text-slate-900 mt-3">
                  {item.value.toLocaleString()}
                </p>

                <p className={`text-xs font-medium mt-2 ${item.detailColor}`}>
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Management Section */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-slate-900">
              Platform Management
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Administrative tools and platform controls
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {managementSections.map((section) => (
              <Link
                key={section.number}
                href={section.href}
                className="group bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:border-indigo-300 hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-widest text-indigo-600">
                    {section.number}
                  </span>

                  <svg
                    className="w-5 h-5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 12h14m-6-6l6 6-6 6"
                    />
                  </svg>
                </div>

                <h3 className="text-lg font-semibold text-slate-900 mt-6 group-hover:text-indigo-700 transition-colors">
                  {section.title}
                </h3>

                <p className="text-sm leading-6 text-slate-500 mt-2 min-h-[48px]">
                  {section.description}
                </p>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <span className="text-sm font-semibold text-indigo-600">
                    {section.action}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
