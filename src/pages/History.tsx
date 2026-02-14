import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';
import { Loader2 } from 'lucide-react';
import { Input } from '../components/ui/input.tsx'; 
import { Toaster, toast } from 'sonner';

export default function History() {
  const { user } = useAuth();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  // Initialize from session storage to persist filters
  const [startDate, setStartDate] = useState(sessionStorage.getItem('history_startDate') || '');
  const [endDate, setEndDate] = useState(sessionStorage.getItem('history_endDate') || '');

  // Save to session storage whenever filters change
  useEffect(() => {
    sessionStorage.setItem('history_startDate', startDate);
    sessionStorage.setItem('history_endDate', endDate);
  }, [startDate, endDate]);

  useEffect(() => {
    if (!user) return;

    async function fetchReports() {
      setLoading(true);
      try {
        let query = supabase
          .from('eod_reports')
          .select('*')
          .eq('user_id', user!.id)
          .order('created_at', { ascending: false });

        if (startDate) {
          query = query.gte('created_at', `${startDate}T00:00:00`);
        }
        if (endDate) {
          // Add 1 day to include the end date fully
          const end = new Date(endDate);
          end.setDate(end.getDate() + 1);
          query = query.lt('created_at', end.toISOString());
        }

        const { data, error } = await query;

        if (error) throw error;
        setReports(data || []);
      } catch (error: any) {
        toast.error('Failed to load history: ' + error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchReports();
  }, [user, startDate, endDate]);

  if (loading) {
    return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Toaster position="top-right" />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Your History</h1>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-sm font-medium whitespace-nowrap">From:</span>
                <Input 
                    type="date" 
                    className="cursor-pointer w-full sm:w-auto bg-background text-foreground border-input"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    onClick={(e) => e.currentTarget.showPicker()}
                />
            </div>
            
            <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-sm font-medium whitespace-nowrap">To:</span>
                <Input 
                    type="date" 
                    className="cursor-pointer w-full sm:w-auto bg-background text-foreground border-input"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    onClick={(e) => e.currentTarget.showPicker()}
                />
            </div>

            {(startDate || endDate) && (
                <button 
                  onClick={() => {setStartDate(''); setEndDate('');}}
                  className="text-xs text-muted-foreground hover:text-foreground underline whitespace-nowrap px-2"
                >
                  Clear
                </button>
            )}
        </div>
      </div>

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
                <div className="flex items-center gap-2">
                  {report.channel_name && (
                    <span className="text-xs text-muted-foreground border px-2 py-1 rounded bg-muted/50">
                       To: {report.channel_name}
                    </span>
                  )}
                  <span className={`px-2 py-1 rounded text-xs font-medium ${report.sent_to_slack ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                    {report.sent_to_slack ? 'Sent to Slack' : 'Draft'}
                  </span>
                </div>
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
