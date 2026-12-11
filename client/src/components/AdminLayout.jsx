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
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-slate-800 bg-slate-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-4">
            <Link to="/admin" className="text-lg font-bold text-white">
              EventPlatform <span className="rounded bg-indigo-500 px-2 py-0.5 text-xs font-semibold">Admin</span>
            </Link>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-slate-300 sm:inline">{firebaseUser?.email}</span>
            <button
              onClick={handleLogout}
              className="rounded-lg border border-slate-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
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
