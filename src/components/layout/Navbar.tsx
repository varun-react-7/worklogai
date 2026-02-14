import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/button';
import { LayoutDashboard, History, Settings, LogOut, Shield } from 'lucide-react';
import { useProfile } from '../../hooks/useProfile';
import { ModeToggle } from '../mode-toggle';

export default function Navbar() {
  const { signOut } = useAuth();
  const { profile } = useProfile();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="border-b bg-card sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold tracking-tight flex items-center gap-2">
          <span>WorkLog<span className="text-primary">AI</span></span>
        </Link>
        
        <div className="flex items-center gap-2 md:gap-4">
          <ModeToggle />
          <Link to="/">
            <Button variant={isActive('/') ? 'secondary' : 'ghost'} size="sm" className="px-2 md:px-4">
              <LayoutDashboard className="h-4 w-4 md:mr-2" />
              <span className="hidden md:inline">Dashboard</span>
            </Button>
          </Link>
          
          <Link to="/history">
            <Button variant={isActive('/history') ? 'secondary' : 'ghost'} size="sm" className="px-2 md:px-4">
              <History className="h-4 w-4 md:mr-2" />
              <span className="hidden md:inline">History</span>
            </Button>
          </Link>

          {(profile?.role === 'admin' || profile?.role === 'manager') && (
            <Link to="/admin">
              <Button variant={isActive('/admin') ? 'secondary' : 'ghost'} size="sm" className="px-2 md:px-4">
                <Shield className="h-4 w-4 md:mr-2" />
                <span className="hidden md:inline">Team Reports</span>
              </Button>
            </Link>
          )}

          <Link to="/settings">
            <Button variant={isActive('/settings') ? 'secondary' : 'ghost'} size="sm" className="px-2 md:px-4">
              <Settings className="h-4 w-4 md:mr-2" />
              <span className="hidden md:inline">Settings</span>
            </Button>
          </Link>

          <Button 
            variant="ghost" 
            size="sm" 
            onClick={signOut} 
            className="text-red-600 dark:text-red-500 hover:text-red-700 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 px-2 md:px-4"
          >
            <LogOut className="h-4 w-4 md:mr-2" />
            <span className="hidden md:inline">Logout</span>
          </Button>
        </div>
      </div>
    </nav>
  );
}
