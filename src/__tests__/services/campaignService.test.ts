import axios from 'axios';
import { campaignService, CampaignFilters } from '@/services/campaignService';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('campaignService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('CampaignFilters type', () => {
    it('should accept all optional filter fields', () => {
      const filters: CampaignFilters = {
        metabase_qid: 'Q123',
        min_start_date: '2024-01-01',
        max_end_date: '2024-12-31',
        skills: 'Q1,Q2,Q3',
        ordering: '-min_start_date',
      };
      expect(filters.metabase_qid).toBe('Q123');
      expect(filters.min_start_date).toBe('2024-01-01');
      expect(filters.max_end_date).toBe('2024-12-31');
      expect(filters.skills).toBe('Q1,Q2,Q3');
      expect(filters.ordering).toBe('-min_start_date');
    });

    it('should allow empty filters object', () => {
      const filters: CampaignFilters = {};
      expect(filters).toEqual({});
    });
  });

  describe('getCampaignById', () => {
    it('should fetch campaign by id', async () => {
      const mockCampaign = {
        id: 1,
        metabase_qid: 'Q123456',
        min_start_date: '2024-01-01',
        max_end_date: '2024-12-31',
        org_qids: ['Q1'],
        location_qids: ['Q2'],
        language_qids: ['Q3'],
        skill_wikidata_qids: ['Q4'],
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
      };
      mockedAxios.get.mockResolvedValueOnce({ data: mockCampaign });

      const result = await campaignService.getCampaignById(1);

      expect(mockedAxios.get).toHaveBeenCalledWith('/api/campaigns/1/');
      expect(result).toEqual(mockCampaign);
    });

    it('should return null on error', async () => {
      mockedAxios.get.mockRejectedValueOnce(new Error('Network error'));

      const result = await campaignService.getCampaignById(999);

      expect(result).toBeNull();
    });

    it('should accept string id', async () => {
      const mockCampaign = {
        id: 2,
        metabase_qid: 'Q789',
        min_start_date: null,
        max_end_date: null,
        org_qids: [],
        location_qids: [],
        language_qids: [],
        skill_wikidata_qids: [],
        created_at: '',
        updated_at: '',
      };
      mockedAxios.get.mockResolvedValueOnce({ data: mockCampaign });

      const result = await campaignService.getCampaignById('2');

      expect(mockedAxios.get).toHaveBeenCalledWith('/api/campaigns/2/');
      expect(result).toEqual(mockCampaign);
    });
  });

  describe('getCampaigns', () => {
    it('should fetch campaigns with filters', async () => {
      const mockResponse = {
        results: [
          {
            id: 1,
            metabase_qid: 'Q1',
            min_start_date: '2024-01-01',
            max_end_date: '2024-12-31',
            org_qids: [],
            location_qids: [],
            language_qids: [],
            skill_wikidata_qids: [],
            created_at: '',
            updated_at: '',
          },
        ],
        count: 1,
      };
      mockedAxios.get.mockResolvedValueOnce({ data: mockResponse });

      const result = await campaignService.getCampaigns(10, 0, { metabase_qid: 'Q1' });

      expect(mockedAxios.get).toHaveBeenCalledWith('/api/campaigns/', {
        params: { limit: 10, offset: 0, metabase_qid: 'Q1' },
      });
      expect(result).toEqual(mockResponse);
    });

    it('should handle array response', async () => {
      const mockArray = [
        {
          id: 1,
          metabase_qid: 'Q1',
          min_start_date: '2024-01-01',
          max_end_date: '2024-12-31',
          org_qids: [],
          location_qids: [],
          language_qids: [],
          skill_wikidata_qids: [],
          created_at: '',
          updated_at: '',
        },
      ];
      mockedAxios.get.mockResolvedValueOnce({ data: mockArray });

      const result = await campaignService.getCampaigns();

      expect(result).toEqual({ count: 1, results: mockArray });
    });

    it('should return empty on error', async () => {
      mockedAxios.get.mockRejectedValueOnce(new Error('Network error'));

      const result = await campaignService.getCampaigns();

      expect(result).toEqual({ count: 0, results: [] });
    });
  });
});
