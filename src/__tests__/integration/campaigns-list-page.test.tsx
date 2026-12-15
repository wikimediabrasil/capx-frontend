import { render, screen, waitFor } from '@testing-library/react';
import * as stores from '@/stores';
import CampaignsListPage from '@/app/campaigns/page';
import { createQueryWrapper } from '../test-utils/providers';
import { createTestQueryClient } from '../test-utils/queryClient';

jest.mock('@/stores', () => {
  const { createStoresMock } = require('../helpers/componentTestHelpers');
  return createStoresMock({
    pageContent: {
      'campaigns-banner-title': 'Campaigns',
      'campaigns-banner-alt': 'Campaigns illustration',
      'campaigns-error': 'Failed to load campaigns',
      'campaigns-empty': 'No campaigns found',
      'campaign-detail-no-date': 'No date available',
      'campaign-detail-organizations': 'Organizations',
      'campaign-detail-locations': 'Locations',
      'campaign-detail-languages': 'Languages',
      'campaign-detail-skills': 'Skills',
      'campaign-detail-view-metabase': 'View on Metabase',
      'campaign-detail-not-found-title': 'Campaign not found',
      'campaign-detail-not-found-desc':
        'The campaign you are looking for does not exist or has been removed.',
    },
  });
});

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(() => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  })),
  usePathname: jest.fn(() => '/campaigns'),
  useSearchParams: jest.fn(() => new URLSearchParams()),
}));

jest.mock('@/hooks/useCampaign', () => ({
  useCampaigns: jest.fn(),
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
  useMetabaseEntityLabels: jest.fn((qid: string) => {
    const labels: Record<string, { label: string; description: string }> = {
      Q123456: { label: 'Test Campaign 1', description: 'Description 1' },
      Q789012: { label: 'Test Campaign 2', description: 'Description 2' },
      Q1: { label: 'Test Org', description: '' },
      Q2: { label: 'Test Language', description: '' },
    };
    return {
      label: labels[qid]?.label || qid,
      description: labels[qid]?.description || '',
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    };
  }),
  useMetabaseEntityLabelsBatch: jest.fn(() => ({
    labels: {
      Q1: { label: 'Test Org', description: '' },
      Q2: { label: 'Test Language', description: '' },
      Q5: { label: 'Test Location', description: '' },
    },
    isLoading: false,
    error: null,
    refetch: jest.fn(),
  })),
  useWikidataEntityLabelsBatch: jest.fn(() => ({
    labels: {
      Q3: { label: 'Test Skill', description: '' },
      Q4: { label: 'Another Skill', description: '' },
    },
    isLoading: false,
    error: null,
    refetch: jest.fn(),
  })),
}));

import { useCampaigns } from '@/hooks/useCampaign';

const mockUseCampaigns = useCampaigns as jest.Mock;
const mockUseDarkMode = stores.useDarkMode as jest.Mock;

const mockCampaigns = [
  {
    id: 1,
    metabase_qid: 'Q123456',
    min_start_date: '2024-01-15',
    max_end_date: '2024-12-31',
    org_qids: ['Q1'],
    location_qids: ['Q5'],
    language_qids: ['Q2'],
    skill_wikidata_qids: ['Q3'],
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-10T00:00:00Z',
  },
  {
    id: 2,
    metabase_qid: 'Q789012',
    min_start_date: '2024-06-01',
    max_end_date: '2024-08-31',
    org_qids: [],
    location_qids: [],
    language_qids: [],
    skill_wikidata_qids: ['Q4'],
    created_at: '2024-03-01T00:00:00Z',
    updated_at: '2024-03-05T00:00:00Z',
  },
];

function createWrapper() {
  const queryClient = createTestQueryClient();
  return createQueryWrapper(queryClient);
}

describe('CampaignsListPage (integration)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseDarkMode.mockReturnValue(false);
  });

  it('renders skeleton while loading', () => {
    mockUseCampaigns.mockReturnValue({
      campaigns: [],
      count: 0,
      isLoading: true,
      error: null,
      refetch: jest.fn(),
    });

    render(<CampaignsListPage />, { wrapper: createWrapper() });

    expect(screen.getAllByTestId('skeleton-base')).toHaveLength(5);
  });

  it('renders campaigns list when loaded successfully', async () => {
    mockUseCampaigns.mockReturnValue({
      campaigns: mockCampaigns,
      count: 2,
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<CampaignsListPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      const headings = screen.getAllByRole('heading', { level: 2 });
      expect(headings).toHaveLength(2);
      expect(headings[0]).toHaveTextContent('Test Campaign 1');
      expect(headings[1]).toHaveTextContent('Test Campaign 2');
    });

    expect(screen.getByText('Q123456')).toBeInTheDocument();
    expect(screen.getByText('Q789012')).toBeInTheDocument();
  });

  it('renders error state when campaigns fail to load', () => {
    mockUseCampaigns.mockReturnValue({
      campaigns: [],
      count: 0,
      isLoading: false,
      error: new Error('Failed to load campaigns'),
      refetch: jest.fn(),
    });

    render(<CampaignsListPage />, { wrapper: createWrapper() });

    expect(screen.getByText('Failed to load campaigns')).toBeInTheDocument();
  });

  it('renders empty state when no campaigns', () => {
    mockUseCampaigns.mockReturnValue({
      campaigns: [],
      count: 0,
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<CampaignsListPage />, { wrapper: createWrapper() });

    expect(screen.getByText('No campaigns found')).toBeInTheDocument();
  });

  it('shows pagination when multiple pages', async () => {
    mockUseCampaigns.mockReturnValue({
      campaigns: mockCampaigns,
      count: 25, // More than 10 per page = 3 pages
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<CampaignsListPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      const headings = screen.getAllByRole('heading', { level: 2 });
      expect(headings).toHaveLength(2);
    });

    // Check pagination buttons exist
    expect(screen.getByText('«')).toBeInTheDocument();
    expect(screen.getByText('‹')).toBeInTheDocument();
    expect(screen.getByText('›')).toBeInTheDocument();
    expect(screen.getByText('»')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('applies light mode bg by default', async () => {
    mockUseCampaigns.mockReturnValue({
      campaigns: mockCampaigns,
      count: 2,
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    });

    const { container } = render(<CampaignsListPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      const headings = screen.getAllByRole('heading', { level: 2 });
      expect(headings).toHaveLength(2);
    });

    // CampaignCard has the background class
    const cards = container.querySelectorAll('[class*="bg-[#EFEFEF]"]');
    expect(cards.length).toBeGreaterThan(0);
  });

  it('applies dark mode bg when darkMode is true', async () => {
    mockUseDarkMode.mockReturnValue(true);
    mockUseCampaigns.mockReturnValue({
      campaigns: mockCampaigns,
      count: 2,
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    });

    const { container } = render(<CampaignsListPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      const headings = screen.getAllByRole('heading', { level: 2 });
      expect(headings).toHaveLength(2);
    });

    // CampaignCard uses the same dark background as Wikimedia project cards
    const cards = container.querySelectorAll('[class~="bg-capx-dark-bg"]');
    expect(cards.length).toBeGreaterThan(0);
  });

  it('calls useCampaigns with correct params (limit=10, offset=0, ordering)', async () => {
    mockUseCampaigns.mockReturnValue({
      campaigns: mockCampaigns,
      count: 2,
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<CampaignsListPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      const headings = screen.getAllByRole('heading', { level: 2 });
      expect(headings).toHaveLength(2);
    });

    expect(mockUseCampaigns).toHaveBeenCalledWith({
      limit: 10,
      offset: 0,
      filters: { ordering: '-start_date' },
    });
  });

  it('shows Banner with correct props', async () => {
    mockUseCampaigns.mockReturnValue({
      campaigns: mockCampaigns,
      count: 2,
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<CampaignsListPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      const headings = screen.getAllByRole('heading', { level: 2 });
      expect(headings).toHaveLength(2);
    });

    // Banner image should be present
    const bannerImage = screen.getByAltText('Campaigns illustration');
    expect(bannerImage).toBeInTheDocument();
  });

  it('handles campaigns with null dates', async () => {
    const campaignsNoDates = [
      {
        ...mockCampaigns[0],
        min_start_date: null,
        max_end_date: null,
      },
    ];

    mockUseCampaigns.mockReturnValue({
      campaigns: campaignsNoDates,
      count: 1,
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<CampaignsListPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      const headings = screen.getAllByRole('heading', { level: 2 });
      expect(headings).toHaveLength(1);
    });

    expect(screen.getByText('No date available')).toBeInTheDocument();
  });

  it('renders organization, language, and skill tags', async () => {
    mockUseCampaigns.mockReturnValue({
      campaigns: mockCampaigns,
      count: 2,
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<CampaignsListPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      const headings = screen.getAllByRole('heading', { level: 2 });
      expect(headings).toHaveLength(2);
    });

    // Check for organization, language, and skill labels (based on mock data)
    // First campaign has org_qids, language_qids, skill_wikidata_qids
    // Second campaign has only skill_wikidata_qids
    expect(screen.getAllByText('Organizations')).toHaveLength(1);
    expect(screen.getAllByText('Locations')).toHaveLength(1);
    expect(screen.getAllByText('Test Location')).toHaveLength(1);
    expect(screen.getAllByText('Languages')).toHaveLength(1);
    expect(screen.getAllByText('Skills')).toHaveLength(2);
  });

  it('shows a Details button first and no "View on Metabase" button', async () => {
    mockUseCampaigns.mockReturnValue({
      campaigns: mockCampaigns,
      count: 2,
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<CampaignsListPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      const headings = screen.getAllByRole('heading', { level: 2 });
      expect(headings).toHaveLength(2);
    });

    // One Details button per card
    const detailsButtons = screen.getAllByRole('button', { name: 'Details' });
    expect(detailsButtons).toHaveLength(2);

    // Details is the first action button in each card
    const firstCard = detailsButtons[0].closest('.flex.flex-row.gap-2');
    expect(firstCard?.querySelector('button, a')).toBe(detailsButtons[0]);

    // The Metabase QID link remains, but the button was removed
    expect(screen.queryByRole('button', { name: 'View on Metabase' })).toBeNull();
    expect(screen.queryByRole('link', { name: /View on Metabase/ })).toBeNull();
    expect(screen.getAllByRole('link', { name: /Q123456/ }).length).toBeGreaterThan(0);
  });
});
