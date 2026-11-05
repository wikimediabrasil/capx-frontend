import { useQuery } from '@tanstack/react-query';
import { campaignService } from '@/services/campaignService';

export function useCampaign(campaignId?: number | string) {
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
