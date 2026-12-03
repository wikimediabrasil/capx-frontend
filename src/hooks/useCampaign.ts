import { useQuery } from '@tanstack/react-query';
import { campaignService } from '@/services/campaignService';
import type { CampaignFilters } from '@/services/campaignService';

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
