import { renderHook, act, waitFor } from '@testing-library/react';
import {
  useCampaign,
  useCampaigns,
  useUserCampaigns,
  useAddCampaignToProfile,
  useRemoveCampaignFromProfile,
} from '@/hooks/useCampaign';
import { createQueryWrapper } from '../test-utils/providers';
import { createTestQueryClient } from '../test-utils/queryClient';

jest.mock('@/services/campaignService', () => ({
  campaignService: {
    getCampaignById: jest.fn(),
    getCampaigns: jest.fn(),
    getUserCampaigns: jest.fn(),
    addCampaignToProfile: jest.fn(),
    removeCampaignFromProfile: jest.fn(),
  },
}));

jest.mock('@/stores', () => ({
  useSession: jest.fn(() => ({
    user: { token: 'test-token', id: '123' },
  })),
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

const mockCampaignsResponse = {
  count: 2,
  results: [mockCampaign, { ...mockCampaign, id: 2, metabase_qid: 'Q789012' }],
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

  it('fetches campaign when campaignId (QID) is provided', async () => {
    mockCampaignService.getCampaignById.mockResolvedValue(mockCampaign);

    const { result } = renderHook(() => useCampaign('Q123456'), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockCampaignService.getCampaignById).toHaveBeenCalledWith('Q123456');
    expect(result.current.campaign).toEqual(mockCampaign);
    expect(result.current.error).toBeNull();
  });

  it('does not fetch when no campaignId', async () => {
    renderHook(() => useCampaign(undefined), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(mockCampaignService.getCampaignById).not.toHaveBeenCalled();
    });
  });

  it('does not fetch when campaignId is empty string', async () => {
    renderHook(() => useCampaign(''), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(mockCampaignService.getCampaignById).not.toHaveBeenCalled();
    });
  });

  it('sets error when getCampaignById fails', async () => {
    mockCampaignService.getCampaignById.mockRejectedValue(new Error('Not found'));

    const { result } = renderHook(() => useCampaign('Q999999'), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toEqual(new Error('Not found'));
    expect(result.current.campaign).toBeUndefined();
  });

  it('returns null campaign when API returns null', async () => {
    mockCampaignService.getCampaignById.mockResolvedValue(null);

    const { result } = renderHook(() => useCampaign('Q999999'), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.campaign).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it('refetch triggers a new fetch', async () => {
    mockCampaignService.getCampaignById.mockResolvedValue(mockCampaign);

    const { result } = renderHook(() => useCampaign('Q123456'), { wrapper: createWrapper() });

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

    const { result } = renderHook(() => useCampaign('Q123456'), { wrapper: createWrapper() });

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
      initialProps: { id: 'Q123456' },
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Change campaignId - should trigger new fetch
    rerender({ id: 'Q22508' });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockCampaignService.getCampaignById).toHaveBeenCalledWith('Q123456');
    expect(mockCampaignService.getCampaignById).toHaveBeenCalledWith('Q22508');
  });
});

describe('useCampaigns', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCampaignService.getCampaigns.mockReset();
  });

  it('has correct initial state before loading completes', () => {
    mockCampaignService.getCampaigns.mockResolvedValue({ count: 0, results: [] });

    const { result } = renderHook(() => useCampaigns(), { wrapper: createWrapper() });

    // Initially loading is true because the query starts fetching immediately
    expect(result.current.isLoading).toBe(true);
    expect(result.current.campaigns).toEqual([]);
    expect(result.current.count).toBe(0);
    expect(typeof result.current.refetch).toBe('function');
  });

  it('fetches campaigns with default params', async () => {
    mockCampaignService.getCampaigns.mockResolvedValue(mockCampaignsResponse);

    const { result } = renderHook(() => useCampaigns(), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockCampaignService.getCampaigns).toHaveBeenCalledWith(undefined, undefined, undefined);
    expect(result.current.campaigns).toEqual(mockCampaignsResponse.results);
    expect(result.current.count).toBe(mockCampaignsResponse.count);
    expect(result.current.error).toBeNull();
  });

  it('fetches campaigns with limit and offset', async () => {
    mockCampaignService.getCampaigns.mockResolvedValue(mockCampaignsResponse);

    const { result } = renderHook(() => useCampaigns({ limit: 10, offset: 20 }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockCampaignService.getCampaigns).toHaveBeenCalledWith(10, 20, undefined);
    expect(result.current.campaigns).toEqual(mockCampaignsResponse.results);
    expect(result.current.count).toBe(mockCampaignsResponse.count);
  });

  it('fetches campaigns with filters', async () => {
    mockCampaignService.getCampaigns.mockResolvedValue(mockCampaignsResponse);

    const { result } = renderHook(
      () =>
        useCampaigns({
          filters: {
            metabase_qid: 'Q123',
            min_start_date: '2024-01-01',
            max_end_date: '2024-12-31',
            skills: 'Q1,Q2,Q3',
            ordering: '-min_start_date',
          },
        }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockCampaignService.getCampaigns).toHaveBeenCalledWith(undefined, undefined, {
      metabase_qid: 'Q123',
      min_start_date: '2024-01-01',
      max_end_date: '2024-12-31',
      skills: 'Q1,Q2,Q3',
      ordering: '-min_start_date',
    });
    expect(result.current.campaigns).toEqual(mockCampaignsResponse.results);
  });

  it('sets error when getCampaigns fails', async () => {
    mockCampaignService.getCampaigns.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useCampaigns(), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toEqual(new Error('Network error'));
    expect(result.current.campaigns).toEqual([]);
    expect(result.current.count).toBe(0);
  });

  it('refetch triggers a new fetch', async () => {
    mockCampaignService.getCampaigns.mockResolvedValue(mockCampaignsResponse);

    const { result } = renderHook(() => useCampaigns(), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockCampaignService.getCampaigns).toHaveBeenCalledTimes(1);

    await act(async () => {
      await result.current.refetch();
    });

    await waitFor(() => {
      expect(mockCampaignService.getCampaigns).toHaveBeenCalledTimes(2);
    });
  });

  it('queryKey includes params for proper caching', async () => {
    mockCampaignService.getCampaigns.mockResolvedValue(mockCampaignsResponse);

    const { result, rerender } = renderHook(({ params }) => useCampaigns(params), {
      initialProps: { params: { limit: 5, offset: 0 } },
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Change params - should trigger new fetch
    rerender({ params: { limit: 10, offset: 10 } });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockCampaignService.getCampaigns).toHaveBeenCalledWith(5, 0, undefined);
    expect(mockCampaignService.getCampaigns).toHaveBeenCalledWith(10, 10, undefined);
  });
});

describe('useUserCampaigns', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCampaignService.getUserCampaigns.mockReset();
  });

  it('has correct initial state before loading completes', () => {
    mockCampaignService.getUserCampaigns.mockResolvedValue({ count: 0, results: [] });

    const { result } = renderHook(() => useUserCampaigns(), { wrapper: createWrapper() });

    // Initially loading is true because the query starts fetching immediately
    expect(result.current.isLoading).toBe(true);
    expect(result.current.userCampaigns).toEqual([]);
    expect(result.current.count).toBe(0);
    expect(result.current.error).toBeNull();
    expect(typeof result.current.refetch).toBe('function');
  });

  it('fetches user campaigns', async () => {
    const mockUserCampaignsResponse = {
      count: 1,
      results: [
        {
          metabase_qid: 'Q123456',
          role_wikidata_qid: 'Q56512863',
          added_at: '2024-01-01T00:00:00Z',
        },
      ],
    };
    mockCampaignService.getUserCampaigns.mockResolvedValue(mockUserCampaignsResponse);

    const { result } = renderHook(() => useUserCampaigns(), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockCampaignService.getUserCampaigns).toHaveBeenCalledWith(undefined, {
      Authorization: 'Token test-token',
    });
    expect(result.current.userCampaigns).toEqual(mockUserCampaignsResponse.results);
    expect(result.current.count).toBe(mockUserCampaignsResponse.count);
    expect(result.current.error).toBeNull();
  });

  it('fetches user campaigns with role filter', async () => {
    const mockUserCampaignsResponse = {
      count: 1,
      results: [
        {
          metabase_qid: 'Q123456',
          role_wikidata_qid: 'Q56512863',
          added_at: '2024-01-01T00:00:00Z',
        },
      ],
    };
    mockCampaignService.getUserCampaigns.mockResolvedValue(mockUserCampaignsResponse);

    const { result } = renderHook(() => useUserCampaigns('Q56512863'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockCampaignService.getUserCampaigns).toHaveBeenCalledWith('Q56512863', {
      Authorization: 'Token test-token',
    });
    expect(result.current.userCampaigns).toEqual(mockUserCampaignsResponse.results);
  });

  it('sets error when getUserCampaigns fails', async () => {
    mockCampaignService.getUserCampaigns.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useUserCampaigns(), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toEqual(new Error('Network error'));
    expect(result.current.userCampaigns).toEqual([]);
    expect(result.current.count).toBe(0);
  });
});

describe('useAddCampaignToProfile', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCampaignService.addCampaignToProfile.mockReset();
  });

  it('mutates and invalidates user campaigns query', async () => {
    const mockNewCampaign = {
      metabase_qid: 'Q123456',
      role_wikidata_qid: 'Q56512863',
      added_at: '2024-01-01T00:00:00Z',
    };
    mockCampaignService.addCampaignToProfile.mockResolvedValue(mockNewCampaign);

    const { result } = renderHook(() => useAddCampaignToProfile(), { wrapper: createWrapper() });

    await act(async () => {
      result.current.mutate({
        campaign: 'Q123456',
        role_wikidata_qid: 'Q56512863',
      });
    });

    expect(mockCampaignService.addCampaignToProfile).toHaveBeenCalledWith(
      { campaign: 'Q123456', role_wikidata_qid: 'Q56512863' },
      { Authorization: 'Token test-token' }
    );
    expect(result.current.isPending).toBe(false);
  });

  it('sets error when mutation fails', async () => {
    mockCampaignService.addCampaignToProfile.mockRejectedValue(new Error('Failed to add'));

    const { result } = renderHook(() => useAddCampaignToProfile(), { wrapper: createWrapper() });

    await act(async () => {
      result.current.mutate({
        campaign: 'Q123456',
        role_wikidata_qid: 'Q56512863',
      });
    });

    await waitFor(() => {
      expect(result.current.isPending).toBe(false);
    });

    expect(result.current.error).toEqual(new Error('Failed to add'));
  });
});

describe('useRemoveCampaignFromProfile', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCampaignService.removeCampaignFromProfile.mockReset();
  });

  it('mutates and invalidates user campaigns query', async () => {
    mockCampaignService.removeCampaignFromProfile.mockResolvedValue(undefined);

    const { result } = renderHook(() => useRemoveCampaignFromProfile(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      result.current.mutate('Q123456');
    });

    expect(mockCampaignService.removeCampaignFromProfile).toHaveBeenCalledWith('Q123456', {
      Authorization: 'Token test-token',
    });
    expect(result.current.isPending).toBe(false);
  });

  it('sets error when mutation fails', async () => {
    mockCampaignService.removeCampaignFromProfile.mockRejectedValue(new Error('Failed to remove'));

    const { result } = renderHook(() => useRemoveCampaignFromProfile(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      result.current.mutate('Q123456');
    });

    await waitFor(() => {
      expect(result.current.isPending).toBe(false);
    });

    expect(result.current.error).toEqual(new Error('Failed to remove'));
  });
});
