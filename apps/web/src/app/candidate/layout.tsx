'use client';

import { useEffect, useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { apiFetch } from '@/lib/api';

interface User {
  email: string;
  role: string;
}

export default function CandidateLayout({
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
      {children}
    </>
  );
}