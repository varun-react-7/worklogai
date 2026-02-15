import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export interface Profile {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'admin' | 'manager';
  slack_webhook_url?: string;
  role_id_relation?: {
      id: number;
      name: string;
  };
}

export function useProfile() {
  const { user } = useAuth();
  
  const { data: profile, isLoading: loading, error } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      if (!user) return null;
      
      // Select specific columns + join with roles table to get the role name
      const { data, error } = await supabase
        .from('users')
        .select(`
          id,
          name,
          email,
          role,
          slack_webhook_url,
          role_id,
          role_id_relation:role_id(name, id)
        `)
        .eq('id', user.id)
        .single();
        
      if (error) {
        console.error('Error fetching profile:', error);
        throw error;
      }

      // Map the nested role name back to the flat 'role' property for backward compatibility
      const fetchedProfile = data as any;
      const roleName = fetchedProfile.role_id_relation?.name || fetchedProfile.role || 'employee';

      return {
        ...fetchedProfile,
        role: roleName,
      } as Profile;
    },
    enabled: !!user,
  });

  return { profile, loading, error };
}
