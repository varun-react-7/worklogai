import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useProfile } from '../hooks/useProfile';
import { format } from 'date-fns';
import { 
  Loader2, 
  Users, 
  FileText, 
  Plus, 
  Search, 
  History,
  X,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { createClient } from '@supabase/supabase-js';

// --- Components ---

const StatsCard = ({ title, value, icon: Icon, color }: any) => (
  <div className="p-6 rounded-xl border bg-card text-card-foreground shadow-sm flex items-center gap-4">
    <div className={`p-3 rounded-full ${color} bg-opacity-10`}>
      <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
    </div>
    <div>
      <p className="text-sm font-medium text-muted-foreground">{title}</p>
      <h3 className="text-2xl font-bold">{value}</h3>
    </div>
  </div>
);

const CreateUserModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Use a temporary client to avoid logging out the admin
      const tempSupabase = createClient(
        import.meta.env.VITE_SUPABASE_URL,
        import.meta.env.VITE_SUPABASE_ANON_KEY,
        { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }
      );

      const { error } = await tempSupabase.auth.signUp({
        email,
        password,
      });

      if (error) throw error;
      
      // If there's a specific 'users' or 'profiles' table that needs manual insertion, do it here.
      // Assuming Supabase Trigger handles profile creation or it's not strictly required for Auth.
      
      toast.success('User created successfully! They can now log in.');
      onClose();
      setEmail('');
      setPassword('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-background rounded-lg shadow-lg w-full max-w-md overflow-hidden border">
        <div className="p-4 border-b flex justify-between items-center bg-muted/50">
          <h3 className="font-semibold text-lg">Add New User</h3>
          <Button variant="ghost" size="sm" onClick={onClose}><X className="w-4 h-4" /></Button>
        </div>
        <form onSubmit={handleCreate} className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Email</label>
            <Input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="user@example.com" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Password</label>
            <Input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" minLength={6} />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create User
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

const UserHistoryView = ({ userId, userName, onClose }: { userId: string, userName: string, onClose: () => void }) => {
  const { data: history = [], isLoading } = useQuery({
    queryKey: ['user_history', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('eod_reports')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-background rounded-xl shadow-lg w-full max-w-4xl h-[80vh] flex flex-col border">
        <div className="p-4 border-b flex justify-between items-center bg-muted/50">
           <div className="flex items-center gap-2">
             <History className="w-5 h-5 text-primary" />
             <h3 className="font-semibold text-lg">History for {userName}</h3>
           </div>
           <Button variant="ghost" size="sm" onClick={onClose}><X className="w-4 h-4" /></Button>
        </div>
        
        <div className="flex-1 overflow-auto p-6 bg-muted/10">
          {isLoading ? (
            <div className="flex justify-center py-10"><Loader2 className="animate-spin" /></div>
          ) : history.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">No reports found for this user.</div>
          ) : (
             <div className="space-y-4">
               {history.map((report: any) => (
                 <div key={report.id} className="bg-card p-4 rounded-lg border shadow-sm">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <span className="font-semibold text-base">{format(new Date(report.created_at), 'PPP')}</span>
                        <p className="text-xs text-muted-foreground">{format(new Date(report.created_at), 'p')}</p>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1 ${report.sent_to_slack ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {report.sent_to_slack ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        {report.sent_to_slack ? 'Sent' : 'Draft'}
                      </span>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-4 text-sm mt-4">
                       <div className="bg-muted/30 p-3 rounded">
                         <span className="text-xs font-bold text-emerald-600 block mb-1">COMPLETED TASKS</span>
                         <p className="whitespace-pre-wrap text-muted-foreground">{report.today_tasks}</p>
                       </div>
                       <div className="bg-muted/30 p-3 rounded">
                         <span className="text-xs font-bold text-blue-600 block mb-1">PLAN FOR TOMORROW</span>
                         <p className="whitespace-pre-wrap text-muted-foreground">{report.tomorrow_tasks}</p>
                       </div>
                    </div>
                 </div>
               ))}
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default function Admin() {
  const { profile, loading: profileLoading } = useProfile();
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [viewingHistoryUser, setViewingHistoryUser] = useState<{id: string, name: string} | null>(null);

  // 1. Fetch High Level Stats
  const { data: stats } = useQuery({
    queryKey: ['admin_stats'],
    queryFn: async () => {
       // Parallel requests for efficiency
       const [eod, poa, users] = await Promise.all([
          supabase.from('eod_reports').select('*', { count: 'exact', head: true }),
          supabase.from('eod_reports').select('*', { count: 'exact', head: true }).neq('tomorrow_tasks', ''),
          supabase.from('users').select('*', { count: 'exact', head: true }) 
       ]);
       return {
          eodCount: eod.count || 0,
          poaCount: poa.count || 0,
          userCount: users.count || 0
       };
    },
    enabled: !!profile && (profile.role === 'admin' || profile.role === 'manager'),
    refetchInterval: 30000 // Refresh every 30s
  });

  // 2. Fetch Users List
  const { data: users = [], isLoading: usersLoading } = useQuery({
     queryKey: ['admin_users_list'],
     queryFn: async () => {
        // Fetch users with role relation for robustness
        const { data, error } = await supabase
           .from('users')
           .select(`
              id, 
              name, 
              email, 
              created_at, 
              role,
              role_data:role_id ( name )
           `)
           .order('created_at', { ascending: false });
        
        if (error) {
           console.error('Error fetching users:', error);
           toast.error('Failed to load user list.');
           throw error; 
        }
        
        return data.map((u: any) => ({
            ...u,
            // Prioritize relation name, fall back to column, then default
            role: u.role_data?.name || u.role || 'user'
        })) || [];
     },
     enabled: !!profile && (profile.role === 'admin' || profile.role === 'manager'),
  });

  if (profileLoading) {
    return <div className="flex justify-center p-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (profile && profile.role !== 'admin' && profile.role !== 'manager') {
    return (
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-8">
            <h1 className="text-3xl font-bold text-red-500 mb-2">Access Denied</h1>
            <p className="text-muted-foreground">You do not have permission to view this dashboard.</p>
        </div>
    );
  }

  const filteredUsers = users.filter((u: any) => 
     (u.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) || 
     (u.email?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-10">
      <Toaster position="top-right" />
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Console</h1>
          <p className="text-muted-foreground mt-1">Manage users, view reports, and monitor system activity.</p>
        </div>
        <div className="flex items-center gap-3">
             <div className="bg-muted/50 px-3 py-1 rounded-md text-xs font-medium border">
                Logged in as <span className="text-primary">{profile?.role}</span>
             </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <StatsCard 
            title="Total EOD Reports" 
            value={stats?.eodCount ?? '-'} 
            icon={FileText} 
            color="bg-emerald-500" 
        />
        <StatsCard 
            title="Total POAs" 
            value={stats?.poaCount ?? '-'} 
            icon={CheckCircle2} 
            color="bg-blue-500" 
        />
        <StatsCard 
            title="Registered Users" 
            value={stats?.userCount ?? '-'} 
            icon={Users} 
            color="bg-purple-500" 
        />
      </div>

      {/* User Management Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-card p-4 rounded-lg border shadow-sm">
           <h2 className="text-xl font-bold flex items-center gap-2">
             <Users className="w-5 h-5" />
             User Management
           </h2>
           <div className="flex items-center gap-3 w-full sm:w-auto">
             <div className="relative w-full sm:w-64">
               <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
               <Input 
                 placeholder="Search users..." 
                 className="pl-9" 
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
               />
             </div>
             <Button onClick={() => setShowCreateUser(true)}>
               <Plus className="w-4 h-4 mr-2" />
               Add User
             </Button>
           </div>
        </div>

        {/* Users Table */}
        <div className="rounded-lg border bg-card text-card-foreground shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-xs uppercase text-muted-foreground font-semibold">
                <tr>
                  <th className="px-6 py-4">Name / Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Joined</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {usersLoading ? (
                  <tr><td colSpan={4} className="p-8 text-center text-muted-foreground">Loading users...</td></tr>
                ) : filteredUsers.length === 0 ? (
                  <tr><td colSpan={4} className="p-8 text-center text-muted-foreground">No users found.</td></tr>
                ) : (
                  filteredUsers.map((u: any) => (
                    <tr key={u.id} className="hover:bg-muted/50 transition-colors">
                      <td className="px-6 py-4 font-medium">
                        <div className="flex flex-col">
                          <span className="text-foreground">{u.name || 'Unnamed'}</span>
                          <span className="text-xs text-muted-foreground">{u.email}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${u.role === 'admin' ? 'bg-purple-100 text-purple-800 border-purple-200' : 'bg-gray-100 text-gray-800 border-gray-200'}`}>
                          {u.role || 'user'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {u.created_at ? format(new Date(u.created_at), 'MMM d, yyyy') : '-'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button 
                           variant="outline" 
                           size="sm"
                           onClick={() => setViewingHistoryUser(u)}
                        >
                          View History
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <CreateUserModal isOpen={showCreateUser} onClose={() => setShowCreateUser(false)} />
      
      {viewingHistoryUser && (
        <UserHistoryView 
            userId={viewingHistoryUser.id} 
            userName={viewingHistoryUser.name || viewingHistoryUser.name || 'User'} 
            onClose={() => setViewingHistoryUser(null)} 
        />
      )}
    </div>
  );
}
