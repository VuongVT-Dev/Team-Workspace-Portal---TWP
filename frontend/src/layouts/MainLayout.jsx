import React, { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { TEAM_ROLE_LABELS } from '../utils/taskHelpers';
import AccountMenu from '../components/lucian/AccountMenu';
import ExpandingSideRail from '../components/lucian/ExpandingSideRail';
import {
  LayoutDashboard,
  Kanban,
  CalendarClock,
  Video,
  Puzzle,
  UserPlus,
} from 'lucide-react';

const MainLayout = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isAdmin = user?.role === 'ADMIN';

  const railItems = [
    ...(isAdmin
      ? [
          { to: '/admin/dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
          { to: '/admin/members', label: 'Quản lý thành viên', icon: UserPlus },
        ]
      : []),
    { to: '/workspace', label: 'Workspace', icon: Kanban },
    { to: '/schedule', label: 'Lịch học & Nghỉ phép', icon: CalendarClock },
    { to: '/meetings', label: 'Cuộc họp & Logtime', icon: Video },
    { to: '/extensions', label: 'Tiêu chuẩn kỹ thuật', icon: Puzzle },
  ];

  const resolvePageTitle = (pathname) => {
    if (pathname.startsWith('/admin/dashboard')) return 'Tổng quan quản trị';
    if (pathname.startsWith('/admin/members')) return 'Quản lý thành viên';
    if (pathname.startsWith('/workspace')) return 'Workspace';
    if (pathname.startsWith('/schedule')) return 'Lịch học & Nghỉ phép';
    if (pathname.startsWith('/meetings')) return 'Cuộc họp & Logtime';
    if (pathname.startsWith('/extensions')) return 'Tiêu chuẩn kỹ thuật';
    if (pathname.startsWith('/profile')) return 'Hồ sơ cá nhân';
    return 'Team Workspace Portal';
  };

  const [displayTitle, setDisplayTitle] = useState(() => resolvePageTitle(location.pathname));
  const [titleSwap, setTitleSwap] = useState(false);
  const swapTimerRef = useRef(0);

  useEffect(() => {
    const nextTitle = resolvePageTitle(location.pathname);
    if (nextTitle === displayTitle) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setDisplayTitle(nextTitle);
      setTitleSwap(false);
      return undefined;
    }

    setTitleSwap(true);
    window.clearTimeout(swapTimerRef.current);
    swapTimerRef.current = window.setTimeout(() => {
      setDisplayTitle(nextTitle);
      setTitleSwap(false);
    }, 150);

    return () => {
      window.clearTimeout(swapTimerRef.current);
    };
  }, [location.pathname, displayTitle]);

  const resolveRoleLabel = () => {
    if (user?.role === 'ADMIN') return 'Admin';
    return TEAM_ROLE_LABELS[user?.teamRole] || 'Member';
  };

  return (
    <div
      className="flex h-screen overflow-hidden font-sans p-3 gap-3"
      style={{ backgroundColor: 'var(--twp-deep)', color: 'var(--twp-text)' }}
    >
      {/* Left Expanding Side Rail (Lucian UX/UI #040 — untouched) */}
      <ExpandingSideRail
        brandName="TWP Portal"
        items={railItems}
        activePath={location.pathname}
        onSelect={(item) => navigate(item.to)}
        onBrandClick={() => navigate('/')}
      />

      {/* Main App Shell */}
      <div
        className="flex-1 flex flex-col min-w-0 overflow-hidden rounded-[10px] border relative"
        style={{
          backgroundColor: 'var(--twp-bg)',
          borderColor: 'var(--twp-line)',
        }}
      >
        {/* Top Bar (64px) */}
        <header
          className="h-16 px-6 border-b flex items-center justify-between gap-4 shrink-0 z-30"
          style={{
            backgroundColor: 'var(--twp-card)',
            borderColor: 'var(--twp-line)',
          }}
        >
          <div className="min-w-0 flex items-center gap-3">
            <h1
              className={`u040-title truncate text-[18px] font-medium leading-6 ${titleSwap ? 'swap' : ''}`}
              style={{ color: 'var(--twp-text)' }}
            >
              {displayTitle}
            </h1>
            <span
              className="hidden md:inline-block h-4 w-px"
              style={{ backgroundColor: 'var(--twp-line-strong)' }}
              aria-hidden="true"
            />
            <span
              className="hidden md:inline text-[13px] font-normal truncate"
              style={{ color: 'var(--twp-text-muted)' }}
            >
              Team Workspace Portal
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden sm:flex items-center gap-3">
              <div className="text-right">
                <div
                  className="text-[13px] font-medium leading-5"
                  style={{ color: 'var(--twp-text)' }}
                >
                  {user?.fullName || user?.username}
                </div>
                <div
                  className="flex items-center justify-end gap-2 text-[12px] leading-4"
                  style={{ color: 'var(--twp-text-muted)' }}
                >
                  {user?.studentCode && (
                    <span className="font-mono twp-tabular">{user.studentCode}</span>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>{resolveRoleLabel()}</span>
                </div>
              </div>
            </div>

            <AccountMenu
              user={user}
              isDark={isDark}
              onToggleTheme={toggleTheme}
              onProfile={() => navigate('/profile')}
              onHelp={() => navigate('/')}
              onLogout={handleLogout}
            />
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <main className="flex-1 min-h-0 overflow-y-auto flex flex-col">
          <div className="p-6 max-w-[1480px] w-full mx-auto flex-1">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
