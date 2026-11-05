import axios from 'axios';
import { Campaign, CampaignListResponse } from '@/types/campaign';

interface CampaignFilters {
  metabase_qid?: string;
  min_start_date?: string;
  max_end_date?: string;
  skills?: string;
  ordering?: string;
}

export const campaignService = {
  async getCampaignById(campaignId: number | string): Promise<Campaign | null> {
    try {
      const response = await axios.get(`/api/campaigns/${campaignId}/`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching campaign ${campaignId}:`, error);
      return null;
    }
  },

  async getCampaigns(
    limit?: number,
    offset?: number,
    filters?: CampaignFilters
  ): Promise<CampaignListResponse> {
    const params: Record<string, any> = {};

    if (limit !== undefined) params.limit = limit;
    if (offset !== undefined) params.offset = offset;
    if (filters?.metabase_qid) params.metabase_qid = filters.metabase_qid;
    if (filters?.min_start_date) params.min_start_date = filters.min_start_date;
    if (filters?.max_end_date) params.max_end_date = filters.max_end_date;
    if (filters?.skills) params.skills = filters.skills;
    if (filters?.ordering) params.ordering = filters.ordering;

    try {
      const response = await axios.get('/api/campaigns/', { params });
      if (response.data && typeof response.data === 'object' && 'results' in response.data) {
        return response.data;
      }
      return {
        results: Array.isArray(response.data) ? response.data : [],
        count: Array.isArray(response.data) ? response.data.length : 0,
      };
    } catch (error) {
      console.error('Error fetching campaigns:', error);
      return { count: 0, results: [] };
    }
  },
};
