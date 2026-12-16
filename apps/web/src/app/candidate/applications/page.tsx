
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

export default function CandidateApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [withdrawing, setWithdrawing] = useState<string | null>(null);
  const [error, setError] = useState('');

  async function loadApplications() {
    try {
      const apps = await apiFetch<any[]>('/applications/me');
      setApplications(apps);
    } catch (err) {
      console.error(err);
      setError('Unable to load your applications. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadApplications();
  }, []);

  async function handleWithdraw(id: string) {
    if (!confirm('Are you sure you want to withdraw this application?')) {
      return;
    }

    try {
      setWithdrawing(id);
      setError('');

      await apiFetch(`/applications/${id}/withdraw`, {
        method: 'PATCH',
      });

      await loadApplications();
    } catch (err) {
      console.error(err);
      setError('Unable to withdraw your application. Please try again.');
    } finally {
      setWithdrawing(null);
    }
  }

  function formatStatus(status: string) {
    return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );
  }

  function getStatusStyle(status: string) {
    switch (status) {
      case 'HIRED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';

      case 'REJECTED':
        return 'bg-red-50 text-red-700 border-red-200';

      case 'WITHDRAWN':
        return 'bg-slate-100 text-slate-600 border-slate-200';

      case 'SHORTLISTED':
      case 'INTERVIEW':
        return 'bg-blue-50 text-blue-700 border-blue-200';

      case 'REVIEWING':
        return 'bg-amber-50 text-amber-700 border-amber-200';

      default:
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    }
  }

  const activeApplications = applications.filter(
    (app) =>
      app.status !== 'WITHDRAWN' &&
      app.status !== 'REJECTED' &&
      app.status !== 'HIRED'
  ).length;

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              My Applications
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Keep track of your submitted job applications and their progress.
            </p>
          </div>

          <Link
            href="/candidate/dashboard"
            className="inline-flex items-center text-sm font-medium text-slate-600 hover:text-blue-700 transition-colors"
          >
            <span className="mr-2">&larr;</span>
            Back to Dashboard
          </Link>
        </div>

        {/* Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-sm font-medium text-slate-500">
              Total Applications
            </p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">
              {applications.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Jobs you have applied for
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-sm font-medium text-slate-500">
              Active Applications
            </p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">
              {activeApplications}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Applications awaiting a final outcome
            </p>
          </div>
        </div>

        {/* Applications Section */}
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">

          <div className="px-5 sm:px-6 py-5 border-b border-slate-200">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Application History
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  View the details and current status of each application.
                </p>
              </div>

              <span className="text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full">
                {applications.length} Total
              </span>
            </div>
          </div>

          {error && (
            <div className="mx-5 sm:mx-6 mt-5 px-4 py-3 rounded-lg border border-red-200 bg-red-50 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-20 text-center">
              <div className="mx-auto h-6 w-6 border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin" />
              <p className="mt-4 text-sm text-slate-500">
                Loading your applications...
              </p>
            </div>
          ) : applications.length === 0 ? (
            <div className="px-6 py-20 text-center">
              <div className="mx-auto w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center">
                <span className="text-xl font-semibold text-slate-400">0</span>
              </div>

              <h3 className="mt-5 text-base font-semibold text-slate-900">
                No applications yet
              </h3>

              <p className="mt-2 text-sm text-slate-500 max-w-sm mx-auto">
                You haven't applied to any jobs yet. Explore available
                opportunities and submit your first application.
              </p>

              <Link
                href="/candidate/dashboard"
                className="inline-flex items-center mt-6 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Browse Jobs
                <span className="ml-2">&rarr;</span>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="px-5 sm:px-6 py-5 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

                    {/* Job Information */}
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/jobs/${app.job.id}`}
                        className="text-base font-semibold text-slate-900 hover:text-blue-700 transition-colors"
                      >
                        {app.job.title}
                      </Link>

                      <p className="mt-1.5 text-sm font-medium text-slate-600">
                        {app.job.company?.name || 'Company not specified'}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="font-medium text-slate-400">Location</span>
                          {app.job.location || 'Not specified'}
                        </span>

                        <span className="text-slate-300 hidden sm:inline">|</span>

                        <span>
                          Applied on{' '}
                          {new Date(app.appliedAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>

                      {app.resume && (
                        <p className="mt-2 text-xs text-slate-500">
                          Submitted resume:{' '}
                          <span className="font-medium text-slate-700">
                            {app.resume.fileName}
                          </span>
                        </p>
                      )}
                    </div>

                    {/* Status and Actions */}
                    <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
                      <span
                        className={`inline-flex items-center px-3 py-1.5 rounded-full border text-xs font-semibold whitespace-nowrap ${getStatusStyle(
                          app.status
                        )}`}
                      >
                        {formatStatus(app.status)}
                      </span>

                      {app.status !== 'WITHDRAWN' &&
                        app.status !== 'REJECTED' &&
                        app.status !== 'HIRED' && (
                          <button
                            type="button"
                            onClick={() => handleWithdraw(app.id)}
                            disabled={withdrawing === app.id}
                            className="text-sm font-medium text-red-600 hover:text-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            {withdrawing === app.id
                              ? 'Withdrawing...'
                              : 'Withdraw'}
                          </button>
                        )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Footer Note */}
        <p className="text-xs text-slate-400 text-center">
          Application statuses are updated as employers review your submissions.
        </p>

      </main>
    </div>
  );
}
