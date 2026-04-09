import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Activity, LayoutDashboard, UserPlus, Menu, X, LogOut, User } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { signOut, fullName, role } = useAuth();

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/new-patient', label: role === 'doctor' ? 'New Assessment' : 'Submit Symptoms', icon: UserPlus },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
                <Activity className="text-primary-foreground" size={20} />
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground leading-tight">OncoAlert</h1>
                <p className="text-[10px] text-muted-foreground leading-tight font-medium tracking-wider uppercase">
                  AI Risk Detection
                </p>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map(item => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                    location.pathname === item.to
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                  )}
                >
                  <item.icon size={16} />
                  {item.label}
                </Link>
              ))}

              <div className="ml-4 flex items-center gap-2 border-l border-border pl-4">
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-accent text-xs font-medium text-accent-foreground">
                  <User size={12} />
                  <span className="capitalize">{role || 'user'}</span>
                </div>
                <span className="text-xs text-muted-foreground max-w-[120px] truncate">{fullName}</span>
                <Button variant="ghost" size="sm" onClick={signOut} className="gap-1 text-muted-foreground">
                  <LogOut size={14} />
                </Button>
              </div>
            </nav>

            {/* Mobile Toggle */}
            <button
              className="md:hidden p-2 rounded-lg text-muted-foreground hover:bg-accent"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <nav className="md:hidden border-t border-border bg-card px-4 py-3 space-y-1">
            {navItems.map(item => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  location.pathname === item.to
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                )}
              >
                <item.icon size={16} />
                {item.label}
              </Link>
            ))}
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-border mt-2 pt-3">
              <div className="flex items-center gap-2">
                <span className="capitalize text-xs font-medium bg-accent text-accent-foreground px-2 py-0.5 rounded">{role}</span>
                <span className="text-xs text-muted-foreground truncate">{fullName}</span>
              </div>
              <Button variant="ghost" size="sm" onClick={signOut}>
                <LogOut size={14} />
              </Button>
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {children}
      </main>

      {/* Disclaimer */}
      <footer className="border-t border-border py-3">
        <p className="text-xs text-muted-foreground text-center max-w-7xl mx-auto px-4">
          ⚠️ Disclaimer: OncoAlert provides decision support only and is not intended as a final medical diagnosis. Always consult qualified healthcare professionals.
        </p>
      </footer>
    </div>
  );
}
