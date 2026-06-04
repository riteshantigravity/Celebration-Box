import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAdminView } from '../../context/AdminViewContext';
import {
  LayoutDashboard,
  Truck,
  Package,
  Layers,
  Tag,
  Sparkles,
  Users,
  Store,
  LogOut,
  Shield,
  Bell,
  Gift,
  AlertTriangle,
  History
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview & Insights', icon: LayoutDashboard },
  { id: 'orders', label: 'Orders & Shipments', icon: Truck },
  { id: 'products', label: 'Products & Hampers', icon: Package },
  { id: 'categories', label: 'Categories & Occasions', icon: Gift },
  { id: 'occasion-panels', label: 'Homepage Panels', icon: Sparkles },
  { id: 'customizer', label: 'Box Customizer Items', icon: Layers },
  { id: 'coupons', label: 'Coupons & Promos', icon: Tag },
  { id: 'festivals', label: 'Festival Campaigns', icon: Sparkles },
  { id: 'customers', label: 'Customer Records', icon: Users }
];

export default function AdminLayout({
  activeTab,
  onTabChange,
  insightCount = 0,
  children,
}) {
  const { user, logout } = useAuth();
  const { enterStorefront } = useAdminView();
  const [themeMode, setThemeMode] = useState('system');

  useEffect(() => {
    const savedMode = window.localStorage.getItem('celebrationbox-admin-theme');
    if (savedMode && savedMode !== 'light') setThemeMode(savedMode);
    else setThemeMode('system');
  }, []);

  useEffect(() => {
    window.localStorage.setItem('celebrationbox-admin-theme', themeMode);
  }, [themeMode]);

  const themeClass = `theme-${themeMode}`;

  return (
    <div className={`admin-console min-h-screen text-[#4A3E3D] flex transition-all duration-300 ${themeClass}`}>
      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col border-r border-[#EADEC9] bg-white/60 shrink-0 shadow-luxury backdrop-blur-xl">
        <div className="p-5 border-b border-[#EADEC9] bg-white/75">
          <Link to="/admin" className="flex items-center gap-2.5 group">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-burgundy to-gold-rose text-white border border-white/50 flex items-center justify-center shadow-md">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-burgundy font-semibold">
                Admin Console
              </p>
              <p className="text-sm font-semibold text-charcoal leading-tight">Celebration Box</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto bg-white/40">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition-all duration-200 ${
                activeTab === id
                  ? 'bg-gradient-to-r from-burgundy to-gold-rose text-white border border-white/40 font-semibold shadow-md transform translate-y-[1px]'
                  : 'text-[#6B5E5B] hover:text-[#2F2224] hover:bg-burgundy/5 border border-transparent'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0 opacity-90" />
              <span className="truncate">{label}</span>
              {id === 'overview' && insightCount > 0 && (
                <span className="ml-auto bg-burgundy text-white text-[10px] font-bold min-w-[1.25rem] h-5 px-1.5 rounded-full flex items-center justify-center shadow-sm">
                  {insightCount > 9 ? '9+' : insightCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-[#EADEC9] bg-white/75 space-y-2">
          <button
            type="button"
            onClick={enterStorefront}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-[#4A3E3D] hover:bg-[#FAF6F0] border border-[#EADEC9] shadow-sm transition-all hover:translate-y-[-1px] admin-chip"
          >
            <Store className="h-4 w-4 text-emerald-600" />
            View live site
          </button>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-[#800020] hover:bg-rose-50 border border-transparent transition-all"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-40 border-b border-[#EADEC9] bg-white/80 backdrop-blur-md shadow-sm">
          <div className="px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 lg:hidden">
              <Gift className="h-6 w-6 text-burgundy" />
              <span className="font-semibold text-charcoal text-sm">Admin Console</span>
            </div>
            <div className="hidden lg:block min-w-0 flex-1">
              <h1 className="text-base font-bold text-charcoal tracking-tight font-serif truncate">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'Overview'}
              </h1>
              <p className="text-[10px] text-[#6B5E5B] mt-0.5 truncate">
                Manage premium custom hampers, customer profiles, security, support, and audit operations logs
              </p>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 ml-auto flex-shrink-0">
              {insightCount > 0 && (
                <span className="hidden sm:flex items-center gap-1 text-[9px] text-burgundy bg-burgundy/10 border border-burgundy/20 px-2 py-0.5 rounded-full shadow-sm flex-shrink-0">
                  <Bell className="h-2.5 w-2.5" />
                  {insightCount} action{insightCount !== 1 ? 's' : ''} suggested
                </span>
              )}
              <div className="hidden sm:flex items-center gap-2 rounded-full border border-[#EADEC9] bg-white/80 px-2 py-1 shadow-sm">
                <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#6B5E5B]">Theme</span>
                <select
                  value={themeMode}
                  onChange={(e) => setThemeMode(e.target.value)}
                  className="text-[10px] font-semibold rounded-full bg-white px-3 py-1 border border-[#D7C396] text-[#4A3E3D] focus:outline-none"
                >
                  <option value="system">System</option>
                  <option value="dark">Dark</option>
                </select>
              </div>
              <button
                type="button"
                onClick={enterStorefront}
                className="lg:hidden text-[9px] font-semibold uppercase tracking-wider px-2 py-1 rounded-lg border border-emerald-500/30 text-emerald-700 bg-emerald-50 flex-shrink-0"
              >
                Live site
              </button>
              <div className="text-right hidden sm:block pl-2 border-l border-[#EADEC9] min-w-0 max-w-[100px]">
                <p className="text-[9px] font-semibold text-charcoal truncate">
                  {user?.full_name}
                </p>
                <p className="text-[8px] text-[#6B5E5B] truncate">Platform Administrator</p>
              </div>
            </div>
          </div>

          {/* Mobile nav */}
          <div className="lg:hidden px-2 pb-2 overflow-x-auto flex gap-1 scrollbar-hide bg-white/65">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={`flex items-center gap-1.5 shrink-0 px-3 py-2 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all ${
                  activeTab === id
                    ? 'bg-gradient-to-r from-burgundy to-gold-rose text-white shadow-sm'
                    : 'text-[#6B5E5B] bg-white border border-[#EADEC9]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label.split(' ')[0]}
              </button>
            ))}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden admin-console-main">
          {children}
        </main>
      </div>
    </div>
  );
}
