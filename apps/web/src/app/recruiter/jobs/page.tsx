
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

export default function RecruiterJobsPage() {
  const [user, setUser] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: '',
    location: '',
    jobType: 'FULL_TIME',
    salaryMin: '',
    salaryMax: '',
    description: '',
    requirements: '',
    skillsInput: '',
  });

  async function loadJobs() {
    try {
      const [meRes, jobList] = await Promise.all([
        apiFetch<{ user: any }>('/auth/me'),
        apiFetch<any[]>('/jobs/recruiter/me'),
      ]);
      setUser(meRes.user);
      setJobs(jobList);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    loadJobs();
  }, []);

  async function handleCreateJob(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const skills = form.skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await apiFetch('/jobs', {
        method: 'POST',
        body: JSON.stringify({
          title: form.title,
          location: form.location,
          jobType: form.jobType,
          description: form.description,
          requirements: form.requirements || undefined,
          salaryMin: form.salaryMin ? Number(form.salaryMin) : undefined,
          salaryMax: form.salaryMax ? Number(form.salaryMax) : undefined,
          skills,
        }),
      });

      setForm({
        title: '',
        location: '',
        jobType: 'FULL_TIME',
        salaryMin: '',
        salaryMax: '',
        description: '',
        requirements: '',
        skillsInput: '',
      });

      setShowForm(false);
      await loadJobs();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to create job');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCloseJob(id: string) {
    await apiFetch(`/jobs/${id}/close`, { method: 'PATCH' });
    await loadJobs();
  }

  async function handleDeleteJob(id: string) {
    if (!confirm('Archive this job listing?')) return;
    await apiFetch(`/jobs/${id}`, { method: 'DELETE' });
    await loadJobs();
  }

  const openJobs = jobs.filter((job) => job.status === 'OPEN').length;
  const closedJobs = jobs.length - openJobs;

  const inputClass =
    'mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';

  const labelClass = 'block text-sm font-medium text-slate-700';

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <main className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 py-9">

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-8">
          <div>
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
              My Job Listings
            </h1>

            <p className="text-sm text-slate-500 mt-2">
              Create, monitor and manage your organization's job openings.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition shadow-sm"
          >
            {showForm ? (
              'Cancel'
            ) : (
              <>
                <span className="text-lg leading-none">+</span>
                Post New Job
              </>
            )}
          </button>
        </div>

        {/* Overview Stats */}
        <section className="grid sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Total Listings
            </p>
            <p className="text-3xl font-bold text-slate-900 mt-3">
              {jobs.length}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              All your job postings
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Active Listings
            </p>
            <p className="text-3xl font-bold text-emerald-600 mt-3">
              {openJobs}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Currently accepting applications
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Closed Listings
            </p>
            <p className="text-3xl font-bold text-slate-700 mt-3">
              {closedJobs}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              No longer accepting applications
            </p>
          </div>
        </section>

        {/* Create Job Form */}
        {showForm && (
          <section className="bg-white border border-slate-200 rounded-2xl shadow-sm mb-8 overflow-hidden">

            <div className="px-6 sm:px-8 py-5 border-b border-slate-100 bg-slate-50/60">
              <h2 className="text-lg font-bold text-slate-900">
                Create Job Listing
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Provide the details candidates need to understand this opportunity.
              </p>
            </div>

            <form onSubmit={handleCreateJob} className="p-6 sm:p-8 space-y-7">

              {/* Basic Information */}
              <div>
                <div className="mb-4">
                  <h3 className="text-sm font-bold text-slate-900">
                    Basic Information
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Enter the position and employment details.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className={labelClass}>Job Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Senior Frontend Engineer"
                      value={form.title}
                      onChange={(e) =>
                        setForm({ ...form, title: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Location *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Vadodara / Remote"
                      value={form.location}
                      onChange={(e) =>
                        setForm({ ...form, location: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Employment Type *</label>
                    <select
                      value={form.jobType}
                      onChange={(e) =>
                        setForm({ ...form, jobType: e.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="FULL_TIME">Full Time</option>
                      <option value="PART_TIME">Part Time</option>
                      <option value="CONTRACT">Contract</option>
                      <option value="INTERNSHIP">Internship</option>
                      <option value="REMOTE">Remote</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Required Skills
                    </label>
                    <input
                      type="text"
                      placeholder="React, Next.js, TypeScript"
                      value={form.skillsInput}
                      onChange={(e) =>
                        setForm({ ...form, skillsInput: e.target.value })
                      }
                      className={inputClass}
                    />
                    <p className="text-xs text-slate-400 mt-1.5">
                      Separate multiple skills using commas.
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100" />

              {/* Salary */}
              <div>
                <div className="mb-4">
                  <h3 className="text-sm font-bold text-slate-900">
                    Compensation
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Specify the annual salary range, if applicable.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className={labelClass}>
                      Minimum Salary (Annual)
                    </label>
                    <input
                      type="number"
                      min="0"
                      placeholder="e.g. 600000"
                      value={form.salaryMin}
                      onChange={(e) =>
                        setForm({ ...form, salaryMin: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Maximum Salary (Annual)
                    </label>
                    <input
                      type="number"
                      min="0"
                      placeholder="e.g. 1200000"
                      value={form.salaryMax}
                      onChange={(e) =>
                        setForm({ ...form, salaryMax: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100" />

              {/* Job Description */}
              <div>
                <div className="mb-4">
                  <h3 className="text-sm font-bold text-slate-900">
                    Job Description
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Describe the role and the qualifications expected.
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>
                      Description *
                    </label>
                    <textarea
                      rows={5}
                      required
                      placeholder="Describe responsibilities, team structure and technologies..."
                      value={form.description}
                      onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                      }
                      className={`${inputClass} resize-y`}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Requirements
                    </label>
                    <textarea
                      rows={4}
                      placeholder="List experience, qualifications and preferred skills..."
                      value={form.requirements}
                      onChange={(e) =>
                        setForm({ ...form, requirements: e.target.value })
                      }
                      className={`${inputClass} resize-y`}
                    />
                    <p className="text-xs text-slate-400 mt-1.5">
                      Optional. Add any additional candidate requirements.
                    </p>
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="border-t border-slate-100 pt-5 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="text-xs text-slate-400">
                  Fields marked with * are required.
                </p>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-sm"
                  >
                    {submitting ? 'Publishing...' : 'Publish Job'}
                  </button>
                </div>
              </div>
            </form>
          </section>
        )}

        {/* Job Listings */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Your Job Listings
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Review and manage your published positions.
              </p>
            </div>

            <span className="text-xs font-medium text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-lg">
              {jobs.length} {jobs.length === 1 ? 'Listing' : 'Listings'}
            </span>
          </div>

          {jobs.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-12 text-center">
              <div className="w-12 h-12 mx-auto rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center mb-4">
                <span className="text-xl text-slate-400">+</span>
              </div>

              <h3 className="text-base font-bold text-slate-900">
                No job listings yet
              </h3>

              <p className="text-sm text-slate-500 mt-2 max-w-sm mx-auto">
                You haven't published any positions. Create your first job listing to start receiving applications.
              </p>

              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="mt-5 px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition"
              >
                Post Your First Job
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                <article
                  key={job.id}
                  className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 sm:p-6 hover:border-slate-300 hover:shadow-md transition-all"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">

                    {/* Job Information */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-base sm:text-lg font-bold text-slate-900">
                          {job.title}
                        </h3>

                        <span
                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide border ${
                            job.status === 'OPEN'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {job.status}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 text-xs text-slate-500">
                        <span>{job.location}</span>
                        <span className="hidden sm:inline text-slate-300">|</span>
                        <span>
                          {job.jobType.replace('_', ' ')}
                        </span>
                        <span className="hidden sm:inline text-slate-300">|</span>
                        <span>
                          {job._count?.applications ?? 0} Applicants
                        </span>
                      </div>
                    </div>

                    {/* Job Actions */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      <Link
                        href={`/recruiter/jobs/${job.id}/applicants`}
                        className="px-3.5 py-2 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 transition"
                      >
                        Applicants ({job._count?.applications ?? 0})
                      </Link>

                      {job.status === 'OPEN' && (
                        <button
                          type="button"
                          onClick={() => handleCloseJob(job.id)}
                          className="px-3.5 py-2 rounded-lg border border-amber-200 text-amber-700 text-xs font-semibold hover:bg-amber-50 transition"
                        >
                          Close Job
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteJob(job.id)}
                        className="px-3.5 py-2 rounded-lg border border-red-100 text-red-600 text-xs font-semibold hover:bg-red-50 transition"
                      >
                        Archive
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
