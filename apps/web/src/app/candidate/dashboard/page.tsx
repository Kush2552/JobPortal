'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { Badge } from '@/components/ui/Badge';
import CandidateBackground from '@/components/candidate/CandidateBackground';

const PAGE_SIZE = 6;

const dashboardItems = [
  {
    title: 'My Profile',
    description: 'Personal information, skills and education',
    href: '/candidate/profile',
    action: 'View Profile',
  },
  {
    title: 'My Resumes',
    description: 'Manage your uploaded resumes',
    href: '/candidate/resumes',
    action: 'Manage Resumes',
  },
  {
    title: 'My Applications',
    description: 'Track your submitted applications',
    href: '/candidate/applications',
    action: 'View Applications',
  },
  {
    title: 'My Interviews',
    description: 'Check your interview schedule',
    href: '/candidate/interviews',
    action: 'View Interviews',
  },
];

export default function CandidateDashboard() {
  const [user, setUser] = useState<any>(null);

  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    apiFetch<{ user: any }>('/auth/me')
      .then((res) => setUser(res.user))
      .catch((err) => console.error(err));
  }, []);

  async function fetchJobs(overrideClear = false) {
    setLoading(true);

    try {
      const params = new URLSearchParams();

      if (!overrideClear) {
        if (search.trim()) params.set('search', search.trim());
        if (location.trim()) params.set('location', location.trim());
        if (jobType) params.set('jobType', jobType);
      }

      const query = params.toString()
        ? `?${params.toString()}`
        : '';

      const data = await apiFetch<any[]>(`/jobs${query}`);

      setJobs(data);
      setPage(1);
    } catch (err) {
      console.error(err);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchJobs();
  }, []);

  function handleReset() {
    setSearch('');
    setLocation('');
    setJobType('');
    fetchJobs(true);
  }

  const totalPages = Math.max(1, Math.ceil(jobs.length / PAGE_SIZE));

  const paginatedJobs = jobs.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const hasActiveFilters = Boolean(
    search.trim() || location.trim() || jobType
  );

  const name =
    user?.candidateProfile?.fullName || 'Candidate';

  const firstName = name.split(' ')[0];

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-9">

        {/* Welcome Header */}
        <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-blue-700 mb-1">
              Candidate Dashboard
            </p>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Welcome back, {firstName}
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Find opportunities, manage your applications and move your career forward.
            </p>
          </div>
        </section>

        {/* Candidate Shortcuts */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Your Workspace
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Quick access to your candidate account
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {dashboardItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group bg-white border border-slate-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-sm transition-all duration-200"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                    {item.title}
                  </h3>

                  <span className="text-slate-300 group-hover:text-blue-600 transition-colors">
                    &rarr;
                  </span>
                </div>

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  {item.description}
                </p>

                <p className="mt-4 text-xs font-semibold text-blue-700">
                  {item.action}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Job Search */}
        <section className="space-y-5">

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-blue-700">
                Explore Opportunities
              </p>

              <h2 className="text-xl font-bold text-slate-900 mt-1">
                Find Your Next Job
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Discover open positions that match your interests and skills.
              </p>
            </div>

            <div className="text-sm text-slate-500">
              {loading
                ? 'Searching opportunities...'
                : `${jobs.length} positions found`}
            </div>
          </div>

          {/* Search Panel */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchJobs();
            }}
            className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-sm"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">

              <div>
                <label
                  htmlFor="job-search"
                  className="block text-xs font-semibold text-slate-600 mb-2"
                >
                  Keywords
                </label>

                <input
                  id="job-search"
                  type="text"
                  placeholder="Job title or company"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none transition"
                />
              </div>

              <div>
                <label
                  htmlFor="job-location"
                  className="block text-xs font-semibold text-slate-600 mb-2"
                >
                  Location
                </label>

                <input
                  id="job-location"
                  type="text"
                  placeholder="City or location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none transition"
                />
              </div>

              <div>
                <label
                  htmlFor="job-type"
                  className="block text-xs font-semibold text-slate-600 mb-2"
                >
                  Employment Type
                </label>

                <select
                  id="job-type"
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none transition"
                >
                  <option value="">All Job Types</option>
                  <option value="FULL_TIME">Full Time</option>
                  <option value="PART_TIME">Part Time</option>
                  <option value="CONTRACT">Contract</option>
                  <option value="INTERNSHIP">Internship</option>
                  <option value="REMOTE">Remote</option>
                </select>
              </div>

              <div className="flex items-end gap-2">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-colors"
                >
                  Search Jobs
                </button>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </form>

          {/* Job Results Header */}
          <div className="flex items-center justify-between pt-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                {hasActiveFilters ? 'Search Results' : 'Latest Opportunities'}
              </h3>

              <p className="text-xs text-slate-500 mt-1">
                {loading
                  ? 'Finding relevant jobs...'
                  : `Showing ${paginatedJobs.length} of ${jobs.length} positions`}
              </p>
            </div>
          </div>

          {/* Job Results */}
          {loading ? (
            <CardSkeleton count={3} />
          ) : paginatedJobs.length === 0 ? (
            <div className="bg-white p-12 rounded-xl border border-slate-200 text-center">
              <h3 className="text-base font-semibold text-slate-900">
                No matching jobs found
              </h3>

              <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
                We couldn't find any open positions matching your search.
                Try different keywords or broaden your filters.
              </p>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-5 px-4 py-2 rounded-lg bg-blue-50 text-blue-700 text-sm font-semibold hover:bg-blue-100 transition-colors"
                >
                  Clear Search Filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {paginatedJobs.map((job) => (
                  <article
                    key={job.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 hover:border-blue-200 hover:shadow-sm transition-all duration-200"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

                      {/* Job Details */}
                      <div className="min-w-0 flex-1 space-y-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <Link
                            href={`/jobs/${job.id}`}
                            className="text-base sm:text-lg font-semibold text-slate-900 hover:text-blue-700 transition-colors"
                          >
                            {job.title}
                          </Link>

                          <Badge variant="indigo">
                            {job.jobType.replace(/_/g, ' ')}
                          </Badge>

                          {job.company?.isVerified && (
                            <Badge variant="emerald">
                              Verified
                            </Badge>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                          <span className="font-medium text-slate-700">
                            {job.company?.name || 'Company not specified'}
                          </span>

                          <span className="hidden sm:inline text-slate-300">
                            |
                          </span>

                          <span className="text-slate-500">
                            {job.location || 'Location not specified'}
                          </span>
                        </div>

                        {job.skills?.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {job.skills.map((skill: string) => (
                              <span
                                key={skill}
                                className="px-2.5 py-1 text-xs font-medium rounded-md bg-slate-50 border border-slate-200 text-slate-600"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Salary and Action */}
                      <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between lg:justify-center gap-4 lg:min-w-[180px]">
                        <div className="lg:text-right">
                          <p className="text-xs text-slate-400 mb-1">
                            Salary Range
                          </p>

                          {(job.salaryMin || job.salaryMax) ? (
                            <p className="text-sm font-semibold text-slate-900">
                              {job.salaryMin
                                ? `₹${job.salaryMin.toLocaleString('en-IN')}`
                                : 'Negotiable'}
                              {' – '}
                              {job.salaryMax
                                ? `₹${job.salaryMax.toLocaleString('en-IN')}`
                                : 'Negotiable'}
                            </p>
                          ) : (
                            <p className="text-sm text-slate-500">
                              Not disclosed
                            </p>
                          )}
                        </div>

                        <Link
                          href={`/jobs/${job.id}`}
                          className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap"
                        >
                          View Details
                          <span className="ml-2">&rarr;</span>
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-slate-200 pt-5">
                  <p className="text-xs text-slate-500">
                    Showing page{' '}
                    <span className="font-semibold text-slate-700">{page}</span>
                    {' '}of{' '}
                    <span className="font-semibold text-slate-700">{totalPages}</span>
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={page === 1}
                      onClick={() => setPage((current) => current - 1)}
                      className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      &larr; Previous
                    </button>

                    <button
                      type="button"
                      disabled={page === totalPages}
                      onClick={() => setPage((current) => current + 1)}
                      className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      Next &rarr;
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}
