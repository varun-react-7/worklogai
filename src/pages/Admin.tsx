import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useProfile } from '../hooks/useProfile';
import { format } from 'date-fns';
import { Loader2 } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';

export default function Admin() {
  const { user } = useAuth();
  const { profile, loading: profileLoading } = useProfile();

  const { data: reports = [], isLoading: reportsLoading, error } = useQuery({
    queryKey: ['admin_reports', user?.id],
    queryFn: async () => {
       const { data, error } = await supabase
          .from('eod_reports')
          .select(`
            *,
            users:user_id (name, email)
          `)
          .order('created_at', { ascending: false });

        if (error) {
           toast.error('Failed to load team reports: ' + error.message);
           throw error;
        }
        return data || [];
    },
    enabled: !!user && (profile?.role === 'admin' || profile?.role === 'manager'),
  });

  if (profileLoading || (reportsLoading && !!profile)) {
    return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;
  }

  if (profile && profile.role !== 'admin' && profile.role !== 'manager') {
    return <div className="p-8 text-center text-red-500">Access Denied. You are not an admin/manager.</div>
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Toaster position="top-right" />
      <h1 className="text-3xl font-bold">Team EOD Reports</h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {reports.map((report: any) => (
          <div key={report.id} className="p-4 border rounded-lg shadow-sm bg-card hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <span className="font-semibold text-sm text-muted-foreground">
                {report.users?.name || report.users?.email}
              </span>
              <span className="text-xs text-muted-foreground">
                {format(new Date(report.created_at), 'MMM d, h:mm a')}
              </span>
            </div>
            
            <div className="text-sm space-y-2">
              <div className="font-medium text-emerald-600 dark:text-emerald-400">Tasks Completed:</div>
              <p className="line-clamp-3 text-xs text-secondary-foreground">{report.today_tasks}</p>
              
              <div className="font-medium text-blue-600 dark:text-blue-400 mt-2">Plan for Tomorrow:</div>
              <p className="line-clamp-3 text-xs text-secondary-foreground">{report.tomorrow_tasks}</p>
              
              <div className="mt-4 pt-3 border-t">
                <div className="font-medium text-gray-900 dark:text-gray-100 mb-1">Generated Report:</div>
                <div className="text-xs bg-muted p-2 rounded whitespace-pre-wrap max-h-40 overflow-y-auto">
                    {report.ai_generated_report}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
