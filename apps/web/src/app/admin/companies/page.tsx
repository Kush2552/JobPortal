
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

export default function AdminCompaniesPage() {
  const [user, setUser] = useState<any>(null);
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadCompanies() {
    try {
      const [meRes, list] = await Promise.all([
        apiFetch<{ user: any }>('/auth/me'),
        apiFetch<any[]>('/admin/companies'),
      ]);

      setUser(meRes.user);
      setCompanies(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCompanies();
  }, []);

  async function toggleVerify(id: string, currentVerified: boolean) {
    await apiFetch(`/admin/companies/${id}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ isVerified: !currentVerified }),
    });

    await loadCompanies();
  }

  const verifiedCount = companies.filter((c) => c.isVerified).length;
  const unverifiedCount = companies.length - verifiedCount;

  const summary = [
    { label: 'Total Companies', value: companies.length },
    { label: 'Verified', value: verifiedCount },
    { label: 'Awaiting Verification', value: unverifiedCount },
  ];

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
              Company Management
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Review registered organizations and manage company verification.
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
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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

        {/* Company Listings */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-900">
              Registered Companies
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Review company details and manage verification status.
            </p>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm text-slate-500 mt-3">
                Loading companies...
              </p>
            </div>
          ) : companies.length === 0 ? (
            <div className="p-12 text-center">
              <h3 className="font-semibold text-slate-900">
                No companies registered
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Registered employer organizations will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {companies.map((company) => (
                <div
                  key={company.id}
                  className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 hover:bg-slate-50/50 transition"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="w-12 h-12 shrink-0 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                      <span className="text-lg font-bold text-indigo-600">
                        {company.name?.charAt(0)?.toUpperCase() || 'C'}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-base font-semibold text-slate-900">
                          {company.name}
                        </h3>

                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          company.isVerified
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            company.isVerified ? 'bg-emerald-500' : 'bg-amber-500'
                          }`} />
                          {company.isVerified ? 'Verified' : 'Unverified'}
                        </span>
                      </div>

                      <p className="text-sm text-slate-500 mt-1">
                        {company.location || 'Location not specified'}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 text-xs text-slate-500">
                        <span>
                          {company._count?.jobs ?? 0} Job Listings
                        </span>
                        <span>
                          {company._count?.recruiters ?? 0} Recruiters
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleVerify(company.id, company.isVerified)}
                    className={`w-full lg:w-auto px-4 py-2.5 rounded-lg text-sm font-semibold transition ${
                      company.isVerified
                        ? 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'
                    }`}
                  >
                    {company.isVerified ? 'Revoke Verification' : 'Verify Company'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
