import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { campaignService } from '@/services/campaignService';
import type {
  CampaignFilters,
  AddCampaignParams,
  UserCampaign,
  AuthHeaders,
} from '@/services/campaignService';
import { useSession } from '@/stores';

export function useCampaign(campaignId?: string) {
  const enabled = Boolean(campaignId);

  const {
    data: campaign,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['campaign', campaignId],
    queryFn: async () => {
      if (!campaignId) return null;
      return campaignService.getCampaignById(campaignId);
    },
    enabled,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
  });

  return {
    campaign,
    isLoading,
    error,
    refetch,
  };
}

export function useCampaigns(params?: {
  limit?: number;
  offset?: number;
  filters?: CampaignFilters;
}) {
  const { limit, offset, filters } = params || {};

  const {
    data: campaignsResponse,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['campaigns', limit, offset, filters],
    queryFn: async () => {
      return campaignService.getCampaigns(limit, offset, filters);
    },
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
  });

  return {
    campaigns: campaignsResponse?.results || [],
    count: campaignsResponse?.count || 0,
    isLoading,
    error,
    refetch,
  };
}

export function useUserCampaigns(role_wikidata_qid?: string) {
  const session = useSession();
  const headers: AuthHeaders | undefined = session?.user?.token
    ? { Authorization: `Token ${session.user.token}` }
    : undefined;

  const {
    data: userCampaignsResponse,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['user-campaigns', role_wikidata_qid],
    queryFn: async () => {
      return campaignService.getUserCampaigns(role_wikidata_qid, headers);
    },
    enabled: !!headers, // Only fetch if authenticated
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
  });

  return {
    userCampaigns: userCampaignsResponse?.results || [],
    count: userCampaignsResponse?.count || 0,
    isLoading,
    error,
    refetch,
  };
}

export function useAddCampaignToProfile() {
  const queryClient = useQueryClient();
  const session = useSession();
  const headers: AuthHeaders | undefined = session?.user?.token
    ? { Authorization: `Token ${session.user.token}` }
    : undefined;

  return useMutation({
    mutationFn: (params: AddCampaignParams) =>
      campaignService.addCampaignToProfile(params, headers),
    onSuccess: newCampaign => {
      // Invalidate user campaigns query to refetch
      queryClient.invalidateQueries({ queryKey: ['user-campaigns'] });
      // Optionally update the cache directly
      if (newCampaign) {
        queryClient.setQueryData(['user-campaigns'], (old: any) => {
          if (!old) return { results: [newCampaign], count: 1 };
          return {
            results: [...old.results, newCampaign],
            count: old.count + 1,
          };
        });
      }
    },
  });
}

export function useRemoveCampaignFromProfile() {
  const queryClient = useQueryClient();
  const session = useSession();
  const headers: AuthHeaders | undefined = session?.user?.token
    ? { Authorization: `Token ${session.user.token}` }
    : undefined;

  return useMutation({
    mutationFn: (metabaseQid: string) =>
      campaignService.removeCampaignFromProfile(metabaseQid, headers),
    onSuccess: (_, metabaseQid) => {
      // Invalidate user campaigns query to refetch
      queryClient.invalidateQueries({ queryKey: ['user-campaigns'] });
      // Optionally update the cache directly
      queryClient.setQueryData(['user-campaigns'], (old: any) => {
        if (!old) return { results: [], count: 0 };
        return {
          results: old.results.filter((c: UserCampaign) => c.metabase_qid !== metabaseQid),
          count: old.count - 1,
        };
      });
    },
  });
}
