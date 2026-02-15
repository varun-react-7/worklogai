import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export interface Channel {
  id: string;
  channel_name: string;
  webhook_url: string;
  user_id: string;
}

export function useSlackChannels() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch Channels
  const { data: channels = [], isLoading, error } = useQuery({
    queryKey: ['slack_channels', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('slack_channels')
        .select('id, channel_name, webhook_url, user_id')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });
        
      if (error) {
        console.error('Error fetching channels:', error);
        throw error;
      }
      
      return data as Channel[];
    },
    enabled: !!user,
  });

  // Add Channel Mutation
  const addChannel = useMutation({
    mutationFn: async (channel: { channel_name: string, webhook_url: string }) => {
      if (!user) throw new Error('Not authenticated');
      
      const { data, error } = await supabase.from('slack_channels').insert({
        user_id: user.id,
        channel_name: channel.channel_name,
        webhook_url: channel.webhook_url
      }).select().single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['slack_channels', user?.id] });
    },
  });

  // Delete Channel Mutation
  const deleteChannel = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('slack_channels').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['slack_channels', user?.id] });
    },
  });

  return { channels, isLoading, error, addChannel, deleteChannel };
}
