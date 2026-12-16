'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/layout/Navbar';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { Badge } from '@/components/ui/Badge';

const PAGE_SIZE = 6;

export default function BrowseJobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('');
  const [page, setPage] = useState(1);

  async function fetchJobs(overrideClear = false) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (!overrideClear) {
        if (search.trim()) params.set('search', search.trim());
        if (location.trim()) params.set('location', location.trim());
        if (jobType) params.set('jobType', jobType);
      }

      const query = params.toString() ? `?${params.toString()}` : '';
      const data = await apiFetch<any[]>(`/jobs${query}`);
      setJobs(data);
      setPage(1);
    } catch (err) {
      console.error(err);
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
  const paginatedJobs = jobs.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const hasActiveFilters = Boolean(search || location || jobType);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Explore Open Jobs</h1>
            <p className="text-sm text-slate-500 mt-1">
              {loading ? 'Searching opportunities...' : `${jobs.length} open positions available`}
            </p>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Reset all filters
            </button>
          )}
        </div>

        {/* Search & Filter Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchJobs();
          }}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm grid sm:grid-cols-4 gap-3"
        >
          <input
            type="text"
            placeholder="Job title, keyword, or company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
          <input
            type="text"
            placeholder="Location (e.g., Vadodara)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
          <select
            value={jobType}
            onChange={(e) => setJobType(e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          >
            <option value="">All Job Types</option>
            <option value="FULL_TIME">Full Time</option>
            <option value="PART_TIME">Part Time</option>
            <option value="CONTRACT">Contract</option>
            <option value="INTERNSHIP">Internship</option>
            <option value="REMOTE">Remote</option>
          </select>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition"
          >
            Search Jobs
          </button>
        </form>

        {/* Results */}
        {loading ? (
          <CardSkeleton count={3} />
        ) : paginatedJobs.length === 0 ? (
          <div className="bg-white p-12 rounded-xl border border-slate-200 text-center space-y-3">
            <p className="text-base font-semibold text-slate-800">No matching open jobs found</p>
            <p className="text-sm text-slate-500">
              Try broadening your search keywords or resetting active filters.
            </p>
            {hasActiveFilters && (
              <button
                onClick={handleReset}
                className="px-4 py-2 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid gap-4">
              {paginatedJobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-white p-6 rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-sm transition flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <Link
                        href={`/jobs/${job.id}`}
                        className="text-lg font-bold text-slate-900 hover:text-indigo-600"
                      >
                        {job.title}
                      </Link>
                      <Badge variant="indigo">{job.jobType.replace('_', ' ')}</Badge>
                      {job.company?.isVerified && <Badge variant="emerald">Verified</Badge>}
                    </div>
                    <p className="text-sm font-medium text-slate-700">
                      {job.company?.name} • <span className="text-slate-500">{job.location}</span>
                    </p>
                    {job.skills?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {job.skills.map((skill: string) => (
                          <span
                            key={skill}
                            className="px-2.5 py-0.5 text-xs rounded-md bg-slate-100 text-slate-700"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="text-right space-y-2">
                    {(job.salaryMin || job.salaryMax) && (
                      <p className="text-sm font-semibold text-slate-900">
                        ₹{job.salaryMin?.toLocaleString() || '0'} – ₹
                        {job.salaryMax?.toLocaleString() || 'Negotiable'}
                      </p>
                    )}
                    <Link
                      href={`/jobs/${job.id}`}
                      className="inline-block px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-2">
                <p className="text-xs text-slate-500">
                  Page {page} of {totalPages}
                </p>
                <div className="flex gap-2">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                    className="px-3 py-1.5 rounded-lg border bg-white text-xs font-semibold disabled:opacity-40"
                  >
                    &larr; Previous
                  </button>
                  <button
                    disabled={page === totalPages}
                    onClick={() => setPage(page + 1)}
                    className="px-3 py-1.5 rounded-lg border bg-white text-xs font-semibold disabled:opacity-40"
                  >
                    Next &rarr;
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
