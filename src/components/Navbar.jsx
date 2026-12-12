import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  ChevronDown,
  CheckCheck,
  UserCheck,
  Building2,
} from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/opportunities', label: 'Explore Opportunities' },
  { to: '/about', label: 'About Us' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { user, logout, notifications, unreadCount, markAllNotificationsRead } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [dashOpen, setDashOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const notifRef = useRef(null);
  const dashRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setDashOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (dashRef.current && !dashRef.current.contains(e.target)) {
        setDashOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const dashboardPath =
    user?.role === 'organization' ? '/dashboard/organization' : '/dashboard/volunteer';

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'glass-cream border-b border-cream-300/70 shadow-soft'
          : 'bg-cream-50/90 backdrop-blur-md border-b border-cream-200/60'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" aria-label="Voluntra Home" className="focus:outline-none">
          <Logo showTagline />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-forest-50 text-forest-700 font-semibold'
                    : 'text-forest-900/75 hover:text-forest-950 hover:bg-cream-200/60'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          {/* Dashboards Quick Switcher */}
          <div className="relative" ref={dashRef}>
            <button
              type="button"
              onClick={() => setDashOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                location.pathname.startsWith('/dashboard')
                  ? 'bg-forest-50 text-forest-700 font-semibold'
                  : 'text-forest-900/75 hover:text-forest-950 hover:bg-cream-200/60'
              }`}
            >
              <span>Dashboards</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${dashOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {dashOpen && (
              <div className="absolute left-0 mt-2 w-64 rounded-2xl border border-cream-300 bg-white p-2 shadow-elevated space-y-1">
                <Link
                  to="/dashboard/volunteer"
                  className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-forest-50 transition-colors"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest-100 text-forest-700 shrink-0">
                    <UserCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-forest-950">Person&apos;s Dashboard</p>
                    <p className="text-[11px] text-forest-700/80">
                      Hours, applications &amp; profile
                    </p>
                  </div>
                </Link>
                <Link
                  to="/dashboard/organization"
                  className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-teal-50 transition-colors"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-100 text-teal-700 shrink-0">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-forest-950">Organization Dashboard</p>
                    <p className="text-[11px] text-forest-700/80">
                      Post drives &amp; review applicants
                    </p>
                  </div>
                </Link>
              </div>
            )}
          </div>
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden lg:flex items-center gap-3">
          {!user ? (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-semibold text-forest-800 hover:text-forest-950 rounded-xl hover:bg-cream-200/60 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-5 py-2.5 text-sm font-semibold text-cream-50 bg-gradient-brand hover:bg-gradient-brand-hover rounded-xl shadow-soft hover:shadow-glow transition-all duration-200"
              >
                Sign Up
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              {/* Notifications */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  aria-label="Notifications"
                  className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-cream-300 bg-white text-forest-800 hover:border-teal-400 transition-colors"
                >
                  <Bell className="h-4.5 w-4.5" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-teal-600 px-1 text-[11px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-cream-300 bg-white p-3 shadow-elevated">
                    <div className="flex items-center justify-between px-2 pb-2 border-b border-cream-200">
                      <span className="text-sm font-bold text-forest-950">Notifications</span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900"
                        >
                          <CheckCheck className="h-3.5 w-3.5" />
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="mt-2 max-h-64 overflow-y-auto space-y-2">
                      {notifications.length === 0 ? (
                        <p className="py-6 text-center text-xs text-forest-700/70">
                          No notifications yet.
                        </p>
                      ) : (
                        notifications.slice(0, 6).map((n) => (
                          <div
                            key={n.id}
                            className={`rounded-xl p-2.5 text-xs ${
                              n.read
                                ? 'bg-cream-50 text-forest-800'
                                : 'bg-forest-50 text-forest-950 border border-forest-100'
                            }`}
                          >
                            <p className="font-semibold">{n.title}</p>
                            <p className="mt-0.5 text-forest-800/80 leading-relaxed">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-brand hover:bg-gradient-brand-hover px-4 py-2.5 text-sm font-semibold text-cream-50 shadow-soft transition-all"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>{user.role === 'organization' ? 'Org Dashboard' : 'My Dashboard'}</span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                aria-label="Log out"
                title="Log out"
                className="inline-flex items-center gap-1.5 rounded-xl border border-cream-300 bg-white px-3 py-2.5 text-sm font-medium text-forest-800 hover:bg-cream-100 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden xl:inline">Logout</span>
              </button>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-cream-300 bg-white text-forest-900"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-cream-200 bg-cream-50 px-4 py-4 space-y-2 shadow-elevated">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `block rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-forest-100 text-forest-900 font-semibold'
                    : 'text-forest-900/80 hover:bg-cream-200/60'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          <div className="pt-2 border-t border-cream-200 grid grid-cols-2 gap-2">
            <Link
              to="/dashboard/volunteer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-forest-200 bg-white px-3 py-2.5 text-xs font-semibold text-forest-900"
            >
              <UserCheck className="h-3.5 w-3.5 text-teal-600" />
              Volunteer Hub
            </Link>
            <Link
              to="/dashboard/organization"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-teal-200 bg-white px-3 py-2.5 text-xs font-semibold text-forest-900"
            >
              <Building2 className="h-3.5 w-3.5 text-teal-600" />
              Org Hub
            </Link>
          </div>

          <div className="pt-2 border-t border-cream-200 flex flex-col gap-2">
            {!user ? (
              <>
                <Link
                  to="/login"
                  className="w-full text-center rounded-xl border border-forest-200 bg-white px-4 py-2.5 text-sm font-semibold text-forest-900"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="w-full text-center rounded-xl bg-gradient-brand px-4 py-2.5 text-sm font-semibold text-cream-50 shadow-soft"
                >
                  Sign Up
                </Link>
              </>
            ) : (
              <>
                <Link
                  to={dashboardPath}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-brand px-4 py-2.5 text-sm font-semibold text-cream-50"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>
                    {user.role === 'organization' ? 'Organization Dashboard' : 'Volunteer Dashboard'}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-sm font-semibold text-forest-900"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout ({user.fullName})</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
