
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/layout/Navbar';

export default function JobDetailPage() {
  const { jobId } = useParams<{ jobId: string }>();
  const router = useRouter();

  const [job, setJob] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [resumes, setResumes] = useState<any[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [coverLetter, setCoverLetter] = useState('');

  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [appliedSuccess, setAppliedSuccess] = useState(false);
  const [applyError, setApplyError] = useState('');

  useEffect(() => {
    if (!jobId) return;

    apiFetch<any>(`/jobs/${jobId}`)
      .then((data) => setJob(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));

    apiFetch<{ user: any }>('/auth/me')
      .then(async (res) => {
        setUser(res.user);

        if (res.user?.role === 'CANDIDATE') {
          const myResumes = await apiFetch<any[]>('/resumes/me');

          setResumes(myResumes);

          const defaultResume =
            myResumes.find((resume) => resume.isDefault) || myResumes[0];

          if (defaultResume) {
            setSelectedResumeId(defaultResume.id);
          }
        }
      })
      .catch(() => {});
  }, [jobId]);

  async function handleApply(e: React.FormEvent) {
    e.preventDefault();

    setApplying(true);
    setApplyError('');

    try {
      await apiFetch('/applications', {
        method: 'POST',
        body: JSON.stringify({
          jobId,
          ...(selectedResumeId ? { resumeId: selectedResumeId } : {}),
          ...(coverLetter.trim()
            ? { coverLetter: coverLetter.trim() }
            : {}),
        }),
      });

      setAppliedSuccess(true);
    } catch (err) {
      setApplyError(
        err instanceof Error ? err.message : 'Failed to apply'
      );
    } finally {
      setApplying(false);
    }
  }

  const candidateSkills: string[] =
    user?.candidateProfile?.skills || [];

  const matchedSkills = (job?.skills || []).filter((skill: string) =>
    user?.role === 'CANDIDATE' &&
    candidateSkills.some(
      (candidateSkill) =>
        candidateSkill.toLowerCase() === skill.toLowerCase()
    )
  );

  function formatJobType(type: string) {
    return type.replace(/_/g, ' ');
  }

  function formatSalary() {
    if (!job?.salaryMin && !job?.salaryMax) {
      return 'Not disclosed';
    }

    const min = job.salaryMin
      ? `₹${job.salaryMin.toLocaleString('en-IN')}`
      : 'Negotiable';

    const max = job.salaryMax
      ? `₹${job.salaryMax.toLocaleString('en-IN')}`
      : 'Negotiable';

    return `${min} – ${max}`;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar user={user} />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="bg-white border border-slate-200 rounded-xl p-8 animate-pulse">
            <div className="h-7 w-2/5 bg-slate-200 rounded" />
            <div className="h-4 w-1/3 bg-slate-100 rounded mt-4" />
            <div className="h-4 w-1/4 bg-slate-100 rounded mt-3" />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-10">
              <div className="lg:col-span-2 space-y-4">
                <div className="h-5 w-1/4 bg-slate-200 rounded" />
                <div className="h-24 bg-slate-100 rounded" />
                <div className="h-5 w-1/4 bg-slate-200 rounded" />
                <div className="h-24 bg-slate-100 rounded" />
              </div>

              <div className="h-64 bg-slate-100 rounded-xl" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar user={user} />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-xl p-10 text-center">
            <h1 className="text-lg font-semibold text-slate-900">
              Job not found
            </h1>

            <p className="text-sm text-slate-500 mt-2">
              This job may have been removed or is no longer available.
            </p>

            <Link
              href="/jobs"
              className="inline-flex items-center mt-6 text-sm font-semibold text-blue-700 hover:text-blue-800"
            >
              &larr; Back to Jobs
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Link href="/jobs" className="hover:text-blue-700 transition-colors">
            Jobs
          </Link>

          <span className="text-slate-300">/</span>

          <span className="text-slate-700 font-medium truncate">
            {job.title}
          </span>
        </div>

        {/* Job Header */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
                  {formatJobType(job.jobType)}
                </span>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    job.status === 'OPEN'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {job.status}
                </span>

                {job.company?.isVerified && (
                  <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                    Verified Company
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {job.title}
              </h1>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mt-3 text-sm">
                <span className="font-semibold text-slate-700">
                  {job.company?.name || 'Company not specified'}
                </span>

                <span className="hidden sm:inline text-slate-300">|</span>

                <span className="text-slate-500">
                  {job.location || 'Location not specified'}
                </span>
              </div>
            </div>

            {/* Salary Summary */}
            <div className="lg:min-w-[230px] lg:text-right lg:border-l lg:border-slate-200 lg:pl-6">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Salary Range
              </p>

              <p className="mt-2 text-xl font-bold text-slate-900">
                {formatSalary()}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Compensation offered for this position
              </p>
            </div>
          </div>

          {job.status === 'OPEN' && user?.role === 'CANDIDATE' && (
            <div className="mt-7 pt-5 border-t border-slate-100">
              <a
                href="#application"
                className="inline-flex items-center justify-center px-6 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
              >
                Apply for this Job
                <span className="ml-2">&darr;</span>
              </a>
            </div>
          )}
        </section>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

          {/* Job Information */}
          <div className="lg:col-span-2 space-y-6">

            {/* Description */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7">
              <h2 className="text-lg font-semibold text-slate-900">
                About the Role
              </h2>

              <div className="mt-4 text-sm text-slate-600 leading-7 whitespace-pre-line">
                {job.description}
              </div>
            </section>

            {/* Requirements */}
            {job.requirements && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7">
                <h2 className="text-lg font-semibold text-slate-900">
                  Requirements
                </h2>

                <div className="mt-4 text-sm text-slate-600 leading-7 whitespace-pre-line">
                  {job.requirements}
                </div>
              </section>
            )}

            {/* Skills */}
            {job.skills?.length > 0 && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                      Required Skills
                    </h2>

                    <p className="text-xs text-slate-500 mt-1">
                      Skills expected for this position
                    </p>
                  </div>

                  {user?.role === 'CANDIDATE' && (
                    <p className="text-xs text-slate-500">
                      {matchedSkills.length} of {job.skills.length} matched
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 mt-5">
                  {job.skills.map((skill: string) => {
                    const isMatched =
                      user?.role === 'CANDIDATE' &&
                      candidateSkills.some(
                        (candidateSkill) =>
                          candidateSkill.toLowerCase() === skill.toLowerCase()
                      );

                    return (
                      <span
                        key={skill}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${
                          isMatched
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {isMatched && (
                          <span className="mr-1.5">✓</span>
                        )}
                        {skill}
                      </span>
                    );
                  })}
                </div>

                {user?.role === 'CANDIDATE' && matchedSkills.length > 0 && (
                  <p className="mt-4 text-xs text-emerald-700">
                    Matched skills are based on the skills listed in your candidate profile.
                  </p>
                )}
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">

            {/* Job Summary */}
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-base font-semibold text-slate-900">
                Job Overview
              </h2>

              <div className="mt-5 space-y-4">
                <div>
                  <p className="text-xs text-slate-400">Employment Type</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {formatJobType(job.jobType)}
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-400">Location</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {job.location || 'Not specified'}
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-400">Company</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {job.company?.name || 'Not specified'}
                  </p>

                  {job.company?.isVerified && (
                    <p className="mt-1 text-xs font-medium text-emerald-700">
                      Verified company
                    </p>
                  )}
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-400">Job Status</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {job.status}
                  </p>
                </div>
              </div>
            </section>

            {/* Application Form */}
            {job.status === 'OPEN' && (
              <section
                id="application"
                className="bg-white border border-slate-200 rounded-xl p-6 scroll-mt-24"
              >
                <h2 className="text-base font-semibold text-slate-900">
                  Apply for this Position
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Submit your application to be considered for this role.
                </p>

                {!user ? (
                  <div className="mt-5 p-4 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="text-sm text-slate-600">
                      Sign in as a candidate to apply for this job.
                    </p>

                    <Link
                      href="/login"
                      className="inline-flex items-center justify-center w-full mt-4 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
                    >
                      Sign In to Apply
                    </Link>
                  </div>
                ) : user.role !== 'CANDIDATE' ? (
                  <p className="mt-5 text-sm text-slate-500">
                    Only candidate accounts can apply for jobs.
                  </p>
                ) : appliedSuccess ? (
                  <div className="mt-5 p-4 rounded-lg bg-emerald-50 border border-emerald-200">
                    <p className="text-sm font-semibold text-emerald-800">
                      Application submitted successfully.
                    </p>

                    <p className="text-xs text-emerald-700 mt-1">
                      Your application has been sent to the employer.
                    </p>

                    <button
                      type="button"
                      onClick={() => router.push('/candidate/applications')}
                      className="mt-4 text-sm font-semibold text-emerald-800 hover:underline"
                    >
                      View My Applications &rarr;
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApply} className="mt-5 space-y-5">

                    {applyError && (
                      <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                        {applyError}
                      </div>
                    )}

                    {/* Resume */}
                    <div>
                      <label
                        htmlFor="resume"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Select Resume
                      </label>

                      {resumes.length === 0 ? (
                        <div className="mt-2 p-3 rounded-lg bg-amber-50 border border-amber-200">
                          <p className="text-xs text-amber-800 leading-5">
                            No resume uploaded yet. You can still apply using
                            your profile information.
                          </p>

                          <Link
                            href="/candidate/resumes"
                            className="inline-block mt-2 text-xs font-semibold text-amber-800 underline"
                          >
                            Upload a Resume
                          </Link>
                        </div>
                      ) : (
                        <select
                          id="resume"
                          value={selectedResumeId}
                          onChange={(e) => setSelectedResumeId(e.target.value)}
                          className="mt-2 w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
                        >
                          {resumes.map((resume) => (
                            <option key={resume.id} value={resume.id}>
                              {resume.fileName}
                              {resume.isDefault ? ' (Default)' : ''}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    {/* Cover Letter */}
                    <div>
                      <label
                        htmlFor="coverLetter"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Cover Letter / Note
                        <span className="ml-1 text-xs font-normal text-slate-400">
                          (Optional)
                        </span>
                      </label>

                      <textarea
                        id="coverLetter"
                        rows={5}
                        placeholder="Briefly explain why you're a good fit for this position..."
                        value={coverLetter}
                        onChange={(e) => setCoverLetter(e.target.value)}
                        className="mt-2 w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none resize-y"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={applying}
                      className="w-full px-5 py-3 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {applying ? 'Submitting Application...' : 'Submit Application'}
                    </button>

                    <p className="text-xs text-center text-slate-400">
                      Please review your resume before submitting.
                    </p>
                  </form>
                )}
              </section>
            )}

            {job.status !== 'OPEN' && (
              <section className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="text-base font-semibold text-slate-900">
                  Applications Closed
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  This position is currently not accepting applications.
                </p>
              </section>
            )}
          </aside>
        </div>

        {/* Back Link */}
        <div className="border-t border-slate-200 pt-5">
          <Link
            href="/candidate/dashboard"
            className="text-sm font-medium text-slate-600 hover:text-blue-700 transition-colors"
          >
            &larr; Back to All Jobs
          </Link>
        </div>

      </main>
    </div>
  );
}
