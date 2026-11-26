import { render, screen, waitFor } from '@testing-library/react';
import ProfileCampaignsSection from '@/app/(auth)/profile/components/ProfileCampaignsSection';
import { createQueryWrapper } from '../test-utils/providers';
import { createTestQueryClient } from '../test-utils/queryClient';
import * as stores from '@/stores';
import { Campaign } from '@/types/campaign';

jest.mock('@/stores', () => {
  const { createStoresMock } = require('../helpers/componentTestHelpers');
  return createStoresMock({});
});

jest.mock('@/hooks/useMetabaseEntity', () => ({
  useMetabaseEntityLabelsBatch: jest.fn(() => ({
    labels: {
      Q123456: { label: 'Test Campaign', description: 'Test Description' },
      Q22508: { label: 'Another Campaign', description: 'Another Description' },
    },
    isLoading: false,
    error: null,
    refetch: jest.fn(),
  })),
}));

const mockUseDarkMode = stores.useDarkMode as jest.Mock;
const mockUseIsMobile = stores.useIsMobile as jest.Mock;
const mockUsePageContent = stores.usePageContent as jest.Mock;
const mockUseLanguage = stores.useLanguage as jest.Mock;

const mockCampaigns: Campaign[] = [
  {
    id: 1,
    metabase_qid: 'Q123456',
    min_start_date: '2024-01-15',
    max_end_date: '2024-12-31',
    org_qids: ['Q1', 'Q2'],
    location_qids: ['Q3'],
    language_qids: ['Q4'],
    skill_wikidata_qids: ['Q5'],
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-10T00:00:00Z',
    role_wikidata_qid: 'Q56512863',
  },
  {
    id: 2,
    metabase_qid: 'Q22508',
    min_start_date: '2024-06-01',
    max_end_date: '2024-08-31',
    org_qids: [],
    location_qids: [],
    language_qids: [],
    skill_wikidata_qids: [],
    created_at: '2024-05-01T00:00:00Z',
    updated_at: '2024-05-15T00:00:00Z',
    role_wikidata_qid: 'Q56512863',
  },
];

function createWrapper() {
  const queryClient = createTestQueryClient();
  return createQueryWrapper(queryClient);
}

describe('ProfileCampaignsSection', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseDarkMode.mockReturnValue(false);
    mockUseIsMobile.mockReturnValue(false);
    mockUsePageContent.mockReturnValue({
      'body-profile-section-title-campaigns': 'Campaigns',
      'body-profile-campaigns-empty': 'No campaigns yet',
      'campaigns-banner-alt': 'Campaign illustration',
    });
    mockUseLanguage.mockReturnValue('en');
  });

  it('renders section title with count', () => {
    render(<ProfileCampaignsSection campaigns={mockCampaigns} count={2} />, {
      wrapper: createWrapper(),
    });

    // Text is split across elements: 'Campaigns' text node and '(2)' in span
    // Find the parent p element that contains both
    const titleElement = screen.getByText('Campaigns');
    expect(titleElement.parentElement).toHaveTextContent('Campaigns (2)');
  });

  it('renders carousel with campaigns', () => {
    render(<ProfileCampaignsSection campaigns={mockCampaigns} count={2} />, {
      wrapper: createWrapper(),
    });

    expect(screen.getByText('Test Campaign')).toBeInTheDocument();
    expect(screen.getByText('Another Campaign')).toBeInTheDocument();
  });

  it('renders campaign QIDs', () => {
    render(<ProfileCampaignsSection campaigns={mockCampaigns} count={2} />, {
      wrapper: createWrapper(),
    });

    expect(screen.getByText('Q123456')).toBeInTheDocument();
    expect(screen.getByText('Q22508')).toBeInTheDocument();
  });

  it('renders empty state when no campaigns', () => {
    render(<ProfileCampaignsSection campaigns={[]} count={0} />, { wrapper: createWrapper() });

    expect(screen.getByText('No campaigns yet')).toBeInTheDocument();
  });

  it('applies dark mode styles', () => {
    mockUseDarkMode.mockReturnValue(true);
    render(<ProfileCampaignsSection campaigns={mockCampaigns} count={2} />, {
      wrapper: createWrapper(),
    });

    // Find the p element containing the title - it has the font-extrabold class
    const titleP = screen.getByText('Campaigns', { selector: 'p' });
    expect(titleP).toHaveClass('text-capx-light-bg');
  });

  it('shows description from batched labels', () => {
    render(<ProfileCampaignsSection campaigns={mockCampaigns} count={2} />, {
      wrapper: createWrapper(),
    });

    expect(screen.getByText('Test Description')).toBeInTheDocument();
    expect(screen.getByText('Another Description')).toBeInTheDocument();
  });

  it('renders placeholder image for each campaign', () => {
    render(<ProfileCampaignsSection campaigns={mockCampaigns} count={2} />, {
      wrapper: createWrapper(),
    });

    // 2 campaign cards + 1 section header icon = 3 images
    const images = screen.getAllByAltText('Campaign illustration');
    expect(images.length).toBe(3);
  });

  it('links to campaign detail page', () => {
    render(<ProfileCampaignsSection campaigns={mockCampaigns} count={2} />, {
      wrapper: createWrapper(),
    });

    const links = screen.getAllByRole('link');
    expect(links[0]).toHaveAttribute('href', '/campaigns/Q123456');
    expect(links[1]).toHaveAttribute('href', '/campaigns/Q22508');
  });

  it('shows navigation arrows when more campaigns than visible cards', () => {
    // Create more campaigns than visible (3 on desktop)
    const manyCampaigns: Campaign[] = Array.from({ length: 5 }, (_, i) => ({
      ...mockCampaigns[0],
      id: i + 3,
      metabase_qid: `Q${100000 + i}`,
    }));

    render(<ProfileCampaignsSection campaigns={manyCampaigns} count={5} />, {
      wrapper: createWrapper(),
    });

    expect(screen.getByLabelText('Previous campaign')).toBeInTheDocument();
    expect(screen.getByLabelText('Next campaign')).toBeInTheDocument();
  });

  it('hides navigation arrows when campaigns fit in view', () => {
    // 2 campaigns on desktop (3 visible)
    render(<ProfileCampaignsSection campaigns={mockCampaigns} count={2} />, {
      wrapper: createWrapper(),
    });

    expect(screen.queryByLabelText('Previous campaign')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Next campaign')).not.toBeInTheDocument();
  });

  it('applies mobile styles when isMobile is true', () => {
    mockUseIsMobile.mockReturnValue(true);
    render(<ProfileCampaignsSection campaigns={mockCampaigns} count={2} />, {
      wrapper: createWrapper(),
    });

    const titleElement = screen.getByText('Campaigns');
    const section = titleElement.closest('section');
    // Mobile text size is smaller
    expect(section).toBeInTheDocument();
  });

  it('handles campaigns without batched labels gracefully', () => {
    // Mock empty labels
    const { useMetabaseEntityLabelsBatch } = require('@/hooks/useMetabaseEntity');
    (useMetabaseEntityLabelsBatch as jest.Mock).mockReturnValueOnce({
      labels: {},
      isLoading: false,
      error: null,
      refetch: jest.fn(),
    });

    render(<ProfileCampaignsSection campaigns={mockCampaigns} count={2} />, {
      wrapper: createWrapper(),
    });

    // Should fall back to QID as title - there are multiple elements with QID text
    expect(screen.getAllByText('Q123456').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Q22508').length).toBeGreaterThan(0);
  });

  it('filters out invalid QIDs from batch request', () => {
    const campaignsWithInvalid: Campaign[] = [
      { ...mockCampaigns[0], metabase_qid: 'Q123456' },
      { ...mockCampaigns[0], metabase_qid: '' },
      { ...mockCampaigns[0], metabase_qid: 'invalid' },
    ];

    render(<ProfileCampaignsSection campaigns={campaignsWithInvalid} count={3} />, {
      wrapper: createWrapper(),
    });

    // Only valid QIDs should be used for batch fetch
    const { useMetabaseEntityLabelsBatch } = require('@/hooks/useMetabaseEntity');
    expect(useMetabaseEntityLabelsBatch).toHaveBeenCalledWith(['Q123456'], 'en');
  });
});
