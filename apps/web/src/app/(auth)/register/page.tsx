
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();

  const [role, setRole] = useState<'CANDIDATE' | 'RECRUITER'>('CANDIDATE');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        role,
        fullName,
        email,
        password,
        ...(role === 'RECRUITER' ? { companyName } : {}),
      };

      const data = await apiFetch<{ user: { role: string } }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (data.user.role === 'RECRUITER') {
        router.push('/recruiter/dashboard');
      } else {
        router.push('/candidate/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    'mt-1.5 w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15';

  const labelClass = 'block text-sm font-medium text-white';

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-10 overflow-hidden">

      {/* Background Image */}
      <div
        className="fixed inset-0 -z-30 bg-cover bg-center scale-110"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1497366754035-f200968a6e72?q=85&w=2400&auto=format&fit=crop')",
        }}
      />

      {/* Blur Layer */}
      <div className="fixed inset-0 -z-20 backdrop-blur-[25px] bg-slate-950/45" />

      {/* Gradient Effects */}
      <div className="fixed inset-0 -z-10 bg-gradient-to-br from-indigo-950/65 via-slate-950/35 to-purple-950/55" />

      {/* Ambient Glow */}
      <div className="fixed -top-40 -left-40 -z-10 w-[500px] h-[500px] bg-indigo-500/20 rounded-full blur-[130px]" />
      <div className="fixed -bottom-40 -right-40 -z-10 w-[500px] h-[500px] bg-purple-500/20 rounded-full blur-[130px]" />

      <div className="w-full max-w-md relative">

        {/* Brand */}
        <div className="text-center mb-7">
          <Link href="/" className="inline-block">
            <span className="text-2xl font-bold tracking-tight text-white drop-shadow-lg">
              Job<span className="text-indigo-300">Portal</span>
            </span>
          </Link>

          <p className="mt-2 text-sm text-slate-200">
            Build your future with the right opportunities.
          </p>
        </div>

        {/* Registration Card */}
        <div className="bg-white/4 backdrop-blur-xl rounded-xl border border-white/50 shadow-2xl shadow-black/25 p-6 sm:p-8">

          {/* Heading */}
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Create your account
            </h1>
            <p className="mt-1.5 text-sm text-white/75">
              Get started by selecting your account type.
            </p>
          </div>

          {/* Role Selector */}
          <div className="mt-6">
            <label className={labelClass}>
              I want to join as
            </label>

            <div className="mt-2 grid grid-cols-2 gap-3">

              <button
                type="button"
                onClick={() => setRole('CANDIDATE')}
                className={`flex flex-col items-start gap-1.5 p-3.5 rounded-lg border text-left transition ${
                  role === 'CANDIDATE'
                    ? 'border-indigo-500 bg-white ring-1 ring-indigo-500'
                    : 'border-slate-200 bg-white/75 hover:border-slate-300'
                }`}
              >
                <span className={`text-sm font-semibold ${
                  role === 'CANDIDATE' ? 'text-indigo-700' : 'text-slate-800'
                }`}>
                  Candidate
                </span>

                <span className="text-xs text-slate-500">
                  Find jobs and opportunities
                </span>
              </button>

              <button
                type="button"
                onClick={() => setRole('RECRUITER')}
                className={`flex flex-col items-start gap-1.5 p-3.5 rounded-lg border text-left transition ${
                  role === 'RECRUITER'
                    ? 'border-indigo-500 bg-white ring-1 ring-indigo-500'
                    : 'border-slate-200 bg-white/75 hover:border-slate-300'
                }`}
              >
                <span className={`text-sm font-semibold ${
                  role === 'RECRUITER' ? 'text-indigo-700' : 'text-slate-800'
                }`}>
                  Recruiter
                </span>

                <span className="text-xs text-slate-500">
                  Hire and manage talent
                </span>
              </button>

            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="mt-5 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">

            {/* Full Name */}
            <div>
              <label htmlFor="fullName" className={labelClass}>
                Full Name
              </label>

              <input
                id="fullName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Patel"
                className={inputClass}
              />
            </div>

            {/* Company Name */}
            {role === 'RECRUITER' && (
              <div>
                <label htmlFor="companyName" className={labelClass}>
                  Company Name
                </label>

                <input
                  id="companyName"
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Acme Technologies"
                  className={inputClass}
                />
              </div>
            )}

            {/* Email */}
            <div>
              <label htmlFor="email" className={labelClass}>
                Email Address
              </label>

              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputClass}
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className={labelClass}>
                Password
              </label>

              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className={inputClass}
              />

              <p className="mt-1.5 text-xs text-slate-200">
                Password must contain at least 6 characters.
              </p>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 px-4 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>

          </form>

          {/* Login */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <p className="text-center text-sm text-slate-200">
              Already have an account?{' '}
              <Link
                href="/login"
                className="font-bold text-indigo-600 hover:text-indigo-700"
              >
                Sign in
              </Link>
            </p>
          </div>

        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-slate-200">
          © {new Date().getFullYear()} JobPortal.ai. All rights reserved.
        </p>

      </div>
    </div>
  );
}
