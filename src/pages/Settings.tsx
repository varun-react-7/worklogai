import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useProfile } from '../hooks/useProfile';
import { supabase } from '../lib/supabase';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input.tsx'; 
import { Toaster, toast } from 'sonner';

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
  
  // Channels Management
  interface Channel {
    id: string;
    channel_name: string;
    webhook_url: string;
  }
  const [channels, setChannels] = useState<Channel[]>([]);
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelUrl, setNewChannelUrl] = useState('');

  useEffect(() => {
    if (user) {
      fetchChannels();
    }
  }, [user]);

  const fetchChannels = async () => {
    try {
      const { data, error } = await supabase
        .from('slack_channels')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: true });
        
      if (error) throw error;
      setChannels(data || []);
    } catch (error) {
      console.error('Error fetching channels:', error);
      // Suppress error in case table doesn't exist yet
    }
  };

  const handleAddChannel = async () => {
    if (!newChannelName || !newChannelUrl) {
      toast.error('Please fill in both fields');
      return;
    }
    setSaving(true);
    try {
      const { error } = await supabase.from('slack_channels').insert({
        user_id: user!.id,
        channel_name: newChannelName,
        webhook_url: newChannelUrl
      });
      if (error) throw error;
      
      toast.success('Channel added');
      setNewChannelName('');
      setNewChannelUrl('');
      fetchChannels();
    } catch (error: any) {
      toast.error('Failed to add channel: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteChannel = async (id: string) => {
    try {
      const { error } = await supabase.from('slack_channels').delete().eq('id', id);
      if (error) throw error;
      toast.success('Channel deleted');
      fetchChannels();
    } catch (error: any) {
      toast.error('Failed to delete channel: ' + error.message);
    }
  };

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



        <div className="space-y-4 pt-4 border-t">
          <h2 className="text-lg font-semibold">Slack Channels</h2>
          <p className="text-sm text-muted-foreground">Manage your Slack channels for sending reports.</p>
          
          <div className="grid gap-4">
             {channels.map((channel) => (
                <div key={channel.id} className="flex items-center justify-between p-3 border rounded-md bg-card">
                  <div className="flex flex-col">
                    <span className="font-medium text-sm">{channel.channel_name}</span>
                    <span className="text-xs text-muted-foreground truncate max-w-[200px]">{channel.webhook_url}</span>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => handleDeleteChannel(channel.id)} className="text-destructive hover:bg-destructive/10">
                    Delete
                  </Button>
                </div>
             ))}
          </div>

          <div className="flex gap-2 items-end">
            <div className="grid gap-2 flex-1">
              <label className="text-xs font-medium">Channel Name</label>
              <Input 
                 placeholder="e.g. #general, #updates" 
                 value={newChannelName}
                 onChange={(e) => setNewChannelName(e.target.value)}
              />
            </div>
            <div className="grid gap-2 flex-[2]">
              <label className="text-xs font-medium">Webhook URL</label>
              <Input 
                 placeholder="https://hooks.slack.com/..." 
                 value={newChannelUrl}
                 onChange={(e) => setNewChannelUrl(e.target.value)}
              />
            </div>
            <Button onClick={handleAddChannel} disabled={saving}>Add</Button>
          </div>
        </div>

        <Button onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}
