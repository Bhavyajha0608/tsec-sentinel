import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  UploadCloud, 
  Bell, 
  Sliders, 
  BarChart3, 
  Shield, 
  LogOut,
  GraduationCap,
  User
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export function Sidebar({ mobileOpen, setMobileOpen }) {
  const { user, logout, isAdmin } = useAuth();

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/students', label: 'Student Matrix', icon: Users },
    { to: '/upload', label: 'Data Ingestion', icon: UploadCloud },
    { to: '/notifications', label: 'Alerts & Dispatch', icon: Bell },
    { to: '/analytics', label: 'Cohort Analytics', icon: BarChart3 },
    ...(isAdmin ? [{ to: '/rules', label: 'Rule Configuration', icon: Sliders }] : [])
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`
        fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#0B1524] text-slate-100 flex flex-col border-r border-[#1A293E]
        transition-transform duration-300 ease-in-out lg:translate-x-0
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Brand Header */}
        <div className="p-5 border-b border-[#1A293E] flex items-center space-x-3 bg-[#0B1524]">
          <div className="w-10 h-10 rounded-xl bg-[#1E3A5F] border border-[#2D5282] flex items-center justify-center shadow-sm">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-extrabold text-lg tracking-tight text-white">TSEC</span>
              <span className="text-slate-300 font-bold text-lg">Sentinel</span>
            </div>
            <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">
              Student Welfare Platform
            </p>
          </div>
        </div>

        {/* Institution Badge */}
        <div className="mx-4 mt-4 p-3 rounded-xl bg-[#132238] border border-[#1E3452] flex items-center space-x-2.5 shadow-sm">
          <GraduationCap className="w-4 h-4 text-slate-300 flex-shrink-0" />
          <div className="text-[11px] leading-tight">
            <p className="font-bold text-white truncate">Thadomal Shahani Engg.</p>
            <p className="text-slate-400 text-[10px]">Bandra (W), Mumbai</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => `
                  flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all
                  ${isActive
                    ? 'bg-[#1E3A5F] text-white border border-[#2D5282] shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-[#132238]'}
                `}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* User Card & Logout (No pics - blank neutral placeholder) */}
        <div className="p-4 border-t border-[#1A293E] bg-[#0E1A2C]">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-[#182840] border border-[#263C5C] flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4 text-slate-400" />
              </div>
              <div className="truncate">
                <p className="text-xs font-bold text-white truncate">{user?.name || 'Academic User'}</p>
                <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">{user?.role || 'Guest'}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
