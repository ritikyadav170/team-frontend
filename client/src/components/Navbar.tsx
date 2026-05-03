"use client";
import Link from 'next/link';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ClipboardList, LayoutDashboard, Folders, LogOut, CheckCircle2 } from 'lucide-react';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const auth = useContext(AuthContext);
  const pathname = usePathname();

  if (!auth?.user) return null;

  const navItems = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Projects', href: '/projects', icon: Folders },
    { name: 'Tasks', href: '/tasks', icon: ClipboardList },
  ];

  return (
    <nav className="bg-slate-950 text-slate-300 w-64 min-h-screen p-6 flex flex-col border-r border-slate-800/50 shadow-2xl z-40">
      <div className="flex items-center gap-3 mb-10 px-2">
        <div className="bg-blue-600 p-1.5 rounded-lg">
          <CheckCircle2 className="text-white" size={24} />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-white">Task Manager</h1>
      </div>

      <div className="flex-1 space-y-1.5">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${isActive
                ? 'bg-blue-600/10 text-blue-400 font-medium'
                : 'hover:bg-slate-900 hover:text-white'
                }`}
            >
              <item.icon size={20} className={isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-blue-400 transition-colors'} />
              {item.name}
            </Link>
          );
        })}
      </div>

      <div className="border-t border-slate-800/50 pt-6 mt-auto">
        <div className="px-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold shadow-lg">
              {auth.user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold text-white truncate w-32">{auth.user.name}</p>
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">{auth.user.role}</p>
            </div>
          </div>
        </div>
        <button
          onClick={auth.logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-500/10 text-slate-400 hover:text-red-400 transition-all duration-200 group font-medium"
        >
          <LogOut size={20} className="group-hover:translate-x-1 transition-transform" />
          Logout
        </button>
      </div>
    </nav>
  );
}

