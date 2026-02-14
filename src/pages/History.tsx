import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';
import { Loader2 } from 'lucide-react';
import { Toaster, toast } from 'sonner';

export default function History() {
  const { user } = useAuth();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    async function fetchReports() {
      try {
        const { data, error } = await supabase
          .from('eod_reports')
          .select('*')
          .eq('user_id', user!.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setReports(data || []);
      } catch (error: any) {
        toast.error('Failed to load history: ' + error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchReports();
  }, [user]);

  if (loading) {
    return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Toaster position="top-right" />
      <h1 className="text-3xl font-bold">Your History</h1>

      {reports.length === 0 ? (
        <p className="text-muted-foreground">No reports found.</p>
      ) : (
        <div className="grid gap-4">
          {reports.map((report) => (
            <div key={report.id} className="p-4 border rounded-lg shadow-sm bg-card hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-lg">
                  {format(new Date(report.created_at), 'PPP p')}
                </span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${report.sent_to_slack ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                  {report.sent_to_slack ? 'Sent to Slack' : 'Draft'}
                </span>
              </div>
              <div className="text-sm text-foreground whitespace-pre-wrap">
                {report.ai_generated_report}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
