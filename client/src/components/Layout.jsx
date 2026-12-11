import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { assetUrl } from '../lib/assets';
import { buttonSecondary } from '../lib/ui';

const navClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-100'
  }`;

const mobileNavClass = ({ isActive }) =>
  `block rounded-lg px-3 py-2 text-sm font-medium ${
    isActive ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'
  }`;

export default function Layout() {
  const { org, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-6">
            <Link to="/dashboard" className="text-lg font-bold text-indigo-600">
              EventPlatform
            </Link>
            <nav className="hidden gap-1 md:flex">
              <NavLink to="/dashboard" className={navClass}>Dashboard</NavLink>
              <NavLink to="/events" className={navClass}>Events</NavLink>
              <NavLink to="/events/new" className={navClass}>New event</NavLink>
              <NavLink to="/profile" className={navClass}>Profile</NavLink>
              <Link to="/" className="rounded-md px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100">
                Public events
              </Link>
            </nav>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <Link to="/profile" className="flex items-center gap-2 text-sm text-gray-700 hover:text-indigo-600">
              {org?.logoUrl && (
                <img src={assetUrl(org.logoUrl)} alt="" className="h-7 w-7 rounded-full border object-cover" />
              )}
              <span className="max-w-[160px] truncate">{org?.name}</span>
            </Link>
            <button onClick={logout} className={buttonSecondary}>Log out</button>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100 md:hidden"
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
          <div className="space-y-1 border-t border-gray-100 bg-white px-4 py-3 md:hidden">
            <NavLink to="/dashboard" className={mobileNavClass} onClick={() => setMenuOpen(false)}>Dashboard</NavLink>
            <NavLink to="/events" className={mobileNavClass} onClick={() => setMenuOpen(false)}>Events</NavLink>
            <NavLink to="/events/new" className={mobileNavClass} onClick={() => setMenuOpen(false)}>New event</NavLink>
            <NavLink to="/profile" className={mobileNavClass} onClick={() => setMenuOpen(false)}>Profile</NavLink>
            <Link to="/" className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100" onClick={() => setMenuOpen(false)}>
              Public events
            </Link>
            <div className="flex items-center justify-between border-t border-gray-100 pt-3">
              <div className="flex items-center gap-2 text-sm text-gray-700">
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
