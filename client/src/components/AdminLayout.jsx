import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const { firebaseUser, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/admin/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-900/95 text-white backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5">
          <div className="flex items-center gap-4">
            <Link to="/admin" className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm text-white shadow-sm">
                ✦
              </span>
              <span>EventPlatform</span>
              <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-xs font-semibold text-indigo-200 ring-1 ring-indigo-400/30">
                Admin
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <span className="hidden rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300 sm:inline">
              {firebaseUser?.email}
            </span>
            <button
              onClick={handleLogout}
              className="rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-1.5 text-sm font-medium text-white transition hover:bg-slate-700"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
