import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { OnlineIndicator } from '@/components/shared/OnlineStatus';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  FileText, 
  Pill, 
  FlaskConical,
  Settings,
  LogOut,
  User,
  ClipboardList,
  Receipt,
  Activity,
  Stethoscope,
  UserPlus,
  Package,
  History,
  ChevronLeft,
  ChevronRight,
  Shield
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

const roleNavItems: Record<string, NavItem[]> = {
  admin: [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { label: 'User Management', href: '/admin/users', icon: Users },
    { label: 'System Config', href: '/admin/config', icon: Settings },
    { label: 'Reports', href: '/admin/reports', icon: FileText },
    { label: 'Audit Logs', href: '/admin/audit', icon: History },
  ],
  doctor: [
    { label: 'Dashboard', href: '/doctor', icon: LayoutDashboard },
    { label: 'Appointments', href: '/doctor/appointments', icon: Calendar },
    { label: 'Patient Records', href: '/doctor/patients', icon: ClipboardList },
    { label: 'Diagnosis', href: '/doctor/diagnosis', icon: Stethoscope },
    { label: 'Lab Requests', href: '/doctor/lab-requests', icon: FlaskConical },
  ],
  nurse: [
    { label: 'Dashboard', href: '/nurse', icon: LayoutDashboard },
    { label: 'Vitals', href: '/nurse/vitals', icon: Activity },
    { label: 'Patient Notes', href: '/nurse/notes', icon: FileText },
  ],
  receptionist: [
    { label: 'Dashboard', href: '/reception', icon: LayoutDashboard },
    { label: 'Patient Registration', href: '/reception/register', icon: UserPlus },
    { label: 'Appointments', href: '/reception/appointments', icon: Calendar },
    { label: 'Billing', href: '/reception/billing', icon: Receipt },
  ],
  lab_technician: [
    { label: 'Dashboard', href: '/lab', icon: LayoutDashboard },
    { label: 'Test Requests', href: '/lab/requests', icon: ClipboardList },
    { label: 'Results', href: '/lab/results', icon: FlaskConical },
  ],
  pharmacist: [
    { label: 'Dashboard', href: '/pharmacy', icon: LayoutDashboard },
    { label: 'Inventory', href: '/pharmacy/inventory', icon: Package },
    { label: 'Dispensing', href: '/pharmacy/dispensing', icon: Pill },
  ],
};

const commonNavItems: NavItem[] = [
  { label: 'Profile', href: '/profile', icon: User },
  { label: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (!user) return null;

  const navItems = roleNavItems[user.role] || [];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const roleLabel = user.role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());

  return (
    <motion.aside
      initial={{ width: isCollapsed ? 80 : 260 }}
      animate={{ width: isCollapsed ? 80 : 260 }}
      transition={{ duration: 0.2 }}
      className="fixed left-0 top-0 z-40 h-screen bg-sidebar border-r border-sidebar-border flex flex-col"
    >
      {/* Logo & Brand */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-sidebar-border">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground font-bold text-lg">
          M
        </div>
        {!isCollapsed && (
          <div>
            <h1 className="font-bold text-sidebar-accent-foreground">MedCare</h1>
            <p className="text-xs text-sidebar-foreground">Hospital Management</p>
          </div>
        )}
      </div>

      {/* User Info */}
      <div className="px-4 py-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sidebar-accent text-sidebar-accent-foreground font-medium text-sm">
            {user.firstName[0]}{user.lastName[0]}
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-accent-foreground truncate">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-sidebar-foreground">{roleLabel}</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        <div className="space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isActive 
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground' 
                    : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                )}
              >
                <item.icon className="h-5 w-5 flex-shrink-0" />
                {!isCollapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </div>

        <div className="mt-6 pt-6 border-t border-sidebar-border">
          <div className="space-y-1">
            {commonNavItems.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    isActive 
                      ? 'bg-sidebar-primary text-sidebar-primary-foreground' 
                      : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                  )}
                >
                  <item.icon className="h-5 w-5 flex-shrink-0" />
                  {!isCollapsed && <span>{item.label}</span>}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border space-y-3">
        {!isCollapsed && <OnlineIndicator />}
        
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="w-full justify-start text-sidebar-foreground hover:text-destructive hover:bg-destructive/10"
        >
          <LogOut className="h-5 w-5 mr-3" />
          {!isCollapsed && <span>Logout</span>}
        </Button>
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-20 flex h-6 w-6 items-center justify-center rounded-full border bg-background shadow-sm hover:bg-muted"
      >
        {isCollapsed ? (
          <ChevronRight className="h-4 w-4" />
        ) : (
          <ChevronLeft className="h-4 w-4" />
        )}
      </button>
    </motion.aside>
  );
}
