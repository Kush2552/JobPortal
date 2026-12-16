
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

export default function AdminJobsPage() {
  const [user, setUser] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadJobs() {
    try {
      const [meRes, list] = await Promise.all([
        apiFetch<{ user: any }>('/auth/me'),
        apiFetch<any[]>('/admin/jobs'),
      ]);

      setUser(meRes.user);
      setJobs(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();
  }, []);

  async function handleStatusChange(id: string, status: string) {
    await apiFetch(`/admin/jobs/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });

    await loadJobs();
  }

  const summary = [
    { label: 'Total Listings', value: jobs.length },
    { label: 'Open Listings', value: jobs.filter((j) => j.status === 'OPEN').length },
    { label: 'Closed Listings', value: jobs.filter((j) => j.status === 'CLOSED').length },
    { label: 'Archived Listings', value: jobs.filter((j) => j.status === 'ARCHIVED').length },
  ];

  function getStatusStyle(status: string) {
    switch (status) {
      case 'OPEN':
        return 'bg-emerald-50 text-emerald-700';
      case 'CLOSED':
        return 'bg-amber-50 text-amber-700';
      case 'ARCHIVED':
        return 'bg-slate-100 text-slate-600';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  }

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
              Job Listings
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Monitor and moderate job listings across all registered companies.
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

        {/* Listings */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-900">
              All Platform Listings
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Manage visibility and publication status of job posts.
            </p>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm text-slate-500 mt-3">Loading jobs...</p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="p-12 text-center">
              <h3 className="font-semibold text-slate-900">
                No job listings found
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Job posts from registered companies will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 hover:bg-slate-50/50 transition"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-base font-semibold text-slate-900">
                        {job.title}
                      </h3>

                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusStyle(job.status)}`}>
                        {job.status}
                      </span>
                    </div>

                    <p className="text-sm text-slate-600 mt-2">
                      {job.company?.name || 'Unknown Company'}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 text-xs text-slate-500">
                      <span>{job.location || 'Location not specified'}</span>
                      <span>
                        {job._count?.applications ?? 0} Applicants
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <label
                      htmlFor={`job-status-${job.id}`}
                      className="text-xs font-medium text-slate-500 whitespace-nowrap"
                    >
                      Update status
                    </label>

                    <select
                      id={`job-status-${job.id}`}
                      value={job.status}
                      onChange={(e) => handleStatusChange(job.id, e.target.value)}
                      className="w-full sm:w-36 px-3 py-2 rounded-lg border border-slate-300 text-sm font-medium bg-white text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                    >
                      <option value="OPEN">Open</option>
                      <option value="CLOSED">Closed</option>
                      <option value="ARCHIVED">Archived</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
