
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

export default function RecruiterCompanyPage() {
  const [user, setUser] = useState<any>(null);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Recruiter fields
  const [fullName, setFullName] = useState('');
  const [title, setTitle] = useState('');

  // Company fields
  const [companyName, setCompanyName] = useState('');
  const [website, setWebsite] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');

  async function loadData() {
    try {
      const [meRes, recRes] = await Promise.all([
        apiFetch<{ user: any }>('/auth/me'),
        apiFetch<any>('/recruiters/me'),
      ]);

      setUser(meRes.user);
      setFullName(recRes.fullName || '');
      setTitle(recRes.title || '');

      if (recRes.company) {
        setCompanyId(recRes.company.id);
        setIsVerified(recRes.company.isVerified);
        setCompanyName(recRes.company.name || '');
        setWebsite(recRes.company.website || '');
        setLocation(recRes.company.location || '');
        setDescription(recRes.company.description || '');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');

    try {
      await apiFetch('/recruiters/me', {
        method: 'PATCH',
        body: JSON.stringify({ fullName, title }),
      });

      const companyPayload = {
        name: companyName,
        description,
        location,
        ...(website.trim() ? { website: website.trim() } : {}),
      };

      if (companyId) {
        await apiFetch(`/companies/${companyId}`, {
          method: 'PATCH',
          body: JSON.stringify(companyPayload),
        });
      } else {
        const created = await apiFetch<any>('/companies', {
          method: 'POST',
          body: JSON.stringify(companyPayload),
        });

        setCompanyId(created.id);
      }

      setMessage('Recruiter and Company profiles saved!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    'mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';

  const labelClass = 'block text-sm font-medium text-slate-700';

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f7fb] flex items-center justify-center">
        <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm text-center">
          <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-slate-500">
            Loading organization details...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <main className="max-w-[1100px] mx-auto px-5 sm:px-8 lg:px-10 py-9">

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
            Organization & Recruiter Profile
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Manage your professional details and organization information.
          </p>
        </div>

        {/* Company Verification */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 sm:p-6 mb-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">
                Organization Verification
              </p>

              <h2 className="text-lg font-bold text-slate-900">
                {companyName || 'Your Organization'}
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                {isVerified
                  ? 'Your organization has been verified by the administrator.'
                  : 'Your organization is awaiting administrator verification.'}
              </p>
            </div>

            {companyId && (
              <span
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border whitespace-nowrap ${
                  isVerified
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                    : 'bg-amber-50 text-amber-700 border-amber-100'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isVerified ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                />
                {isVerified ? 'Verified Organization' : 'Pending Verification'}
              </span>
            )}
          </div>

          {!companyId && (
            <p className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-400">
              Complete and save your company information to register your organization.
            </p>
          )}
        </section>

        {/* Main Form */}
        <form onSubmit={handleSave} className="space-y-7">

          {/* Notifications */}
          {message && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <p className="text-sm font-medium text-emerald-800">
                {message}
              </p>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
              <p className="text-sm font-medium text-red-700">
                {error}
              </p>
            </div>
          )}

          {/* Recruiter Information */}
          <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">

            <div className="px-6 sm:px-8 py-5 border-b border-slate-100 bg-slate-50/60">
              <h2 className="text-base font-bold text-slate-900">
                Recruiter Information
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Your personal details and professional designation.
              </p>
            </div>

            <div className="p-6 sm:p-8">
              <div className="grid sm:grid-cols-2 gap-5">

                <div>
                  <label className={labelClass}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Professional Job Title
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Senior Talent Acquisition Lead"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className={inputClass}
                  />
                </div>

              </div>
            </div>
          </section>

          {/* Company Information */}
          <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">

            <div className="px-6 sm:px-8 py-5 border-b border-slate-100 bg-slate-50/60">
              <h2 className="text-base font-bold text-slate-900">
                Company Information
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Details displayed on your public company profile.
              </p>
            </div>

            <div className="p-6 sm:p-8 space-y-5">

              <div className="grid sm:grid-cols-2 gap-5">

                <div>
                  <label className={labelClass}>
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Enter company name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Headquarters Location
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Vadodara, Gujarat"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className={inputClass}
                  />
                </div>

              </div>

              <div>
                <label className={labelClass}>
                  Company Website
                </label>
                <input
                  type="url"
                  placeholder="https://yourcompany.com"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className={inputClass}
                />
                <p className="text-xs text-slate-400 mt-1.5">
                  Provide your organization's official website.
                </p>
              </div>

              <div>
                <label className={labelClass}>
                  About the Company
                </label>
                <textarea
                  rows={5}
                  placeholder="Describe your company, its culture, products, services and mission..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={`${inputClass} resize-y`}
                />
                <p className="text-xs text-slate-400 mt-1.5">
                  Write a short introduction that helps candidates understand your organization.
                </p>
              </div>

            </div>
          </section>

          {/* Save Actions */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">

            <div>
              <p className="text-sm font-semibold text-slate-800">
                Organization Profile Settings
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Save your changes to update your recruiter and company profiles.
              </p>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-sm"
            >
              {saving ? 'Saving Changes...' : 'Save Changes'}
            </button>

          </div>

        </form>
      </main>
    </div>
  );
}
