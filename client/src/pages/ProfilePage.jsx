import { useEffect, useState } from 'react';
import { Briefcase, Check, Mail, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const TARGET_ROLES = [
  {
    value: 'Frontend Developer',
    description: 'UI engineering, React, CSS architecture, and web performance.',
  },
  {
    value: 'Backend Developer',
    description: 'APIs, databases, authentication, and server-side architecture.',
  },
  {
    value: 'Full Stack Developer',
    description: 'End-to-end web development across client, API, and database.',
  },
];

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [targetRole, setTargetRole] = useState(user?.targetRole || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedMessage, setSavedMessage] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setTargetRole(user.targetRole || '');
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSavedMessage('');

    if (name.trim().length < 2) {
      setError('Name must be at least 2 characters long.');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        targetRole,
      });
      setSavedMessage('Profile updated and saved.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E7E5E0] pb-5">
        <p className="text-xs font-medium uppercase tracking-wider text-[#2563EB]">
          Account &amp; Preferences
        </p>
        <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#111827]">
          Student Profile &amp; Target Role
        </h2>
        <p className="mt-1 text-sm text-[#6B7280]">
          Manage your student details and choose your target placement role.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Account Information */}
        <div className="rounded-lg border border-[#E7E5E0] bg-white p-6 lg:col-span-5">
          <h3 className="text-sm font-semibold text-[#111827]">Student Details</h3>
          <p className="mt-0.5 text-xs text-[#6B7280]">
            Your verified account information stored in SkillBridge.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="profile-name" className="block text-xs font-medium text-[#374151]">
                Full name
              </label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-md border border-[#E7E5E0] bg-white py-2 pr-3 pl-9 text-sm text-[#111827] transition-colors focus:border-[#2563EB] focus:outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="profile-email" className="block text-xs font-medium text-[#374151]">
                Email address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                <input
                  id="profile-email"
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full cursor-not-allowed rounded-md border border-[#E7E5E0] bg-[#FAF9F6] py-2 pr-3 pl-9 text-sm text-[#6B7280]"
                />
              </div>
            </div>

            {user?.createdAt && (
              <p className="pt-1 text-xs text-[#9CA3AF]">
                Account created on {new Date(user.createdAt).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>

        {/* Right: Target Job Role Selection */}
        <div className="rounded-lg border border-[#E7E5E0] bg-white p-6 lg:col-span-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[#111827]">Target Placement Role</h3>
              <p className="mt-0.5 text-xs text-[#6B7280]">
                Select the engineering track you are preparing for.
              </p>
            </div>
            <Briefcase className="h-4 w-4 text-[#9CA3AF]" />
          </div>

          <div className="mt-5 space-y-2.5">
            {TARGET_ROLES.map((role) => {
              const selected = targetRole === role.value;
              return (
                <button
                  key={role.value}
                  type="button"
                  onClick={() => setTargetRole(role.value)}
                  className={`flex w-full items-start justify-between gap-3 rounded-md border p-4 text-left transition-colors ${
                    selected
                      ? 'border-[#2563EB] bg-[#EFF6FF]/60'
                      : 'border-[#E7E5E0] bg-white hover:border-[#D1D5DB] hover:bg-[#FAF9F6]'
                  }`}
                >
                  <div>
                    <p className="text-sm font-medium text-[#111827]">{role.value}</p>
                    <p className="mt-0.5 text-xs text-[#6B7280]">{role.description}</p>
                  </div>
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      selected
                        ? 'border-[#2563EB] bg-[#2563EB] text-white'
                        : 'border-[#D1D5DB] bg-white'
                    }`}
                  >
                    {selected && <Check className="h-3 w-3" strokeWidth={2.5} />}
                  </span>
                </button>
              );
            })}
          </div>

          {error && (
            <div className="mt-4 rounded-md border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              {error}
            </div>
          )}

          {savedMessage && (
            <div className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-700">
              {savedMessage}
            </div>
          )}

          <div className="mt-6 flex items-center justify-end border-t border-[#F1EFEA] pt-4">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white transition-all hover:bg-[#1D4ED8] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Saving changes...' : 'Save profile'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
