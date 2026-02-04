import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  CalendarDays, 
  CheckSquare, 
  Settings, 
  Sun, 
  ChevronLeft, 
  ChevronRight,
  Sparkles,
  LayoutDashboard
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  children: React.ReactNode;
}

export function Layout({ children }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const navItems = [
    { path: '/', icon: Sun, label: 'Hoje' },
    { path: '/calendar', icon: CalendarDays, label: 'Calendário' },
    { path: '/tasks', icon: CheckSquare, label: 'Todas as Tarefas' },
    { path: '/assistant', icon: Sparkles, label: 'Assistente' },
    { path: '/settings', icon: Settings, label: 'Configurações' },
  ];

  return (
    <div className="flex h-screen bg-background flex-col md:flex-row">
      {/* Sidebar */}
      <aside
        className={cn(
          'hidden md:flex flex-col bg-sidebar transition-all duration-300 ease-in-out',
          collapsed ? 'w-16' : 'w-64'
        )}
        style={{ background: 'var(--gradient-sidebar)' }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-sidebar-border">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-sidebar-primary">
            <LayoutDashboard className="w-5 h-5 text-sidebar-primary-foreground" />
          </div>
          {!collapsed && (
            <span className="font-semibold text-sidebar-foreground animate-fade-in">
              Smart Planner
            </span>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-4 space-y-1">
          {navItems.map(({ path, icon: Icon, label }) => {
            const isActive = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className={cn('nav-item', isActive && 'active')}
                title={collapsed ? label : undefined}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {!collapsed && (
                  <span className="animate-fade-in">{label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center p-3 mx-2 mb-4 rounded-lg hover:bg-sidebar-accent transition-colors text-sidebar-foreground/60 hover:text-sidebar-foreground"
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <>
              <ChevronLeft className="w-5 h-5" />
              <span className="ml-2 text-sm">Recolher</span>
            </>
          )}
        </button>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto pb-20 md:pb-0">
        {children}
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur">
        <div className="grid grid-cols-5 gap-1 px-2 py-2">
          {navItems.map(({ path, icon: Icon, label }) => {
            const isActive = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className={cn(
                  'flex flex-col items-center gap-1 rounded-md py-1.5 text-[10px] text-muted-foreground',
                  isActive && 'bg-primary/10 text-primary'
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="leading-tight text-center line-clamp-2">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
