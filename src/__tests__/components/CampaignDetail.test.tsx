import { render, screen } from '@testing-library/react';
import * as stores from '@/stores';
import CampaignDetail from '@/app/(auth)/campaigns/[id]/components/CampaignDetail';

// ---------------------------------------------------------------------------
// Store mocks
// ---------------------------------------------------------------------------
jest.mock('@/stores', () => {
  const { createStoresMock } = require('../helpers/componentTestHelpers');
  return createStoresMock({
    pageContent: {
      'campaign-detail-metabase-qid': 'Metabase QID',
      'campaign-detail-start-date': 'Start Date',
      'campaign-detail-end-date': 'End Date',
      'campaign-detail-no-dates': 'No dates available',
    },
  });
});

// Mock next/image
jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: any) => {
    const { fill, priority, quality, placeholder, blurDataURL, ...imgProps } = props;
    return require('react').createElement('img', { ...imgProps, 'data-testid': 'image' });
  },
}));

const mockUseDarkMode = stores.useDarkMode as jest.Mock;
const mockUseLanguage = stores.useLanguage as jest.Mock;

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

const mockCampaignNoDates = {
  ...mockCampaign,
  min_start_date: null,
  max_end_date: null,
};

beforeEach(() => {
  jest.clearAllMocks();
  mockUseDarkMode.mockReturnValue(false);
  mockUseLanguage.mockReturnValue('en');
});

describe('CampaignDetail', () => {
  it('renders campaign metabase QID as main heading', () => {
    render(<CampaignDetail campaign={mockCampaign} />);
    // h1 with text-3xl font-bold should contain QID
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Q123456');
  });

  it('renders Metabase QID label and value', () => {
    render(<CampaignDetail campaign={mockCampaign} />);
    expect(screen.getByText('Metabase QID')).toBeInTheDocument();
    // The dd with font-mono text-capx-secondary-purple should have the value
    // There are two Q123456 elements (heading and dd) - use getAllByText
    const qidElements = screen.getAllByText('Q123456');
    expect(qidElements).toHaveLength(2);
  });

  it('renders start date when available', () => {
    render(<CampaignDetail campaign={mockCampaign} />);
    expect(screen.getByText('Start Date')).toBeInTheDocument();
    // Date is formatted - just check it's rendered
    const dd = screen.getAllByRole('definition');
    expect(dd.length).toBeGreaterThan(0);
  });

  it('renders end date when available', () => {
    render(<CampaignDetail campaign={mockCampaign} />);
    expect(screen.getByText('End Date')).toBeInTheDocument();
  });

  it('shows "No dates available" when both dates are null', () => {
    render(<CampaignDetail campaign={mockCampaignNoDates} />);
    expect(screen.getByText('No dates available')).toBeInTheDocument();
  });

  it('does not render start date section when min_start_date is null', () => {
    render(<CampaignDetail campaign={mockCampaignNoDates} />);
    expect(screen.queryByText('Start Date')).not.toBeInTheDocument();
  });

  it('does not render end date section when max_end_date is null', () => {
    render(<CampaignDetail campaign={mockCampaignNoDates} />);
    expect(screen.queryByText('End Date')).not.toBeInTheDocument();
  });

  it('applies light mode container class by default', () => {
    const { container } = render(<CampaignDetail campaign={mockCampaign} />);
    expect(container.firstChild).toHaveClass('bg-capx-light-bg');
  });

  it('applies dark mode container class when darkMode is true', () => {
    mockUseDarkMode.mockReturnValue(true);
    const { container } = render(<CampaignDetail campaign={mockCampaign} />);
    expect(container.firstChild).toHaveClass('bg-capx-dark-box-bg');
  });

  it('uses language from store for date formatting', () => {
    mockUseLanguage.mockReturnValue('pt');
    render(<CampaignDetail campaign={mockCampaign} />);
    // Component renders without error in different language
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Q123456');
  });

  it('renders definition list with proper structure', () => {
    render(<CampaignDetail campaign={mockCampaign} />);
    const dls = screen.getAllByRole('definition');
    // Should have 3 dd elements (metabase_qid, start_date, end_date)
    expect(dls).toHaveLength(3);
  });

  it('renders metabase QID with font-mono and purple color classes', () => {
    const { container } = render(<CampaignDetail campaign={mockCampaign} />);
    const qidValue = container.querySelector('.font-mono.text-capx-secondary-purple');
    expect(qidValue).not.toBeNull();
    expect(qidValue?.textContent).toBe('Q123456');
  });

  it('has max-width constraint on content', () => {
    const { container } = render(<CampaignDetail campaign={mockCampaign} />);
    const content = container.querySelector('.max-w-\\[600px\\]');
    expect(content).not.toBeNull();
  });

  it('uses pageContent for labels with fallback', () => {
    render(<CampaignDetail campaign={mockCampaign} />);
    // Uses mocked pageContent
    expect(screen.getByText('Metabase QID')).toBeInTheDocument();
    expect(screen.getByText('Start Date')).toBeInTheDocument();
    expect(screen.getByText('End Date')).toBeInTheDocument();
  });
});

describe('CampaignDetail - Edge cases', () => {
  it('handles campaign with only start date', () => {
    const campaignOnlyStart = {
      ...mockCampaign,
      max_end_date: null,
    };
    render(<CampaignDetail campaign={campaignOnlyStart} />);
    expect(screen.getByText('Start Date')).toBeInTheDocument();
    expect(screen.queryByText('End Date')).not.toBeInTheDocument();
    expect(screen.queryByText('No dates available')).not.toBeInTheDocument();
  });

  it('handles campaign with only end date', () => {
    const campaignOnlyEnd = {
      ...mockCampaign,
      min_start_date: null,
    };
    render(<CampaignDetail campaign={campaignOnlyEnd} />);
    expect(screen.queryByText('Start Date')).not.toBeInTheDocument();
    expect(screen.getByText('End Date')).toBeInTheDocument();
    expect(screen.queryByText('No dates available')).not.toBeInTheDocument();
  });

  it('handles empty string dates gracefully', () => {
    const campaignEmptyDates = {
      ...mockCampaign,
      min_start_date: '',
      max_end_date: '',
    };
    render(<CampaignDetail campaign={campaignEmptyDates} />);
    // Empty strings are falsy in JS, so they should behave like null
    expect(screen.getByText('No dates available')).toBeInTheDocument();
  });
});
