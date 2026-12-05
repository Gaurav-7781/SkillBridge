import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Sparkles,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import BrandMark from '../components/BrandMark';
import { useAuth } from '../context/AuthContext';
import { useApiHealth } from '../hooks/useApiHealth';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/assessments', label: 'Assessments', icon: ClipboardCheck },
  { to: '/skill-analysis', label: 'Skill Analysis', icon: BarChart3 },
  { to: '/roadmap', label: 'My Roadmap', icon: Map },
  { to: '/ai-practice', label: 'AI Practice', icon: Sparkles },
  { to: '/progress', label: 'Progress', icon: TrendingUp },
  { to: '/profile', label: 'Profile', icon: User },
];

const PAGE_TITLES = {
  '/': 'Overview',
  '/assessments': 'Assessments',
  '/skill-analysis': 'Skill Analysis',
  '/roadmap': 'My Roadmap',
  '/ai-practice': 'AI Practice',
  '/progress': 'Progress Analytics',
  '/profile': 'Profile',
};

function getInitials(name) {
  if (!name) return 'ST';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { health, loading } = useApiHealth();

  const currentTitle = PAGE_TITLES[pathname] || 'SkillBridge';

  const apiIndicator = loading
    ? { dot: 'bg-amber-500', label: 'Checking API' }
    : health?.status === 'ok'
      ? { dot: 'bg-emerald-500', label: 'API Online' }
      : { dot: 'bg-rose-500', label: 'API Offline' };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111827] lg:flex">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#0B1120]/50 backdrop-blur-[1px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Deep midnight navy sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-[#1E293B] bg-[#0B1120] text-[#E2E8F0] transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand header */}
        <div className="flex h-14 items-center justify-between border-b border-[#1E293B] px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md border border-[#1E293B] bg-[#111C33]">
              <BrandMark className="h-4.5 w-4.5" />
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-white">
              SkillBridge
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-md p-1 text-[#94A3B8] transition-colors hover:bg-[#162033] hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 space-y-0.5 px-2.5 py-4" aria-label="Primary">
          <p className="mb-2 px-2.5 text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
            Workspace
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `group relative flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-[#162033] text-white'
                      : 'text-[#94A3B8] hover:bg-[#11192B] hover:text-[#E2E8F0]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        className="absolute inset-y-1.5 left-0 w-0.5 rounded-r bg-[#3B82F6]"
                        aria-hidden="true"
                      />
                    )}
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-colors ${
                        isActive ? 'text-[#60A5FA]' : 'text-[#64748B] group-hover:text-[#94A3B8]'
                      }`}
                      strokeWidth={1.75}
                    />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom user profile section */}
        <div className="border-t border-[#1E293B] p-3">
          <div className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5">
            <NavLink
              to="/profile"
              onClick={() => setSidebarOpen(false)}
              className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md transition-opacity hover:opacity-90"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#24324D] bg-[#162033] text-xs font-semibold text-[#93C5FD]">
                {getInitials(user?.name)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-white">
                  {user?.name || 'Student'}
                </p>
                <p className="truncate text-[11px] text-[#64748B]">
                  {user?.targetRole || user?.email || 'No role selected'}
                </p>
              </div>
            </NavLink>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-md p-1.5 text-[#64748B] transition-colors hover:bg-[#162033] hover:text-white"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[#E7E5E0] bg-[#FAF9F6]/90 px-4 backdrop-blur-xs sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-md p-1.5 text-[#4B5563] transition-colors hover:bg-[#EFECE6] hover:text-[#111827] lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="hidden text-[#9CA3AF] sm:inline">SkillBridge</span>
              <span className="hidden text-[#D1D5DB] sm:inline">/</span>
              <h1 className="font-medium text-[#111827]">{currentTitle}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-md border border-[#E7E5E0] bg-white px-2.5 py-1 text-xs font-medium text-[#4B5563]">
              <span className={`h-1.5 w-1.5 rounded-full ${apiIndicator.dot}`} />
              <span>{apiIndicator.label}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <div key={pathname} className="sb-page-enter mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
