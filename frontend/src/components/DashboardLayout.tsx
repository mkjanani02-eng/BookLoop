import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  BookMarked,
  PlusCircle,
  Heart,
  ArrowLeftRight,
  GitGraph,
  Coins,
  History,
  Bell,
  User,
  LogOut,
  ShieldCheck,
  BookOpen,
  Menu,
  X,
  Info,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export const DashboardLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let active = true;
    const loadNotifications = async () => {
      try {
        const items = await api.getNotifications();
        if (active) {
          setUnreadCount(items.filter((n) => !n.read).length);
        }
      } catch {
        // Ignore transient fetch errors
      }
    };
    loadNotifications();
    const timer = setInterval(loadNotifications, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { label: 'Dashboard', to: '/app/dashboard', icon: LayoutDashboard },
    { label: 'Explore Books', to: '/app/explore', icon: Compass },
    { label: 'My Books', to: '/app/my-books', icon: BookMarked },
    { label: 'Add a Book', to: '/app/add-book', icon: PlusCircle },
    { label: 'My Wishlist', to: '/app/wishlist', icon: Heart },
    { label: 'Exchange Requests', to: '/app/requests', icon: ArrowLeftRight },
    { label: 'Smart Match', to: '/app/smart-match', icon: GitGraph, highlight: true },
    { label: 'Book Credits', to: '/app/credits', icon: Coins },
    { label: 'Exchange History', to: '/app/history', icon: History },
    { label: 'Notifications', to: '/app/notifications', icon: Bell, badge: unreadCount },
    { label: 'Profile', to: '/app/profile', icon: User },
  ];

  if (user?.role === 'ADMIN') {
    navItems.push({ label: 'Admin Console', to: '/app/admin', icon: ShieldCheck });
  }

  return (
    <div className="min-h-screen flex bg-surface">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-navy text-white flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-navy-secondary flex items-center justify-center border border-white/10">
              <BookOpen className="w-5 h-5 text-accent" />
            </div>
            <div>
              <span className="text-base font-extrabold tracking-tight">BookLoop</span>
              <span className="block text-[10px] text-teal-light/80 font-medium -mt-0.5">
                MSEC Campus
              </span>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-teal text-white shadow-sm'
                      : item.highlight
                      ? 'text-accent hover:bg-white/10'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-accent text-navy">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}

          <Link
            to="/about"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-all"
          >
            <Info className="w-4 h-4 shrink-0" />
            About Project
          </Link>
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          {user?.isDemo && (
            <div className="px-3 py-1.5 rounded-lg bg-accent/15 border border-accent/30 text-[11px] font-medium text-accent">
              Demo Mode Active ({user.fullName})
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-rose-500/20 hover:text-rose-200 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-navy hover:bg-slate-100"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-xs font-medium text-ink-secondary">
                {user?.department} • {user?.yearOfStudy}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/app/credits"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-light text-amber-800 text-xs font-bold border border-accent/30 hover:bg-accent/20 transition-colors"
            >
              <Coins className="w-3.5 h-3.5 text-amber-600" />
              {user?.creditBalance ?? 0} Credits
            </Link>

            <Link
              to="/app/notifications"
              className="relative p-2 rounded-xl text-ink-secondary hover:bg-slate-100 hover:text-navy transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-accent text-navy text-[10px] font-extrabold flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>

            <Link
              to="/app/profile"
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-slate-100 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-navy text-white text-xs font-bold flex items-center justify-center">
                {user?.fullName?.charAt(0).toUpperCase() || 'S'}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-bold text-ink leading-tight">{user?.fullName}</p>
                <p className="text-[11px] text-ink-secondary">{user?.studentId}</p>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
