'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { apiFetch } from '@/lib/api';

interface NavbarProps {
  user?: { email?: string; role: string } | null;
}

export function Navbar({ user: initialUser }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<{ email?: string; role: string } | null>(
    initialUser ?? null
  );

  const [loading, setLoading] = useState(!initialUser);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (initialUser) {
      setUser(initialUser);
      setLoading(false);
      return;
    }

    let active = true;

    apiFetch<{ user: { email?: string; role: string } }>('/auth/me')
      .then((res) => {
        if (active) setUser(res.user);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialUser]);

  async function handleLogout() {
    await apiFetch('/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
    setMobileOpen(false);
    router.push('/login');
    router.refresh();
  }

  const role = user?.role;

  const dashboardHref =
    role === 'ADMIN'
      ? '/admin/dashboard'
      : role === 'RECRUITER'
        ? '/recruiter/dashboard'
        : '/candidate/dashboard';

  const roleLabel =
    role === 'ADMIN'
      ? 'Administrator'
      : role === 'RECRUITER'
        ? 'Recruiter'
        : 'Candidate';

  // Role-based navigation
  const navItems =
    role === 'RECRUITER'
      ? [
          { label: 'Home', href: '/recruiter/dashboard' },
          { label: 'My Jobs', href: '/recruiter/jobs' },
          { label: 'Interviews', href: '/recruiter/interviews' },
          { label: 'Company', href: '/recruiter/company' },
        ]
      : role === 'CANDIDATE'
        ? [
            { label: 'Home', href: '/candidate/dashboard' },
            { label: 'Profile', href: '/candidate/profile' },
            { label: 'Resumes', href: '/candidate/resumes' },
            { label: 'Applications', href: '/candidate/applications' },
            { label: 'Interviews', href: '/candidate/interviews' },
          ]
        : role === 'ADMIN'
          ? [{ label: 'Home', href: '/admin/dashboard' },
             { label: 'Users', href: '/admin/users'},
             { label: 'Companies', href: '/admin/companies'},
             { label: 'Jobs', href: '/admin/jobs'}
          ]
          : [];

  const isDashboardRoute =
    pathname.startsWith('/candidate') ||
    pathname.startsWith('/recruiter') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/jobs');

  const isActive = (href: string) => {
    return href === '/jobs'
      ? pathname.startsWith('/jobs')
      : pathname === href || pathname.startsWith(`${href}/`);
  };

  const linkClass = (active: boolean) =>
    `select-none px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      active
        ? 'bg-indigo-500/10 text-indigo-400'
        : 'text-slate-300 hover:text-white hover:bg-white/5'
    }`;

  const displayEmail = user?.email ?? 'User';
  const avatarLetter = user?.email?.charAt(0).toUpperCase() ?? 'U';

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#09090f]/95 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="h-[68px] flex items-center justify-between">

            {/* Logo */}
            <Link href="/" className="flex items-center">
              <span className="select-none text-xl font-bold tracking-tight text-yellow-100">
                Job<span className="text-indigo-400">Portal</span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex gap-2">
              {!loading &&
                navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={linkClass(isActive(item.href))}
                  >
                    {item.label}
                  </Link>
                ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center gap-4">
              {loading ? (
                <div className="h-9 w-28 rounded-lg bg-white/10 animate-pulse" />
              ) : user ? (
                <>
                  <div className="flex items-center gap-3 pr-3 border-r border-white/10">
                    <div className="text-right">
                      <p className="select-none text-sm font-medium text-white max-w-[190px] truncate">
                        {displayEmail}
                      </p>
                      <p className="select-none text-xs text-slate-400">
                        {roleLabel}
                      </p>
                    </div>

                    <div className="select-none w-9 h-9 rounded-full bg-indigo-500/15 border border-indigo-400/20 flex items-center justify-center text-indigo-300 font-bold text-sm">
                      {avatarLetter}
                    </div>
                  </div>

                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-300 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : !isDashboardRoute ? (
                <>
                  <Link
                    href="/login"
                    className="px-4 py-2 text-sm font-semibold text-slate-300 hover:text-white transition-colors"
                  >
                    Log in
                  </Link>

                  <Link
                    href="/register"
                    className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors shadow-lg shadow-indigo-600/20"
                  >
                    Get Started
                  </Link>
                </>
              ) : null}
            </div>

            {/* Mobile Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden w-10 h-10 rounded-lg text-slate-300 hover:bg-white/10 transition-colors"
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
            >
              <span className="text-xl">
                {mobileOpen ? '✕' : '☰'}
              </span>
            </button>
          </div>

          {/* Mobile Navigation */}
          {mobileOpen && (
            <div className="md:hidden border-t border-white/10 py-4 space-y-2">

              {/* User Information */}
              {user && (
                <div className="flex items-center gap-3 px-3 py-3 mb-3 rounded-xl bg-white/5">
                  <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-300 font-bold">
                    {avatarLetter}
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {displayEmail}
                    </p>
                    <p className="text-xs text-indigo-400">{roleLabel}</p>
                  </div>
                </div>
              )}

              {/* Role-based Links */}
              {!loading &&
                navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block ${linkClass(isActive(item.href))}`}
                  >
                    {item.label}
                  </Link>
                ))}

              {/* Mobile Actions */}
              <div className="pt-3 mt-3 border-t border-white/10">
                {user ? (
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    Logout
                  </button>
                ) : !isDashboardRoute ? (
                  <div className="flex gap-3">
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 text-center py-2.5 rounded-lg border border-white/15 text-white text-sm font-semibold"
                    >
                      Log in
                    </Link>

                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 text-center py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold"
                    >
                      Sign up
                    </Link>
                  </div>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </header>
    </>
  );
}