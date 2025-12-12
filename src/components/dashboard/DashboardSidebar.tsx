import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import {
  Train,
  LayoutDashboard,
  Building2,
  Users,
  Bell,
  Settings,
  LogOut,
  TrainFront,
  MessageSquare,
  Send,
  Shield,
  Menu,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from './ThemeToggle';
import { useState } from 'react';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

const adminNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard/admin', icon: <LayoutDashboard className="w-5 h-5" /> },
  { label: 'Trains', href: '/dashboard/admin/trains', icon: <TrainFront className="w-5 h-5" /> },
  { label: 'Stations', href: '/dashboard/admin/stations', icon: <Building2 className="w-5 h-5" /> },
  { label: 'Users', href: '/dashboard/admin/users', icon: <Users className="w-5 h-5" /> },
  { label: 'Notifications', href: '/dashboard/admin/notifications', icon: <Bell className="w-5 h-5" /> },
  { label: 'Send Message', href: '/dashboard/admin/send', icon: <Send className="w-5 h-5" /> },
  { label: 'Settings', href: '/dashboard/admin/settings', icon: <Settings className="w-5 h-5" /> },
];

const stationMasterNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard/station-master', icon: <LayoutDashboard className="w-5 h-5" /> },
  { label: 'Station Trains', href: '/dashboard/station-master/trains', icon: <TrainFront className="w-5 h-5" /> },
  { label: 'Notifications', href: '/dashboard/station-master/notifications', icon: <Bell className="w-5 h-5" /> },
  { label: 'Send Alert', href: '/dashboard/station-master/send', icon: <Send className="w-5 h-5" /> },
  { label: 'Settings', href: '/dashboard/station-master/settings', icon: <Settings className="w-5 h-5" /> },
];

const locoPilotNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard/loco-pilot', icon: <LayoutDashboard className="w-5 h-5" /> },
  { label: 'My Train', href: '/dashboard/loco-pilot/train', icon: <TrainFront className="w-5 h-5" /> },
  { label: 'Messages', href: '/dashboard/loco-pilot/messages', icon: <MessageSquare className="w-5 h-5" /> },
  { label: 'Send Update', href: '/dashboard/loco-pilot/send', icon: <Send className="w-5 h-5" /> },
  { label: 'Settings', href: '/dashboard/loco-pilot/settings', icon: <Settings className="w-5 h-5" /> },
];

export function DashboardSidebar() {
  const { role, profile, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = role === 'admin' 
    ? adminNavItems 
    : role === 'station_master'
    ? stationMasterNavItems
    : locoPilotNavItems;

  const roleLabel = role === 'admin' 
    ? 'Administrator' 
    : role === 'station_master'
    ? 'Station Master'
    : 'Loco Pilot';

  const roleIcon = role === 'admin'
    ? <Shield className="w-5 h-5" />
    : role === 'station_master'
    ? <Building2 className="w-5 h-5" />
    : <TrainFront className="w-5 h-5" />;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-card border border-border"
      >
        {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Theme Toggle - Fixed Position */}
      <div className="fixed top-4 right-4 z-50">
        <ThemeToggle />
      </div>

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 bg-sidebar border-r border-sidebar-border transition-transform duration-300 lg:translate-x-0",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-sidebar-border">
            <Link to="/" className="flex items-center gap-3">
              <div className="p-2 rounded-xl gradient-primary">
                <Train className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-bold text-foreground">Railway MS</h1>
                <p className="text-xs text-muted-foreground">Management System</p>
              </div>
            </Link>
          </div>

          {/* User Info */}
          <div className="p-4 mx-4 mt-4 rounded-xl bg-sidebar-accent">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/20 text-primary">
                {roleIcon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sidebar-foreground truncate">{profile?.name || 'User'}</p>
                <p className="text-xs text-muted-foreground">{roleLabel}</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                      : "text-sidebar-foreground hover:bg-sidebar-accent"
                  )}
                >
                  {item.icon}
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-sidebar-border">
            <Button
              variant="ghost"
              className="w-full justify-start text-muted-foreground hover:text-destructive"
              onClick={handleLogout}
            >
              <LogOut className="w-5 h-5 mr-3" />
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  );
}
