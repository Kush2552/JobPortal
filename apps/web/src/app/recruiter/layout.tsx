'use client';

import { useEffect, useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { apiFetch } from '@/lib/api';

interface User {
  email?: string;
  role: string;
}

export default function RecruiterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    apiFetch<{ user: User }>('/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => setUser(null));
  }, []);

  return (
    <>
      <Navbar user={user} />
      <div className="min-h-screen bg-slate-50">
        {children}
      </div>
    </>
  );
}   