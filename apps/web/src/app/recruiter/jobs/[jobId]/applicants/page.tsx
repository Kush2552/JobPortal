'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export default function JobApplicantsPage() {
  const { jobId } = useParams<{ jobId: string }>();
  const [user, setUser] = useState<any>(null);
  const [job, setJob] = useState<any>(null);
  const [applicants, setApplicants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Schedule Interview inline form state
  const [schedulingForId, setSchedulingForId] = useState<string | null>(null);
  const [interviewForm, setInterviewForm] = useState({
    scheduledAt: '',
    durationMins: '30',
    meetingLink: 'https://google.com',
    notes: '',
  });
  const [savingInterview, setSavingInterview] = useState(false);

  async function loadData() {
    if (!jobId) return;
    try {
      const [meRes, jobData, appList] = await Promise.all([
        apiFetch<{ user: any }>('/auth/me'),
        apiFetch<any>(`/jobs/${jobId}`),
        apiFetch<any[]>(`/jobs/${jobId}/applications`),
      ]);
      setUser(meRes.user);
      setJob(jobData);
      setApplicants(appList);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [jobId]);

  async function handleStatusChange(applicationId: string, status: string) {
    await apiFetch(`/applications/${applicationId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await loadData();
  }

  async function handleScheduleInterview(e: React.FormEvent, applicationId: string) {
    e.preventDefault();
    setSavingInterview(true);
    try {
      await apiFetch(`/applications/${applicationId}/interviews`, {
        method: 'POST',
        body: JSON.stringify({
          scheduledAt: new Date(interviewForm.scheduledAt).toISOString(),
          durationMins: Number(interviewForm.durationMins),
          meetingLink: interviewForm.meetingLink,
          ...(interviewForm.notes.trim() ? { notes: interviewForm.notes.trim() } : {}),
        }),
      });
      setSchedulingForId(null);
      setInterviewForm({
        scheduledAt: '',
        durationMins: '30',
        meetingLink: 'https://google.com',
        notes: '',
      });
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to schedule interview');
    } finally {
      setSavingInterview(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Applicants — {job?.title || 'Job'}
            </h1>
            <p className="text-sm text-slate-500">
              Ranked by AI Match Score • Review profiles, update stages, and schedule interviews
            </p>
          </div>
          <Link
            href="/recruiter/jobs"
            className="text-sm font-medium text-indigo-600 hover:underline"
          >
            &larr; Back to My Jobs
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm divide-y divide-slate-200">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">Loading applicants...</div>
          ) : applicants.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No candidates have applied to this job yet.
            </div>
          ) : (
            applicants.map((app) => (
              <div key={app.id} className="p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-lg font-bold text-slate-900">{app.candidate.fullName}</h2>
                      {app.aiScore !== null && app.aiScore !== undefined && (
                        <span
                          className={`px-2.5 py-0.5 text-xs font-bold rounded-full ${
                            app.aiScore >= 70
                              ? 'bg-emerald-100 text-emerald-800'
                              : app.aiScore >= 40
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          AI Match: {app.aiScore}%
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600">
                      {app.candidate.headline || app.candidate.user.email}
                      {app.candidate.location ? ` • ${app.candidate.location}` : ''}
                    </p>
                    {app.candidate.skills?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {app.candidate.skills.map((s: string) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 text-xs rounded bg-slate-100 text-slate-700"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {app.status !== 'WITHDRAWN' && app.status !== 'REJECTED' && (
                      <button
                        type="button"
                        onClick={() =>
                          setSchedulingForId(schedulingForId === app.id ? null : app.id)
                        }
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
                      >
                        {schedulingForId === app.id ? 'Cancel' : '+ Schedule Interview'}
                      </button>
                    )}

                    <select
                      value={app.status}
                      onChange={(e) => handleStatusChange(app.id, e.target.value)}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-medium bg-white text-slate-900"
                    >
                      <option value="APPLIED">Applied</option>
                      <option value="SHORTLISTED">Shortlisted</option>
                      <option value="INTERVIEW_SCHEDULED">Interview Scheduled</option>
                      <option value="REJECTED">Rejected</option>
                      <option value="HIRED">Hired</option>
                    </select>
                  </div>
                </div>

                {/* Inline Schedule Interview Form */}
                {schedulingForId === app.id && (
                  <form
                    onSubmit={(e) => handleScheduleInterview(e, app.id)}
                    className="bg-indigo-50/60 p-4 rounded-xl border border-indigo-200 grid sm:grid-cols-2 gap-3"
                  >
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Date & Time
                      </label>
                      <input
                        type="datetime-local"
                        required
                        value={interviewForm.scheduledAt}
                        onChange={(e) =>
                          setInterviewForm({ ...interviewForm, scheduledAt: e.target.value })
                        }
                        className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Duration (Minutes)
                      </label>
                      <input
                        type="number"
                        min={10}
                        required
                        value={interviewForm.durationMins}
                        onChange={(e) =>
                          setInterviewForm({ ...interviewForm, durationMins: e.target.value })
                        }
                        className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700">
                        Meeting Link (Google Meet / Zoom)
                      </label>
                      <input
                        type="url"
                        required
                        value={interviewForm.meetingLink}
                        onChange={(e) =>
                          setInterviewForm({ ...interviewForm, meetingLink: e.target.value })
                        }
                        className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700">
                        Notes / Instructions (Optional)
                      </label>
                                            <input
                        type="text"
                        placeholder="e.g., Technical round with lead engineer"
                        value={interviewForm.notes}
                        onChange={(e) =>
                          setInterviewForm({ ...interviewForm, notes: e.target.value })
                        }
                        className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <button
                        type="submit"
                        disabled={savingInterview}
                        className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 disabled:opacity-50"
                      >
                        {savingInterview ? 'Scheduling...' : 'Confirm Interview'}
                      </button>
                    </div>
                  </form>
                )}

                {app.coverLetter && (
                  <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg border">
                    <strong>Cover Letter:</strong> {app.coverLetter}
                  </p>
                )}

                <div className="flex items-center gap-4 text-sm pt-1">
                  {app.resume && (
                    <a
                      href={`${API_URL}/resumes/${app.resume.id}/download`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 font-semibold hover:underline"
                    >
                      Download Resume ({app.resume.fileName})
                    </a>
                  )}
                  <span className="text-xs text-slate-400">
                    Applied {new Date(app.appliedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

