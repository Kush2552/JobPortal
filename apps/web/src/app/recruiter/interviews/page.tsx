
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

export default function RecruiterInterviewsPage() {
  const [user, setUser] = useState<any>(null);
  const [interviews, setInterviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadInterviews() {
    try {
      const [meRes, list] = await Promise.all([
        apiFetch<{ user: any }>('/auth/me'),
        apiFetch<any[]>('/interviews/recruiter/me'),
      ]);

      setUser(meRes.user);
      setInterviews(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInterviews();
  }, []);

  async function handleCancel(id: string) {
    if (!confirm('Cancel this interview?')) return;

    await apiFetch(`/interviews/${id}`, { method: 'DELETE' });
    await loadInterviews();
  }

  async function handleMarkCompleted(id: string) {
    await apiFetch(`/interviews/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'COMPLETED' }),
    });

    await loadInterviews();
  }

  const scheduledCount = interviews.filter(
    (item) => item.status === 'SCHEDULED' &&
      item.application?.status !== 'WITHDRAWN'
  ).length;

  const completedCount = interviews.filter(
    (item) => item.status === 'COMPLETED'
  ).length;

  const withdrawnCount = interviews.filter(
    (item) => item.application?.status === 'WITHDRAWN'
  ).length;

  function getStatusStyle(item: any) {
    if (item.application?.status === 'WITHDRAWN') {
      return 'bg-slate-100 text-slate-600 border-slate-200';
    }

    switch (item.status) {
      case 'SCHEDULED':
        return 'bg-indigo-50 text-indigo-700 border-indigo-100';
      case 'COMPLETED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      default:
        return 'bg-red-50 text-red-700 border-red-100';
    }
  }

  function getStatusLabel(item: any) {
    return item.application?.status === 'WITHDRAWN'
      ? 'WITHDRAWN'
      : item.status;
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <main className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 py-9">

        {/* Page Header */}
        <div className="mb-8">
          <Link
            href="/recruiter/dashboard"
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-indigo-600 transition mb-4"
          >
            <span>←</span> Back to Dashboard
          </Link>

          <p className="text-xs font-semibold tracking-[0.12em] uppercase text-indigo-600 mb-2">
            Recruiter Portal
          </p>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Scheduled Interviews
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Coordinate candidate interviews and manage your hiring schedule.
          </p>
        </div>

        {/* Statistics */}
        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Total Interviews
            </p>
            <p className="text-3xl font-bold text-slate-900 mt-3">
              {interviews.length}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              All interview records
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Scheduled
            </p>
            <p className="text-3xl font-bold text-indigo-600 mt-3">
              {scheduledCount}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Upcoming interviews
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Completed
            </p>
            <p className="text-3xl font-bold text-emerald-600 mt-3">
              {completedCount}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Successfully completed
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Withdrawn
            </p>
            <p className="text-3xl font-bold text-slate-700 mt-3">
              {withdrawnCount}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Candidate withdrawals
            </p>
          </div>

        </section>

        {/* Interview List */}
        <section>

          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Interview Schedule
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Review candidate details and interview status.
              </p>
            </div>

            <span className="text-xs font-medium text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-lg">
              {interviews.length} Records
            </span>
          </div>

          {loading ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-sm">
              <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-sm text-slate-500">
                Loading interview records...
              </p>
            </div>
          ) : interviews.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-sm">

              <div className="w-12 h-12 mx-auto rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center mb-4">
                <span className="text-xl text-slate-400">—</span>
              </div>

              <h3 className="text-base font-bold text-slate-900">
                No interviews scheduled
              </h3>

              <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
                Your interview schedule is currently empty. Schedule interviews directly from your job applicants list.
              </p>

              <Link
                href="/recruiter/jobs"
                className="inline-flex mt-5 px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition"
              >
                View Job Listings
              </Link>

            </div>
          ) : (
            <div className="space-y-4">
              {interviews.map((item) => {
                const isWithdrawn =
                  item.application?.status === 'WITHDRAWN';

                return (
                  <article
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 sm:p-6 hover:border-slate-300 hover:shadow-md transition-all"
                  >

                    <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">

                      {/* Candidate Information */}
                      <div className="flex items-start gap-4 min-w-0 flex-1">

                        <div className="w-11 h-11 shrink-0 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                          <span className="text-sm font-bold text-indigo-700">
                            {item.application?.candidate?.fullName
                              ?.split(' ')
                              .map((part: string) => part[0])
                              .slice(0, 2)
                              .join('')
                              .toUpperCase() || 'NA'}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">

                          <div className="flex flex-wrap items-center gap-3">
                            <h3 className="text-base font-bold text-slate-900">
                              {item.application.candidate.fullName}
                            </h3>

                            <span
                              className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide border ${getStatusStyle(item)}`}
                            >
                              {getStatusLabel(item)}
                            </span>
                          </div>

                          <p className="text-sm text-slate-500 mt-1">
                            Position:{' '}
                            <span className="font-semibold text-slate-700">
                              {item.application.job.title}
                            </span>
                          </p>

                          {item.notes && (
                            <div className="mt-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
                              <p className="text-xs font-semibold text-slate-600 mb-1">
                                Interview Notes
                              </p>
                              <p className="text-xs leading-5 text-slate-500 whitespace-pre-wrap">
                                {item.notes}
                              </p>
                            </div>
                          )}

                        </div>
                      </div>

                      {/* Schedule Details */}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4 xl:border-l xl:border-slate-100 xl:pl-6">

                        <div className="min-w-[190px]">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-2">
                            Interview Date & Time
                          </p>

                          <p className="text-sm font-semibold text-slate-800">
                            {new Date(item.scheduledAt).toLocaleDateString(
                              undefined,
                              {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              }
                            )}
                          </p>

                          <p className="text-xs text-slate-500 mt-1">
                            {new Date(item.scheduledAt).toLocaleTimeString(
                              undefined,
                              {
                                hour: '2-digit',
                                minute: '2-digit',
                              }
                            )}
                            {' · '}
                            {item.durationMins} minutes
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-wrap items-center gap-2">

                          {isWithdrawn ? (
                            <span className="text-xs font-semibold text-slate-400">
                              Application Withdrawn
                            </span>
                          ) : item.status === 'SCHEDULED' ? (
                            <>
                              <a
                                href={item.meetingLink}
                                target="_blank"
                                rel="noreferrer"
                                className="px-3.5 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition shadow-sm"
                              >
                                Join Meeting
                              </a>

                              <button
                                type="button"
                                onClick={() => handleMarkCompleted(item.id)}
                                className="px-3.5 py-2 rounded-lg border border-emerald-200 text-emerald-700 text-xs font-semibold hover:bg-emerald-50 transition"
                              >
                                Mark Completed
                              </button>

                              <button
                                type="button"
                                onClick={() => handleCancel(item.id)}
                                className="px-3.5 py-2 rounded-lg border border-red-100 text-red-600 text-xs font-semibold hover:bg-red-50 transition"
                              >
                                Cancel
                              </button>
                            </>
                          ) : null}

                        </div>
                      </div>

                    </div>
                  </article>
                );
              })}
            </div>
          )}

        </section>
      </main>
    </div>
  );
}
