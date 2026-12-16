
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

export default function RecruiterDashboard() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    apiFetch<{ user: any }>('/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => {});

    apiFetch<any>('/recruiters/me')
      .then((res) => setProfile(res))
      .catch(() => {});
  }, []);

  const companyName =
    profile?.company?.name ||
    user?.recruiterProfile?.company?.name ||
    'Recruiter Workspace';

  const recruiterName =
    profile?.fullName ||
    user?.recruiterProfile?.fullName ||
    user?.email ||
    'Recruiter';

  const stats = [
    {
      label: 'Total Jobs Posted',
      value: profile?._count?.jobs ?? 0,
      description: 'Jobs published by your organization',
    },
    {
      label: 'Total Applications',
      value: profile?.totalApplications ?? 0,
      description: 'Applications received from candidates',
    },
    {
      label: 'Company Verification',
      value: profile?.company?.isVerified ? 'Verified' : 'Pending',
      description: profile?.company?.isVerified
        ? 'Your organization is verified'
        : 'Awaiting administrator approval',
      status: true,
    },
  ];

  const sections = [
    {
      title: 'Company Profile',
      description:
        'Manage your organization details, company information, location and website.',
      href: '/recruiter/company',
      action: 'Manage profile',
      number: '01',
    },
    {
      title: 'Job Listings',
      description:
        'Create new job openings, update existing listings and manage recruitment.',
      href: '/recruiter/jobs',
      action: 'Manage jobs',
      number: '02',
    },
    {
      title: 'Interviews',
      description:
        'Review scheduled interviews and manage your candidate interview process.',
      href: '/recruiter/interviews',
      action: 'View interviews',
      number: '03',
    },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <main className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 py-9">

        {/* Page Heading */}
        <div className="mb-8">
          <p className="text-xs font-semibold tracking-[0.12em] uppercase text-indigo-600 mb-2">
            Recruiter Portal
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            Manage your organization, job openings and recruitment activities.
          </p>
        </div>

        {/* Welcome Section */}
        <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                  {companyName}
                </h2>

                <span className="px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide bg-indigo-50 text-indigo-700 border border-indigo-100">
                  {user?.role || 'RECRUITER'}
                </span>
              </div>

              <p className="text-sm text-slate-500">
                Welcome back,{' '}
                <span className="font-semibold text-slate-800">
                  {recruiterName}
                </span>
                {profile?.title && (
                  <span> · {profile.title}</span>
                )}
              </p>
            </div>

            <Link
              href="/recruiter/company"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm whitespace-nowrap"
            >
              Edit Company Profile
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="border-t border-slate-100 bg-slate-50/70 px-6 sm:px-8 py-3">
            <p className="text-xs text-slate-500">
              Organization Overview
            </p>
          </div>
        </section>

        {/* Statistics */}
        <section className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">
              Recruitment Overview
            </h2>
            <span className="text-xs text-slate-400">
              Live account statistics
            </span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <p className="text-sm font-medium text-slate-500">
                  {stat.label}
                </p>

                <div className="mt-4 mb-2">
                  {stat.status ? (
                    <span
                      className={`inline-flex items-center px-3 py-1.5 rounded-md text-sm font-semibold border ${
                        stat.value === 'Verified'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : 'bg-amber-50 text-amber-700 border-amber-100'
                      }`}
                    >
                      {stat.value}
                    </span>
                  ) : (
                    <p className="text-3xl font-bold tracking-tight text-slate-900">
                      {stat.value}
                    </p>
                  )}
                </div>

                <p className="text-xs text-slate-400">
                  {stat.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Management Sections */}
        <section className="mt-10">
          <div className="mb-5">
            <h2 className="text-base font-bold text-slate-900">
              Manage Your Workspace
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Access the tools you need to manage your recruitment process.
            </p>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {sections.map((section) => (
              <Link
                key={section.number}
                href={section.href}
                className="group bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:border-indigo-300 hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-center justify-between mb-7">
                  <span className="text-xs font-semibold tracking-widest text-slate-400">
                    {section.number}
                  </span>

                  <span className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 group-hover:bg-indigo-50 group-hover:border-indigo-100 group-hover:text-indigo-600 transition-colors">
                    →
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                  {section.title}
                </h3>

                <p className="text-sm leading-6 text-slate-500 mt-2 min-h-[72px]">
                  {section.description}
                </p>

                <div className="mt-5 pt-4 border-t border-slate-100">
                  <span className="text-sm font-semibold text-indigo-600 group-hover:text-indigo-700">
                    {section.action} →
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
