
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate?: string | null;
  grade?: string | null;
}

export default function CandidateProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const [fullName, setFullName] = useState('');
  const [headline, setHeadline] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [summary, setSummary] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');

  const [educations, setEducations] = useState<Education[]>([]);
  const [eduForm, setEduForm] = useState({
    institution: '',
    degree: '',
    field: '',
    startDate: '',
    endDate: '',
    grade: '',
  });

  const [addingEdu, setAddingEdu] = useState(false);

  async function loadProfile() {
    try {
      const [meRes, profileRes] = await Promise.all([
        apiFetch<{ user: any }>('/auth/me'),
        apiFetch<any>('/candidates/me'),
      ]);

      setUser(meRes.user);
      setFullName(profileRes.fullName || '');
      setHeadline(profileRes.headline || '');
      setPhone(profileRes.phone || '');
      setLocation(profileRes.location || '');
      setSummary(profileRes.summary || '');
      setSkills(profileRes.skills || []);
      setEducations(profileRes.educations || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfile();
  }, []);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      await apiFetch('/candidates/me', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName,
          headline,
          phone,
          location,
          summary,
          skills,
        }),
      });

      setMessage('Profile updated successfully!');
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : 'Failed to update profile'
      );
    } finally {
      setSaving(false);
    }
  }

  function handleAddSkill(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();

      const val = skillInput.trim().replace(/,$/, '');

      if (val && !skills.includes(val)) {
        setSkills([...skills, val]);
      }

      setSkillInput('');
    }
  }

  function removeSkill(skillToRemove: string) {
    setSkills(skills.filter((s) => s !== skillToRemove));
  }

  async function handleAddEducation(e: React.FormEvent) {
    e.preventDefault();
    setAddingEdu(true);

    try {
      const payload = {
        institution: eduForm.institution,
        degree: eduForm.degree,
        field: eduForm.field,
        startDate: new Date(eduForm.startDate).toISOString(),
        ...(eduForm.endDate
          ? { endDate: new Date(eduForm.endDate).toISOString() }
          : {}),
        ...(eduForm.grade ? { grade: eduForm.grade } : {}),
      };

      const created = await apiFetch<Education>(
        '/candidates/me/education',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );

      setEducations([created, ...educations]);

      setEduForm({
        institution: '',
        degree: '',
        field: '',
        startDate: '',
        endDate: '',
        grade: '',
      });
    } catch (err) {
      alert(
        err instanceof Error ? err.message : 'Failed to add education'
      );
    } finally {
      setAddingEdu(false);
    }
  }

  async function handleDeleteEducation(id: string) {
    try {
      await apiFetch(`/candidates/me/education/${id}`, {
        method: 'DELETE',
      });

      setEducations(educations.filter((edu) => edu.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  const inputClass =
    'mt-2 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10';

  const labelClass =
    'block text-sm font-medium text-slate-700';

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-6 py-12 text-sm text-slate-500">
          Loading profile...
        </div>
      </div>
    );
  }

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

        {/* Page Header */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-xs text-slate-500">
            <Link
              href="/candidate/dashboard"
              className="hover:text-blue-600"
            >
              Dashboard
            </Link>
            <span>/</span>
            <span className="text-slate-700">My Profile</span>
          </div>

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                My Profile
              </h1>
              <p className="mt-1.5 text-sm text-slate-500">
                Manage your professional information and qualifications.
              </p>
            </div>

            <p className="text-xs text-slate-500">
              Keep your profile updated to help recruiters discover you.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">

          {/* Main Column */}
          <div className="min-w-0 space-y-6">

            {/* Personal Information */}
            <form
              onSubmit={handleSaveProfile}
              className="rounded-lg border border-slate-200 bg-white"
            >
              <div className="border-b border-slate-200 px-6 py-5">
                <h2 className="text-base font-semibold text-slate-900">
                  Personal & Professional Details
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Update your personal information and professional introduction.
                </p>
              </div>

              <div className="space-y-6 p-6">

                {message && (
                  <div
                    className={`rounded-md border px-4 py-3 text-sm ${
                      message.includes('successfully')
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-red-200 bg-red-50 text-red-700'
                    }`}
                  >
                    {message}
                  </div>
                )}

                <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">

                  <div>
                    <label className={labelClass}>Full Name</label>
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
                      Professional Headline
                    </label>
                    <input
                      type="text"
                      value={headline}
                      onChange={(e) => setHeadline(e.target.value)}
                      placeholder="e.g. Full Stack Developer"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Phone Number</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Current Location</label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="City, Country"
                      className={inputClass}
                    />
                  </div>

                </div>

                <div>
                  <label className={labelClass}>
                    Professional Summary
                  </label>

                  <textarea
                    rows={5}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Describe your professional background, expertise, skills and career objectives..."
                    className={`${inputClass} resize-y`}
                  />

                  <p className="mt-1.5 text-xs text-slate-400">
                    Provide a concise overview of your professional background.
                  </p>
                </div>

                {/* Skills */}
                <div>
                  <label className={labelClass}>Key Skills</label>

                  <p className="mt-1 text-xs text-slate-500">
                    Add skills that represent your expertise.
                  </p>

                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={handleAddSkill}
                    placeholder="Enter a skill and press Enter"
                    className={inputClass}
                  />

                  <div className="mt-3 flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-2 rounded border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
                      >
                        {skill}

                        <button
                          type="button"
                          onClick={() => removeSkill(skill)}
                          aria-label={`Remove ${skill}`}
                          className="text-slate-400 hover:text-red-600"
                        >
                          ×
                        </button>
                      </span>
                    ))}

                    {skills.length === 0 && (
                      <p className="text-xs text-slate-400">
                        No skills added.
                      </p>
                    )}
                  </div>
                </div>

              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50/70 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">
                  Your changes will be saved to your profile.
                </p>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-md bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>

            {/* Education */}
            <section className="rounded-lg border border-slate-200 bg-white">
              
              <div className="border-b border-slate-200 px-6 py-5">
                <h2 className="text-base font-semibold text-slate-900">
                  Education
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Academic qualifications.
                </p>
              </div>
              
              <div className="space-y-6 p-6">
                {/* Education List */}
                <div className='mx-2'>
                  <h3 className="mb-4 text-sm font-semibold text-slate-800">
                    Education History
                  </h3>

                  {educations.length === 0 ? (
                    <div className="rounded-md border border-dashed border-slate-300 px-5 py-10 text-center">
                      <p className="text-sm font-medium text-slate-700">
                        No education records added
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Your academic qualifications will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-200">
                      {educations.map((edu) => (
                        <div
                          key={edu.id}
                          className="flex items-start justify-between gap-4 py-5 first:pt-0 last:pb-0"
                        >
                          <div className="min-w-0">
                            <h4 className="text-sm font-semibold text-slate-900">
                              {edu.degree} in {edu.field}
                            </h4>

                            <p className="mt-1 text-sm text-slate-600">
                              {edu.institution}
                            </p>

                            <p className="mt-2 text-xs text-slate-500">
                              {new Date(edu.startDate).getFullYear()} –{' '}
                              {edu.endDate
                                ? new Date(edu.endDate).getFullYear()
                                : 'Present'}
                              {edu.grade ? ` · ${edu.grade}` : ''}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDeleteEducation(edu.id)}
                            className="shrink-0 text-xs font-medium text-slate-500 transition hover:text-red-600"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Add Education */}
                <form
                  onSubmit={handleAddEducation}
                  className="rounded-md border border-slate-200 p-5"
                >
                  <h3 className="mb-5 text-sm font-semibold text-slate-800">
                    Add Education Details
                  </h3>

                  <div className="grid gap-5 sm:grid-cols-2">

                    <div>
                      <label className={labelClass}>Institution</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. University Name"
                        value={eduForm.institution}
                        onChange={(e) =>
                          setEduForm({
                            ...eduForm,
                            institution: e.target.value,
                          })
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Degree</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. B.Tech"
                        value={eduForm.degree}
                        onChange={(e) =>
                          setEduForm({
                            ...eduForm,
                            degree: e.target.value,
                          })
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Field of Study</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Information Technology"
                        value={eduForm.field}
                        onChange={(e) =>
                          setEduForm({
                            ...eduForm,
                            field: e.target.value,
                          })
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Grade / CGPA</label>
                      <input
                        type="text"
                        placeholder="e.g. 8.5 CGPA"
                        value={eduForm.grade}
                        onChange={(e) =>
                          setEduForm({
                            ...eduForm,
                            grade: e.target.value,
                          })
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Start Date</label>
                      <input
                        type="date"
                        required
                        value={eduForm.startDate}
                        onChange={(e) =>
                          setEduForm({
                            ...eduForm,
                            startDate: e.target.value,
                          })
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        End Date (or expected)
                      </label>
                      <input
                        type="date"
                        value={eduForm.endDate}
                        onChange={(e) =>
                          setEduForm({
                            ...eduForm,
                            endDate: e.target.value,
                          })
                        }
                        className={inputClass}
                      />
                    </div>

                  </div>

                  <div className="mt-5 flex justify-end">
                    <button
                      type="submit"
                      disabled={addingEdu}
                      className="rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-600 disabled:opacity-50"
                    >
                      {addingEdu ? 'Adding...' : '+ Add Education'}
                    </button>
                  </div>
                </form>
              </div>
            </section>
          </div>

          {/* Right Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-24">

            <section className="rounded-lg border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-semibold text-slate-900">
                Profile Overview
              </h3>

              <div className="mt-5 space-y-4">

                <div>
                  <p className="text-xs text-slate-500">Candidate Name</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {fullName || 'Not provided'}
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-500">Professional Headline</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {headline || 'Not provided'}
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-500">Location</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {location || 'Not provided'}
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-500">Contact Number</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {phone || 'Not provided'}
                  </p>
                </div>

              </div>
            </section>

            <section className="rounded-lg border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-semibold text-slate-900">
                Profile Details
              </h3>

              <div className="mt-4 divide-y divide-slate-100">

                <div className="flex items-center justify-between py-3">
                  <span className="text-xs text-slate-500">
                    Skills
                  </span>
                  <span className="text-sm font-semibold text-slate-800">
                    {skills.length}
                  </span>
                </div>

                <div className="flex items-center justify-between py-3">
                  <span className="text-xs text-slate-500">
                    Education Records
                  </span>
                  <span className="text-sm font-semibold text-slate-800">
                    {educations.length}
                  </span>
                </div>

                <div className="flex items-center justify-between py-3">
                  <span className="text-xs text-slate-500">
                    Contact Details
                  </span>
                  <span className={`text-xs font-semibold ${
                    phone && location
                      ? 'text-emerald-600'
                      : 'text-slate-500'
                  }`}>
                    {phone && location ? 'Complete' : 'Incomplete'}
                  </span>
                </div>

              </div>
            </section>

          </aside>
        </div>
      </main>
    </div>
  );
}
