import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useProfile } from '../hooks/useProfile';
import { supabase } from '../lib/supabase';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input.tsx'; 
import { Toaster, toast } from 'sonner';
import { TooltipInfo } from '../components/ui/tooltip-info';

export default function Settings() {
  const { user } = useAuth();
  const { profile } = useProfile();
  
  const [name, setName] = useState(profile?.name || '');
  const [slackWebhook, setSlackWebhook] = useState(profile?.slack_webhook_url || '');

  const [saving, setSaving] = useState(false);

  // Update form when profile loads
  useEffect(() => {
    if (profile) {
      setName(profile.name || '');
      setSlackWebhook(profile.slack_webhook_url || '');
    }
  }, [profile]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);

    try {
      const { error } = await supabase
        .from('users')
        .upsert({
          id: user.id,
          name: name,
          slack_webhook_url: slackWebhook,
          email: user.email,
          role: profile?.role || 'employee',
        });

      if (error) throw error;
      toast.success('Settings updated successfully!');
    } catch (error: any) {
      toast.error('Failed to update settings: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <Toaster position="top-right" />
      <h1 className="text-3xl font-bold">Settings</h1>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Display Name</label>
          <Input 
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name"
          />
        </div>

        <div className="space-y-2">

          <div className="flex items-center gap-2">
            <label className="text-sm font-medium">Slack Incoming Webhook URL</label>
            <TooltipInfo 
              content={
                <div className="space-y-2 text-xs">
                  <p className="font-semibold">How to get a Webhook URL:</p>
                  <ol className="list-decimal pl-3 space-y-1">
                    <li>Go to <a href="https://api.slack.com/apps" target="_blank" rel="noopener noreferrer" className="underline hover:text-primary">api.slack.com/apps</a></li>
                    <li>Create New App &gt; From Scratch</li>
                    <li>Select <strong>Incoming Webhooks</strong></li>
                    <li>Toggle <strong>Activate Incoming Webhooks</strong> to On</li>
                    <li>Click <strong>Add New Webhook to Workspace</strong></li>
                    <li>Choose a channel and click Allow</li>
                    <li>Copy the <strong>Webhook URL</strong></li>
                  </ol>
                </div>
              }
            />
          </div>
          <Input 
            value={slackWebhook}
            onChange={(e) => setSlackWebhook(e.target.value)}
            placeholder="https://hooks.slack.com/services/..."
          />
          <p className="text-sm text-muted-foreground">
            This URL is used to post your EOD updates to a specific Slack channel.
          </p>
        </div>

        <Button onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}
