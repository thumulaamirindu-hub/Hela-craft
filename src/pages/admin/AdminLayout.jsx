import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ExternalLink, LayoutDashboard, LogOut, MessageSquare, Package, Settings, ShoppingBag, Tag, Users } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/artisans', label: 'Artisans', icon: Users },
  { to: '/admin/categories', label: 'Categories', icon: Tag },
  { to: '/admin/messages', label: 'Messages', icon: MessageSquare },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const signOut = async () => {
    await base44.auth.logout();
    navigate('/login');
  };

  if (user && user.role !== 'admin') {
    return (
      <div className="dark flex min-h-screen items-center justify-center bg-background px-6">
        <div className="max-w-sm text-center">
          <p className="font-heading text-3xl">Owner access only</p>
          <p className="mt-3 text-sm text-muted-foreground">
            This area is for the HELA store owner. If that is you, ask the app owner to make your
            account an admin.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/" className="btn-outline">Back to the shop</Link>
            <button onClick={signOut} className="btn-primary">Sign out</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dark min-h-screen bg-background text-foreground">
      <div className="flex min-h-screen">
        <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-card lg:flex">
          <Link to="/admin" className="border-b border-border px-6 py-5 font-heading text-2xl font-semibold">
            HELA<span className="text-primary">.</span>
            <span className="ml-2 font-body text-[9px] uppercase tracking-[0.2em] text-muted-foreground">Admin</span>
          </Link>

          <nav className="flex-1 space-y-1 p-3">
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 text-[13px] transition-colors ${
                    isActive ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground'
                  }`
                }
              >
                <Icon className="h-4 w-4" strokeWidth={1.5} />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="space-y-1 border-t border-border p-3">
            <Link to="/" className="flex items-center gap-3 px-3 py-2.5 text-[13px] text-muted-foreground hover:text-foreground">
              <ExternalLink className="h-4 w-4" strokeWidth={1.5} /> View store
            </Link>
            <button onClick={signOut} className="flex w-full items-center gap-3 px-3 py-2.5 text-[13px] text-muted-foreground hover:text-foreground">
              <LogOut className="h-4 w-4" strokeWidth={1.5} /> Sign out
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="border-b border-border bg-card">
            <div className="flex items-center justify-between px-5 py-4 lg:px-8">
              <p className="font-heading text-xl lg:hidden">HELA<span className="text-primary">.</span> Admin</p>
              <p className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground lg:block">
                {user?.full_name || user?.email} · Owner
              </p>
              <div className="flex items-center gap-4">
                <Link to="/" className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground hover:text-primary">
                  View store ↗
                </Link>
                <button onClick={signOut} className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground hover:text-primary lg:hidden">
                  Sign out
                </button>
              </div>
            </div>

            <nav className="flex gap-1 overflow-x-auto px-3 pb-2 lg:hidden">
              {links.map(({ to, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `whitespace-nowrap px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] ${
                      isActive ? 'bg-secondary text-foreground' : 'text-muted-foreground'
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>
          </header>

          <main className="px-5 py-8 lg:px-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}