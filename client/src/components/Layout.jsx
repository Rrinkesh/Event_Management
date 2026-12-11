import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { assetUrl } from '../lib/assets';
import { buttonSecondary } from '../lib/ui';

const navClass = ({ isActive }) =>
  `rounded-xl px-3.5 py-2 text-sm font-medium transition ${
    isActive
      ? 'bg-indigo-50 text-indigo-700 shadow-xs'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`;

const mobileNavClass = ({ isActive }) =>
  `block rounded-xl px-3.5 py-2.5 text-sm font-medium ${
    isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-100'
  }`;

export default function Layout() {
  const { org, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-6">
            <Link to="/dashboard" className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-slate-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-sm text-white shadow-sm">
                ✦
              </span>
              <span>EventPlatform</span>
            </Link>
            <nav className="hidden gap-1 md:flex">
              <NavLink to="/dashboard" className={navClass}>Dashboard</NavLink>
              <NavLink to="/events" className={navClass}>Events</NavLink>
              <NavLink to="/events/new" className={navClass}>New event</NavLink>
              <NavLink to="/profile" className={navClass}>Profile</NavLink>
              <Link to="/" className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900">
                Public events
              </Link>
            </nav>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/profile"
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-3 text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50/50"
            >
              {org?.logoUrl ? (
                <img src={assetUrl(org.logoUrl)} alt="" className="h-6 w-6 rounded-full object-cover" />
              ) : (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                  {org?.name?.charAt(0)?.toUpperCase() || 'O'}
                </span>
              )}
              <span className="max-w-[150px] truncate">{org?.name}</span>
            </Link>
            <button onClick={logout} className={buttonSecondary}>Log out</button>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {menuOpen && (
          <div className="space-y-1 border-t border-slate-100 bg-white px-4 py-3 md:hidden">
            <NavLink to="/dashboard" className={mobileNavClass} onClick={() => setMenuOpen(false)}>Dashboard</NavLink>
            <NavLink to="/events" className={mobileNavClass} onClick={() => setMenuOpen(false)}>Events</NavLink>
            <NavLink to="/events/new" className={mobileNavClass} onClick={() => setMenuOpen(false)}>New event</NavLink>
            <NavLink to="/profile" className={mobileNavClass} onClick={() => setMenuOpen(false)}>Profile</NavLink>
            <Link to="/" className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100" onClick={() => setMenuOpen(false)}>
              Public events
            </Link>
            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <div className="flex items-center gap-2 text-sm text-slate-700">
                {org?.logoUrl && (
                  <img src={assetUrl(org.logoUrl)} alt="" className="h-7 w-7 rounded-full border object-cover" />
                )}
                <span className="font-medium">{org?.name}</span>
              </div>
              <button onClick={logout} className={buttonSecondary}>Log out</button>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
