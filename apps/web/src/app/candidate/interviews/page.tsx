
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

export default function CandidateInterviewsPage() {
  const [interviews, setInterviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadInterviews() {
      try {
        const list = await apiFetch<any[]>('/interviews/candidate/me');
        setInterviews(list);
      } catch (err) {
        console.error(err);
        setError('Unable to load your interviews. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    loadInterviews();
  }, []);

  function formatStatus(status: string, isWithdrawn: boolean) {
    if (isWithdrawn) return 'Withdrawn';

    return status.charAt(0) + status.slice(1).toLowerCase();
  }

  function getStatusStyle(status: string, isWithdrawn: boolean) {
    if (isWithdrawn) {
      return 'bg-slate-100 text-slate-600 border-slate-200';
    }

    switch (status) {
      case 'SCHEDULED':
        return 'bg-blue-50 text-blue-700 border-blue-200';

      case 'COMPLETED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';

      case 'CANCELLED':
        return 'bg-red-50 text-red-700 border-red-200';

      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  }

  const scheduledCount = interviews.filter(
    (item) =>
      item.status === 'SCHEDULED' &&
      item.application?.status !== 'WITHDRAWN'
  ).length;

  const completedCount = interviews.filter(
    (item) => item.status === 'COMPLETED'
  ).length;

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              My Interviews
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage your interview schedule and meeting details.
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
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-sm font-medium text-slate-500">
              Total Interviews
            </p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">
              {interviews.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              All scheduled interview records
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-sm font-medium text-slate-500">
              Upcoming Interviews
            </p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">
              {scheduledCount}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Interviews with scheduled status
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-sm font-medium text-slate-500">
              Completed Interviews
            </p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">
              {completedCount}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Interviews marked as completed
            </p>
          </div>
        </div>

        {/* Interview List */}
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">

          <div className="px-5 sm:px-6 py-5 border-b border-slate-200">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Interview Schedule
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Your interview appointments and their current status.
                </p>
              </div>

              <span className="text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full">
                {interviews.length} Total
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
                Loading your interviews...
              </p>
            </div>
          ) : interviews.length === 0 ? (
            <div className="px-6 py-20 text-center">
              <div className="mx-auto w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center">
                <span className="text-xl font-semibold text-slate-400">0</span>
              </div>

              <h3 className="mt-5 text-base font-semibold text-slate-900">
                No interviews scheduled
              </h3>

              <p className="mt-2 text-sm text-slate-500 max-w-sm mx-auto">
                You don't have any interviews scheduled yet. Keep applying
                to available opportunities and check back for updates.
              </p>

              <Link
                href="/jobs"
                className="inline-flex items-center mt-6 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Explore Jobs
                <span className="ml-2">&rarr;</span>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {interviews.map((item) => {
                const isWithdrawn =
                  item.application?.status === 'WITHDRAWN';

                const isScheduled = item.status === 'SCHEDULED';

                const scheduledDate = new Date(item.scheduledAt);

                return (
                  <div
                    key={item.id}
                    className="px-5 sm:px-6 py-5 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">

                      {/* Interview Information */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-base font-semibold text-slate-900">
                            {item.application?.job?.title || 'Interview'}
                          </h3>

                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-semibold ${getStatusStyle(
                              item.status,
                              isWithdrawn
                            )}`}
                          >
                            {formatStatus(item.status, isWithdrawn)}
                          </span>
                        </div>

                        <p className="mt-1.5 text-sm font-medium text-slate-600">
                          {item.application?.job?.company?.name ||
                            'Company not specified'}
                        </p>

                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">

                          <div>
                            <p className="text-xs font-medium text-slate-400">
                              Interview Date
                            </p>
                            <p className="mt-1 text-sm text-slate-700">
                              {scheduledDate.toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                              })}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-medium text-slate-400">
                              Interview Time
                            </p>
                            <p className="mt-1 text-sm text-slate-700">
                              {scheduledDate.toLocaleTimeString('en-IN', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-medium text-slate-400">
                              Duration
                            </p>
                            <p className="mt-1 text-sm text-slate-700">
                              {item.durationMins} minutes
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-medium text-slate-400">
                              Location
                            </p>
                            <p className="mt-1 text-sm text-slate-700">
                              {item.application?.job?.location ||
                                'Not specified'}
                            </p>
                          </div>
                        </div>

                        {item.notes && (
                          <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-100">
                            <p className="text-xs font-semibold text-slate-500">
                              Interview Notes
                            </p>
                            <p className="mt-1 text-sm text-slate-600 whitespace-pre-wrap">
                              {item.notes}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center lg:justify-end">
                        {isWithdrawn ? (
                          <span className="text-xs font-medium text-slate-400">
                            Application withdrawn
                          </span>
                        ) : isScheduled && item.meetingLink ? (
                          <a
                            href={item.meetingLink}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
                          >
                            Join Meeting
                            <span className="ml-2">&rarr;</span>
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <p className="text-xs text-slate-400 text-center">
          Interview schedules and meeting details are provided by employers.
        </p>

      </main>
    </div>
  );
}
