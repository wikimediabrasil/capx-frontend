import { render, screen, waitFor } from '@testing-library/react';
import * as stores from '@/stores';
import CampaignDetailPage from '@/app/campaigns/[id]/page';
import { createQueryWrapper } from '../test-utils/providers';
import { createTestQueryClient } from '../test-utils/queryClient';

jest.mock('@/stores', () => {
  const { createStoresMock } = require('../helpers/componentTestHelpers');
  return createStoresMock({});
});

jest.mock('next/navigation', () => ({
  useParams: jest.fn(() => ({ id: 'Q123456' })),
  useRouter: jest.fn(() => ({ push: jest.fn() })),
}));

jest.mock('@/hooks/useCampaign', () => ({
  useCampaign: jest.fn(),
  useUserCampaigns: jest.fn(() => ({
    userCampaigns: [],
    count: 0,
    isLoading: false,
    error: null,
    refetch: jest.fn(),
  })),
  useAddCampaignToProfile: jest.fn(() => ({
    mutate: jest.fn(),
    isPending: false,
  })),
  useRemoveCampaignFromProfile: jest.fn(() => ({
    mutate: jest.fn(),
    isPending: false,
  })),
}));

jest.mock('@/hooks/useMetabaseEntity', () => ({
  useMetabaseEntityLabels: jest.fn(() => ({
    label: 'Test Campaign',
    description: 'Test Description',
    isLoading: false,
    error: null,
    refetch: jest.fn(),
  })),
  useMetabaseEntityLabelsBatch: jest.fn(() => ({
    labels: {},
    isLoading: false,
    error: null,
    refetch: jest.fn(),
  })),
  useWikidataEntityLabelsBatch: jest.fn(() => ({
    labels: {},
    isLoading: false,
    error: null,
    refetch: jest.fn(),
  })),
}));

import { useCampaign } from '@/hooks/useCampaign';

const mockUseCampaign = useCampaign as jest.Mock;
const mockUseDarkMode = stores.useDarkMode as jest.Mock;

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

describe('CampaignDetailPage (integration)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseDarkMode.mockReturnValue(false);
  });

  it('renders skeleton while loading', () => {
    mockUseCampaign.mockReturnValue({
      campaign: null,
      isLoading: true,
      error: null,
      refetch: jest.fn(),
    });

    render(<CampaignDetailPage />, { wrapper: createWrapper() });

    expect(screen.getByTestId('skeleton-base')).toBeInTheDocument();
  });

  it('renders campaign detail when loaded successfully', async () => {
    mockUseCampaign.mockReturnValue({
      campaign: mockCampaign,
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<CampaignDetailPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Test Campaign');
    });

    expect(screen.getByText('Q123456')).toBeInTheDocument();
    expect(screen.getByText('01/15/2024 - 12/31/2024')).toBeInTheDocument();
  });

  it('renders error state when campaign fails to load', () => {
    mockUseCampaign.mockReturnValue({
      campaign: null,
      isLoading: false,
      error: new Error('Failed to load campaign'),
      refetch: jest.fn(),
    });

    render(<CampaignDetailPage />, { wrapper: createWrapper() });

    expect(screen.getByText('Campaign not found')).toBeInTheDocument();
  });

  it('shows formatted date range when campaign has min_start_date and max_end_date', async () => {
    mockUseCampaign.mockReturnValue({
      campaign: mockCampaign,
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<CampaignDetailPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Test Campaign');
    });

    // The formatted date should be in the format MM/DD/YYYY - MM/DD/YYYY for en-US
    expect(screen.getByText('01/15/2024 - 12/31/2024')).toBeInTheDocument();
  });

  it('applies light mode bg by default', async () => {
    mockUseCampaign.mockReturnValue({
      campaign: mockCampaign,
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    });

    const { container } = render(<CampaignDetailPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Test Campaign');
    });

    // CampaignCard has the background class
    const card = container.querySelector('[class*="bg-[#EFEFEF]"]');
    expect(card).toBeInTheDocument();
  });

  it('applies dark mode bg when darkMode is true', async () => {
    mockUseDarkMode.mockReturnValue(true);
    mockUseCampaign.mockReturnValue({
      campaign: mockCampaign,
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    });

    const { container } = render(<CampaignDetailPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Test Campaign');
    });

    // CampaignCard uses the same dark background as Wikimedia project cards
    const card = container.querySelector('[class~="bg-capx-dark-bg"]');
    expect(card).toBeInTheDocument();
  });

  it('uses useParams to get campaign QID', async () => {
    mockUseCampaign.mockReturnValue({
      campaign: mockCampaign,
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<CampaignDetailPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Test Campaign');
    });

    // Verify useCampaign was called with the QID from params
    expect(mockUseCampaign).toHaveBeenCalledWith('Q123456');
  });

  it('handles string QID from params correctly', async () => {
    const { useParams } = require('next/navigation');
    useParams.mockReturnValue({ id: 'Q22508' });

    mockUseCampaign.mockReturnValue({
      campaign: { ...mockCampaign, metabase_qid: 'Q22508' },
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<CampaignDetailPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Test Campaign');
    });

    expect(mockUseCampaign).toHaveBeenCalledWith('Q22508');
  });

  it('handles array QID param correctly', async () => {
    const { useParams } = require('next/navigation');
    useParams.mockReturnValue({ id: ['Q99999'] });

    mockUseCampaign.mockReturnValue({
      campaign: { ...mockCampaign, metabase_qid: 'Q99999' },
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<CampaignDetailPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Test Campaign');
    });

    expect(mockUseCampaign).toHaveBeenCalledWith('Q99999');
  });

  it('does not render the Details button on the detail page', async () => {
    mockUseCampaign.mockReturnValue({
      campaign: mockCampaign,
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<CampaignDetailPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Test Campaign');
    });

    expect(screen.queryByRole('button', { name: 'Details' })).toBeNull();
  });
});
