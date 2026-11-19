import { renderHook, act, waitFor } from '@testing-library/react';
import {
  useMetabaseEntityLabels,
  useMetabaseEntityLabelsBatch,
  useWikidataEntityLabelsBatch,
} from '@/hooks/useMetabaseEntity';
import { createQueryWrapper } from '../test-utils/providers';
import { createTestQueryClient } from '../test-utils/queryClient';

jest.mock('@/services/metabaseService', () => ({
  fetchMetabaseEntityLabels: jest.fn(),
  fetchMetabaseEntityLabelsBatch: jest.fn(),
  fetchWikidataEntityLabelsBatch: jest.fn(),
}));

import {
  fetchMetabaseEntityLabels,
  fetchMetabaseEntityLabelsBatch,
  fetchWikidataEntityLabelsBatch,
} from '@/services/metabaseService';

const mockFetchMetabaseEntityLabels = fetchMetabaseEntityLabels as jest.Mock;
const mockFetchMetabaseEntityLabelsBatch = fetchMetabaseEntityLabelsBatch as jest.Mock;
const mockFetchWikidataEntityLabelsBatch = fetchWikidataEntityLabelsBatch as jest.Mock;

function createWrapper() {
  const queryClient = createTestQueryClient();
  return createQueryWrapper(queryClient);
}

describe('useMetabaseEntityLabels', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('has correct initial state', () => {
    const { result } = renderHook(() => useMetabaseEntityLabels(undefined, 'en'), {
      wrapper: createWrapper(),
    });

    expect(result.current.label).toBeNull();
    expect(result.current.description).toBeNull();
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(typeof result.current.refetch).toBe('function');
  });

  it('does not fetch when qid is undefined', async () => {
    renderHook(() => useMetabaseEntityLabels(undefined, 'en'), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(mockFetchMetabaseEntityLabels).not.toHaveBeenCalled();
    });
  });

  it('does not fetch when qid is empty string', async () => {
    renderHook(() => useMetabaseEntityLabels('', 'en'), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(mockFetchMetabaseEntityLabels).not.toHaveBeenCalled();
    });
  });

  it('does not fetch when qid does not start with Q', async () => {
    renderHook(() => useMetabaseEntityLabels('invalid', 'en'), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(mockFetchMetabaseEntityLabels).not.toHaveBeenCalled();
    });
  });

  it('fetches label and description when valid qid is provided', async () => {
    mockFetchMetabaseEntityLabels.mockResolvedValue({
      label: 'Test Campaign',
      description: 'A test campaign',
    });

    const { result } = renderHook(() => useMetabaseEntityLabels('Q123456', 'en'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockFetchMetabaseEntityLabels).toHaveBeenCalledWith('Q123456', 'en');
    expect(result.current.label).toBe('Test Campaign');
    expect(result.current.description).toBe('A test campaign');
    expect(result.current.error).toBeNull();
  });

  it('handles null label and description from API', async () => {
    mockFetchMetabaseEntityLabels.mockResolvedValue({
      label: null,
      description: null,
    });

    const { result } = renderHook(() => useMetabaseEntityLabels('Q123456', 'en'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.label).toBeNull();
    expect(result.current.description).toBeNull();
  });

  it('sets error when fetch fails', async () => {
    mockFetchMetabaseEntityLabels.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useMetabaseEntityLabels('Q123456', 'en'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toEqual(new Error('Network error'));
    expect(result.current.label).toBeNull();
    expect(result.current.description).toBeNull();
  });

  it('refetch triggers a new fetch', async () => {
    mockFetchMetabaseEntityLabels.mockResolvedValue({
      label: 'Test Campaign',
      description: 'A test campaign',
    });

    const { result } = renderHook(() => useMetabaseEntityLabels('Q123456', 'en'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockFetchMetabaseEntityLabels).toHaveBeenCalledTimes(1);

    await act(async () => {
      await result.current.refetch();
    });

    await waitFor(() => {
      expect(mockFetchMetabaseEntityLabels).toHaveBeenCalledTimes(2);
    });
  });

  it('uses different language in query key', async () => {
    mockFetchMetabaseEntityLabels.mockResolvedValue({
      label: 'Test Campaign',
      description: 'A test campaign',
    });

    const { result, rerender } = renderHook(
      ({ lang }) => useMetabaseEntityLabels('Q123456', lang),
      {
        initialProps: { lang: 'en' },
        wrapper: createWrapper(),
      }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Change language - should trigger new fetch
    rerender({ lang: 'pt' });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockFetchMetabaseEntityLabels).toHaveBeenCalledWith('Q123456', 'en');
    expect(mockFetchMetabaseEntityLabels).toHaveBeenCalledWith('Q123456', 'pt');
  });
});

describe('useMetabaseEntityLabelsBatch', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('has correct initial state', () => {
    const { result } = renderHook(() => useMetabaseEntityLabelsBatch([], 'en'), {
      wrapper: createWrapper(),
    });

    expect(result.current.labels).toEqual({});
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(typeof result.current.refetch).toBe('function');
  });

  it('does not fetch when qids array is empty', async () => {
    renderHook(() => useMetabaseEntityLabelsBatch([], 'en'), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(mockFetchMetabaseEntityLabelsBatch).not.toHaveBeenCalled();
    });
  });

  it('fetches labels for multiple qids', async () => {
    const mockLabels = new Map([
      ['Q123', { label: 'Org 1', description: 'Description 1' }],
      ['Q456', { label: 'Org 2', description: 'Description 2' }],
    ]);
    mockFetchMetabaseEntityLabelsBatch.mockResolvedValue(mockLabels);

    const { result } = renderHook(() => useMetabaseEntityLabelsBatch(['Q123', 'Q456'], 'en'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockFetchMetabaseEntityLabelsBatch).toHaveBeenCalledWith(['Q123', 'Q456'], 'en');
    expect(result.current.labels).toEqual({
      Q123: { label: 'Org 1', description: 'Description 1' },
      Q456: { label: 'Org 2', description: 'Description 2' },
    });
    expect(result.current.error).toBeNull();
  });

  it('handles empty result from API', async () => {
    mockFetchMetabaseEntityLabelsBatch.mockResolvedValue(new Map());

    const { result } = renderHook(() => useMetabaseEntityLabelsBatch(['Q999'], 'en'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.labels).toEqual({});
  });

  it('sets error when fetch fails', async () => {
    mockFetchMetabaseEntityLabelsBatch.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useMetabaseEntityLabelsBatch(['Q123', 'Q456'], 'en'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toEqual(new Error('Network error'));
    expect(result.current.labels).toEqual({});
  });

  it('refetch triggers a new fetch', async () => {
    const mockLabels = new Map([['Q123', { label: 'Org 1', description: 'Description 1' }]]);
    mockFetchMetabaseEntityLabelsBatch.mockResolvedValue(mockLabels);

    const { result } = renderHook(() => useMetabaseEntityLabelsBatch(['Q123'], 'en'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockFetchMetabaseEntityLabelsBatch).toHaveBeenCalledTimes(1);

    await act(async () => {
      await result.current.refetch();
    });

    await waitFor(() => {
      expect(mockFetchMetabaseEntityLabelsBatch).toHaveBeenCalledTimes(2);
    });
  });

  it('passes all qids to the service (service handles filtering)', async () => {
    const mockLabels = new Map([['Q123', { label: 'Org 1', description: 'Description 1' }]]);
    mockFetchMetabaseEntityLabelsBatch.mockResolvedValue(mockLabels);

    const { result } = renderHook(
      () => useMetabaseEntityLabelsBatch(['Q123', 'invalid', 'Q456'], 'en'),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Service receives all qids and handles filtering internally
    expect(mockFetchMetabaseEntityLabelsBatch).toHaveBeenCalledWith(
      ['Q123', 'invalid', 'Q456'],
      'en'
    );
  });
});

describe('useWikidataEntityLabelsBatch', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('has correct initial state', () => {
    const { result } = renderHook(() => useWikidataEntityLabelsBatch([], 'en'), {
      wrapper: createWrapper(),
    });

    expect(result.current.labels).toEqual({});
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(typeof result.current.refetch).toBe('function');
  });

  it('does not fetch when qids array is empty', async () => {
    renderHook(() => useWikidataEntityLabelsBatch([], 'en'), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(mockFetchWikidataEntityLabelsBatch).not.toHaveBeenCalled();
    });
  });

  it('fetches labels for multiple Wikidata qids', async () => {
    const mockLabels = new Map([
      ['Q333', { label: 'Skill 1', description: 'Description 1' }],
      ['Q444', { label: 'Skill 2', description: 'Description 2' }],
    ]);
    mockFetchWikidataEntityLabelsBatch.mockResolvedValue(mockLabels);

    const { result } = renderHook(() => useWikidataEntityLabelsBatch(['Q333', 'Q444'], 'en'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockFetchWikidataEntityLabelsBatch).toHaveBeenCalledWith(['Q333', 'Q444'], 'en');
    expect(result.current.labels).toEqual({
      Q333: { label: 'Skill 1', description: 'Description 1' },
      Q444: { label: 'Skill 2', description: 'Description 2' },
    });
    expect(result.current.error).toBeNull();
  });

  it('sets error when fetch fails', async () => {
    mockFetchWikidataEntityLabelsBatch.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useWikidataEntityLabelsBatch(['Q333', 'Q444'], 'en'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toEqual(new Error('Network error'));
    expect(result.current.labels).toEqual({});
  });
});
