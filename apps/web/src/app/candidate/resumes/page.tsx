
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

interface ResumeItem {
  id: string;
  fileName: string;
  fileSize: number;
  isDefault: boolean;
  uploadedAt: string;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export default function CandidateResumesPage() {
  const [user, setUser] = useState<any>(null);
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadData() {
    try {
      const [meRes, resumeList] = await Promise.all([
        apiFetch<{ user: any }>('/auth/me'),
        apiFetch<ResumeItem[]>('/resumes/me'),
      ]);

      setUser(meRes.user);
      setResumes(resumeList);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      await apiFetch('/resumes', {
        method: 'POST',
        body: formData,
      });

      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleSetDefault(id: string) {
    try {
      await apiFetch(`/resumes/${id}/default`, {
        method: 'PATCH',
      });

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update default resume'
      );
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiFetch(`/resumes/${id}`, {
        method: 'DELETE',
      });

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete resume'
      );
    }
  }

  const defaultResume = resumes.find((resume) => resume.isDefault);

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-slate-900">

      {/* Navigation */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

          <Link
            href="/candidate/dashboard"
            className="text-sm font-medium text-slate-600 transition hover:text-blue-600"
          >
            ← Back to Dashboard
          </Link>

        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* Page Heading */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-xs text-slate-500">
            <Link
              href="/candidate/dashboard"
              className="hover:text-blue-600"
            >
              Dashboard
            </Link>
            <span>/</span>
            <span className="text-slate-700">My Resumes</span>
          </div>

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                My Resumes
              </h1>

              <p className="mt-1.5 text-sm text-slate-500">
                Upload and manage the resumes associated with your profile.
              </p>
            </div>

            <p className="text-xs text-slate-500">
              Accepted formats: PDF, DOC, DOCX · Maximum size: 5 MB
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">

          {/* Main Content */}
          <div className="min-w-0 space-y-6">

            {/* Upload Section */}
            <section className="rounded-lg border border-slate-200 bg-white">

              <div className="border-b border-slate-200 px-6 py-5">
                <h2 className="text-base font-semibold text-slate-900">
                  Upload Resume
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Add a new resume to your candidate profile.
                </p>
              </div>

              <div className="p-6">

                <label
                  className={`flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center transition ${
                    uploading
                      ? 'cursor-not-allowed opacity-60'
                      : 'hover:border-blue-400 hover:bg-blue-50/30'
                  }`}
                >
                  <span className="text-sm font-semibold text-slate-800">
                    {uploading
                      ? 'Uploading your resume...'
                      : 'Select a resume from your device'}
                  </span>

                  <span className="mt-2 text-xs text-slate-500">
                    PDF or DOCX files up to 5 MB
                  </span>

                  <span className="mt-5 rounded-md bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700">
                    {uploading ? 'Please wait...' : 'Choose File'}
                  </span>

                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    disabled={uploading}
                    onChange={handleUpload}
                    className="hidden"
                  />
                </label>

                {error && (
                  <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

              </div>
            </section>

            {/* Resume List */}
            <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">

              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Uploaded Resumes
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Manage your available resume documents.
                  </p>
                </div>

                <span className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
                  {resumes.length} {resumes.length === 1 ? 'File' : 'Files'}
                </span>
              </div>

              {loading ? (
                <div className="px-6 py-12 text-center text-sm text-slate-500">
                  Loading your resumes...
                </div>
              ) : resumes.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <p className="text-sm font-semibold text-slate-800">
                    No resumes uploaded
                  </p>

                  <p className="mt-2 text-xs text-slate-500">
                    Your uploaded resume documents will appear here.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-200">

                  {resumes.map((resume) => (
                    <div
                      key={resume.id}
                      className="flex flex-col justify-between gap-4 px-6 py-5 transition hover:bg-slate-50/70 sm:flex-row sm:items-center"
                    >

                      {/* File Information */}
                      <div className="flex min-w-0 items-start gap-4">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50">
                          <span className="text-xs font-bold uppercase text-slate-600">
                            {resume.fileName.split('.').pop() || 'FILE'}
                          </span>
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="break-all text-sm font-semibold text-slate-900">
                              {resume.fileName}
                            </h3>

                            {resume.isDefault && (
                              <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                                Default
                              </span>
                            )}
                          </div>

                          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                            <span>
                              {(resume.fileSize / 1024).toFixed(1)} KB
                            </span>

                            <span className="text-slate-300">|</span>

                            <span>
                              Uploaded on{' '}
                              {new Date(resume.uploadedAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center gap-4 pl-[60px] text-sm sm:pl-0">

                        <a
                          href={`${API_URL}/resumes/${resume.id}/download`}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium text-blue-600 transition hover:text-blue-800"
                        >
                          View / Download
                        </a>

                        {!resume.isDefault && (
                          <button
                            type="button"
                            onClick={() => handleSetDefault(resume.id)}
                            className="font-medium text-slate-600 transition hover:text-blue-600"
                          >
                            Set as Default
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDelete(resume.id)}
                          className="font-medium text-slate-500 transition hover:text-red-600"
                        >
                          Delete
                        </button>

                      </div>

                    </div>
                  ))}

                </div>
              )}

            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-6">

            <section className="rounded-lg border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-semibold text-slate-900">
                Resume Overview
              </h3>

              <div className="mt-5 space-y-4">

                <div>
                  <p className="text-xs text-slate-500">
                    Total Resumes
                  </p>

                  <p className="mt-1 text-xl font-semibold text-slate-900">
                    {resumes.length}
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-500">
                    Default Resume
                  </p>

                  <p className="mt-1 break-all text-sm font-medium text-slate-800">
                    {defaultResume?.fileName || 'Not selected'}
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-500">
                    Supported Formats
                  </p>

                  <p className="mt-1 text-sm font-medium text-slate-800">
                    PDF, DOC, DOCX
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-500">
                    Maximum File Size
                  </p>

                  <p className="mt-1 text-sm font-medium text-slate-800">
                    5 MB
                  </p>
                </div>

              </div>
            </section>

            <section className="rounded-lg border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-semibold text-slate-900">
                Resume Guidelines
              </h3>

              <div className="mt-4 space-y-3 text-xs leading-5 text-slate-600">
                <p>
                  Upload a recent version of your resume with accurate
                  professional and academic information.
                </p>

                <p>
                  Select your preferred resume as the default document
                  for your profile.
                </p>

                <p>
                  Ensure your document is readable and within the
                  supported file size limit.
                </p>
              </div>
            </section>

          </aside>

        </div>
      </main>
    </div>
  );
}
