import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-black flex flex-col">
      <Navbar />
      <main className="relative flex-1 flex flex-col items-center justify-center text-center px-4 py-20 overflow-hidden isolate">

        {/* Background Image */}
        <div
          className="absolute inset-0 -z-10 bg-cover bg-center blur-[25px] opacity-50"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1920&q=80')",
          }}
        />

        {/* Subtle overlay */}
        <div className="absolute inset-0 -z-10 bg-slate-50/70" />

        <span className="px-3 py-1 rounded-3xl bg-indigo-50/25 text-indigo-700 text-xs font-semibold mb-4">
          Hiring Made Simple
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 max-w-2xl tracking-tight">
          Find your next role or hire top talent in minutes.
        </h1>
        <p className="mt-4 text-lg text-slate-700 max-w-xl">
          Create your candidate profile, upload resumes, track applications, or manage your
          company&apos;s entire hiring pipeline.
        </p>
      </main>
    </div>
  );
}