import { renderHook, act, waitFor } from '@testing-library/react';
import { useCampaign } from '@/hooks/useCampaign';
import { createQueryWrapper } from '../test-utils/providers';
import { createTestQueryClient } from '../test-utils/queryClient';

jest.mock('@/services/campaignService', () => ({
  campaignService: {
    getCampaignById: jest.fn(),
    getCampaigns: jest.fn(),
  },
}));

import { campaignService } from '@/services/campaignService';

const mockCampaignService = campaignService as jest.Mocked<typeof campaignService>;

const mockCampaign = {
  id: 1,
  metabase_qid: 'Q123456',
  min_start_date: '2024-01-15',
  max_end_date: '2024-12-31',
  org_qids: [],
  location_qids: [],
  language_qids: [],
  skill_wikidata_qids: [],
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-10T00:00:00Z',
};

function createWrapper() {
  const queryClient = createTestQueryClient();
  return createQueryWrapper(queryClient);
}

describe('useCampaign', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCampaignService.getCampaignById.mockReset();
  });

  it('has correct initial state', () => {
    const { result } = renderHook(() => useCampaign(), { wrapper: createWrapper() });

    expect(result.current.campaign).toBeUndefined();
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(typeof result.current.refetch).toBe('function');
  });

  it('fetches campaign when campaignId is provided', async () => {
    mockCampaignService.getCampaignById.mockResolvedValue(mockCampaign);

    const { result } = renderHook(() => useCampaign(1), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockCampaignService.getCampaignById).toHaveBeenCalledWith(1);
    expect(result.current.campaign).toEqual(mockCampaign);
    expect(result.current.error).toBeNull();
  });

  it('fetches campaign when campaignId is a string', async () => {
    mockCampaignService.getCampaignById.mockResolvedValue(mockCampaign);

    const { result } = renderHook(() => useCampaign('1'), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockCampaignService.getCampaignById).toHaveBeenCalledWith('1');
    expect(result.current.campaign).toEqual(mockCampaign);
  });

  it('does not fetch when no campaignId', async () => {
    renderHook(() => useCampaign(undefined), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(mockCampaignService.getCampaignById).not.toHaveBeenCalled();
    });
  });

  it('does not fetch when campaignId is 0', async () => {
    renderHook(() => useCampaign(0), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(mockCampaignService.getCampaignById).not.toHaveBeenCalled();
    });
  });

  it('sets error when getCampaignById fails', async () => {
    mockCampaignService.getCampaignById.mockRejectedValue(new Error('Not found'));

    const { result } = renderHook(() => useCampaign(1), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toEqual(new Error('Not found'));
    expect(result.current.campaign).toBeUndefined();
  });

  it('returns null campaign when API returns null', async () => {
    mockCampaignService.getCampaignById.mockResolvedValue(null);

    const { result } = renderHook(() => useCampaign(999), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.campaign).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it('refetch triggers a new fetch', async () => {
    mockCampaignService.getCampaignById.mockResolvedValue(mockCampaign);

    const { result } = renderHook(() => useCampaign(1), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockCampaignService.getCampaignById).toHaveBeenCalledTimes(1);

    await act(async () => {
      await result.current.refetch();
    });

    await waitFor(() => {
      expect(mockCampaignService.getCampaignById).toHaveBeenCalledTimes(2);
    });
  });

  it('handles campaign with null dates', async () => {
    const campaignNoDates = {
      ...mockCampaign,
      min_start_date: null,
      max_end_date: null,
    };
    mockCampaignService.getCampaignById.mockResolvedValue(campaignNoDates);

    const { result } = renderHook(() => useCampaign(1), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.campaign).toEqual(campaignNoDates);
    expect(result.current.campaign?.min_start_date).toBeNull();
    expect(result.current.campaign?.max_end_date).toBeNull();
  });

  it('queryKey includes campaignId for proper caching', async () => {
    mockCampaignService.getCampaignById.mockResolvedValue(mockCampaign);

    const { result, rerender } = renderHook(({ id }) => useCampaign(id), {
      initialProps: { id: 1 },
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Change campaignId - should trigger new fetch
    rerender({ id: 2 });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockCampaignService.getCampaignById).toHaveBeenCalledWith(1);
    expect(mockCampaignService.getCampaignById).toHaveBeenCalledWith(2);
  });
});
