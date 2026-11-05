import { render } from '@testing-library/react';
import * as stores from '@/stores';
import CampaignDetailSkeleton from '@/components/skeletons/CampaignDetailSkeleton';

// ---------------------------------------------------------------------------
// Store mocks
// ---------------------------------------------------------------------------
jest.mock('@/stores', () => {
  const { createStoresMock } = require('../helpers/componentTestHelpers');
  return createStoresMock();
});

const mockUseDarkMode = stores.useDarkMode as jest.Mock;
const mockUseIsMobile = stores.useIsMobile as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
  mockUseDarkMode.mockReturnValue(false);
  mockUseIsMobile.mockReturnValue(false);
});

describe('CampaignDetailSkeleton', () => {
  it('renders without crashing', () => {
    const { container } = render(<CampaignDetailSkeleton />);
    expect(container.firstChild).not.toBeNull();
  });

  it('renders a main wrapper div', () => {
    const { container } = render(<CampaignDetailSkeleton />);
    expect(container.querySelector('div')).not.toBeNull();
  });

  it('renders title skeleton (h-8 w-48)', () => {
    const { container } = render(<CampaignDetailSkeleton />);
    const titleSkeleton = container.querySelector('.h-8.w-48');
    expect(titleSkeleton).not.toBeNull();
  });

  it('renders metabase QID skeleton (h-4 w-64)', () => {
    const { container } = render(<CampaignDetailSkeleton />);
    const qidSkeleton = container.querySelector('.h-4.w-64');
    expect(qidSkeleton).not.toBeNull();
  });

  it('renders date skeleton (h-4 w-48)', () => {
    const { container } = render(<CampaignDetailSkeleton />);
    const dateSkeleton = container.querySelector('.h-4.w-48');
    expect(dateSkeleton).not.toBeNull();
  });

  it('applies light mode bg by default', () => {
    const { container } = render(<CampaignDetailSkeleton />);
    expect(container.firstChild).toHaveClass('bg-capx-light-bg');
  });

  it('applies dark mode bg when darkMode is true', () => {
    mockUseDarkMode.mockReturnValue(true);
    const { container } = render(<CampaignDetailSkeleton />);
    expect(container.firstChild).toHaveClass('bg-capx-dark-box-bg');
  });
});
