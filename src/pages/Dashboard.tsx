import { useState, useEffect } from 'react';
import ParticlesBackground from '../components/ParticlesBackground';
import { useAuth } from '../contexts/AuthContext';
import { useProfile } from '../hooks/useProfile';
import { useSlackChannels } from '../hooks/useSlackChannels';
import { generateEODReport } from '../services/ai';
import { sendToSlack } from '../services/slack';
import { supabase } from '../lib/supabase';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { format } from 'date-fns';
import { Loader2, Send, Wand2, Calendar, CheckCircle2, ListTodo } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { WebhookAlert } from '../components/webhook-alert';

export default function Dashboard() {
  const { user } = useAuth();
  const { profile, loading: profileLoading } = useProfile();
  
  const [todayTasks, setTodayTasks] = useState('');
  const [tomorrowTasks, setTomorrowTasks] = useState('');
  const [generatedReport, setGeneratedReport] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [showWebhookAlert, setShowWebhookAlert] = useState(false);
  
  const { channels, isLoading: channelsLoading } = useSlackChannels();
  const [selectedChannelId, setSelectedChannelId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'both' | 'eod' | 'poa'>('both');

  useEffect(() => {
    if (channels.length > 0 && !selectedChannelId) {
      setSelectedChannelId(channels[0].id);
    }
  }, [channels, selectedChannelId]);



  // If no name found, use email username or 'Employee'
  const userName = profile?.name || user?.email?.split('@')[0] || 'Employee';

  const handleGenerate = async () => {
    if (channelsLoading) {
      toast.info("Loading Slack channels...");
      return;
    }

    const hasChannels = channels.length > 0;
    const hasLegacyUrl = !!profile?.slack_webhook_url;

    if (!hasChannels && !hasLegacyUrl) {
        setShowWebhookAlert(true);
        return;
    }

    // Validation based on active tab
    if (activeTab === 'both' && (!todayTasks || !tomorrowTasks)) {
      toast.error('Please fill in both fields before generating report.');
      return;
    }
    if (activeTab === 'eod' && !todayTasks) {
      toast.error('Please fill in "What did you do today?" field.');
      return;
    }
    if (activeTab === 'poa' && !tomorrowTasks) {
      toast.error('Please fill in "Plan for tomorrow?" field.');
      return;
    }

    setIsGenerating(true);
    try {
      const tasksForReport = activeTab === 'poa' ? '' : todayTasks;
      const plansForReport = activeTab === 'eod' ? '' : tomorrowTasks;
      
      const report = await generateEODReport(userName, tasksForReport, plansForReport);
      setGeneratedReport(report || 'Failed to generate report.');
      toast.success('Report generated successfully!');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to generate report.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSend = async () => {
    if (!generatedReport) {
      toast.error('No report to send. Please generate one first.');
      return;
    }

    let targetUrl = '';
    let channelName = '';

    if (channels.length > 0) {
        if (!selectedChannelId) {
            toast.error('Please select a channel to send to.');
            return;
        }
        const channel = channels.find(c => c.id === selectedChannelId);
        if (channel) {
            targetUrl = channel.webhook_url;
            channelName = channel.channel_name;
        }
    } else {
        targetUrl = profile?.slack_webhook_url || '';
        channelName = 'Default Webhook';
    }

    if (!targetUrl) {
      toast.error('Slack Webhook URL not configured. Please add it in Settings.');
      return;
    }

    setIsSending(true);
    try {
      // 1. Send to Slack
      await sendToSlack(targetUrl, generatedReport);

      // 2. Save to Database
      const { error } = await supabase.from('eod_reports').insert({
        user_id: user?.id,
        today_tasks: activeTab === 'poa' ? '' : todayTasks,
        tomorrow_tasks: activeTab === 'eod' ? '' : tomorrowTasks,
        ai_generated_report: generatedReport,
        sent_to_slack: true,
        channel_name: channelName,
      });

      if (error) throw error;

      toast.success('Report sent to Slack and saved!');
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Failed to send report.');
    } finally {
      setIsSending(false);
    }
  };

  if (profileLoading) {
    return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="relative min-h-screen">
      <ParticlesBackground />
      <div className="max-w-5xl mx-auto space-y-8 pb-10 relative z-10 pt-8">
      <Toaster position="top-right" />
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Daily EOD Update</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            Log your daily progress and plan for tomorrow.
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm font-medium bg-muted/50 dark:bg-white dark:text-black px-4 py-2 rounded-full border">
          <Calendar className="h-4 w-4 text-primary dark:text-black" />
          <span>{format(new Date(), 'EEEE, MMMM do, yyyy')}</span>
        </div>
      </div>

      {/* Tab Menu */}
      <div className="flex justify-center pb-2">
        <div className="bg-muted p-1 rounded-lg inline-flex">
          <button
            onClick={() => setActiveTab('both')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === 'both' 
                ? 'bg-background text-foreground shadow-sm' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Both
          </button>
          <button
            onClick={() => setActiveTab('eod')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === 'eod' 
                ? 'bg-background text-foreground shadow-sm' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            EOD Only
          </button>
          <button
            onClick={() => setActiveTab('poa')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === 'poa' 
                ? 'bg-background text-foreground shadow-sm' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            POA Only
          </button>
        </div>
      </div>

      {/* Input Grid */}
      <div className={`grid gap-6 ${activeTab === 'both' ? 'lg:grid-cols-2' : 'lg:grid-cols-1 max-w-3xl mx-auto w-full'}`}>
        {/* Today's Tasks Card */}
        {(activeTab === 'both' || activeTab === 'eod') && (
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm flex flex-col h-full hover:shadow-md transition-shadow duration-200">
          <div className="p-6 flex flex-col gap-4 flex-1">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-black rounded-lg">
                <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="font-semibold text-lg">What did you do today?</h3>
            </div>
            <Textarea 
              placeholder="- Finished login page UI&#10;- Fixed bug in header..." 
              className="min-h-[250px] resize-none focus-visible:ring-offset-0 bg-background/50 text-base leading-relaxed"
              value={todayTasks}
              onChange={(e) => setTodayTasks(e.target.value)}
            />
          </div>
        </div>
        )}

        {/* Tomorrow's Plan Card */}
        {(activeTab === 'both' || activeTab === 'poa') && (
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm flex flex-col h-full hover:shadow-md transition-shadow duration-200">
          <div className="p-6 flex flex-col gap-4 flex-1">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-black rounded-lg">
                <ListTodo className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="font-semibold text-lg">Plan for tomorrow?</h3>
            </div>
            <Textarea 
              placeholder="- Refactor dashboard component&#10;- Attend standup..." 
              className="min-h-[250px] resize-none focus-visible:ring-offset-0 bg-background/50 text-base leading-relaxed"
              value={tomorrowTasks}
              onChange={(e) => setTomorrowTasks(e.target.value)}
            />
          </div>
        </div>
        )}
      </div>

      {/* Action Button */}
      <div className="flex justify-center pt-4">
        <Button 
          onClick={handleGenerate} 
          disabled={isGenerating} 
          size="lg" 
          className="w-full md:w-auto min-w-[200px] h-12 text-base shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all"
        >
          {isGenerating ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Wand2 className="mr-2 h-5 w-5" />}
          Generate AI Report
        </Button>
      </div>

      {/* Generated Report Section */}
      {generatedReport && (
        <div className="rounded-xl border bg-card text-card-foreground shadow-lg animate-in fade-in slide-in-from-bottom-6 duration-500 overflow-hidden ring-1 ring-border">
          <div className="border-b bg-muted/30 p-4 px-6 flex items-center justify-between">
             <h3 className="font-semibold flex items-center gap-2">
               <Wand2 className="h-4 w-4 text-primary" />
               Generated Report Preview
             </h3>
             <span className="text-xs text-muted-foreground bg-background px-2 py-1 rounded border">Editable</span>
          </div>
          
          <div className="p-6">
             <Textarea 
               className="min-h-[300px] font-mono text-sm border-0 focus-visible:ring-0 bg-transparent resize-none p-0 leading-relaxed"
               value={generatedReport}
               onChange={(e) => setGeneratedReport(e.target.value)}
             />
          </div>
          
          <div className="border-t bg-muted/10 p-4 px-6 flex justify-end gap-3 items-center">
             <Button variant="outline" onClick={() => setGeneratedReport('')}>
               Discard
             </Button>

             {channels.length > 0 && (
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">To:</span>
                    <select 
                        className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        value={selectedChannelId}
                        onChange={(e) => setSelectedChannelId(e.target.value)}
                    >
                        {channels.map(channel => (
                            <option key={channel.id} value={channel.id}>
                                {channel.channel_name}
                            </option>
                        ))}
                    </select>
                </div>
             )}

             <Button onClick={handleSend} disabled={isSending} className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-500/20">
               {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
               Send to Slack
             </Button>
          </div>
        </div>
      )}
      <WebhookAlert isOpen={showWebhookAlert} onClose={() => setShowWebhookAlert(false)} />
      </div>
    </div>
  );
}
