'use client';

import { useDarkMode } from '@/stores';
import SkeletonBase from './SkeletonBase';

export default function CampaignDetailSkeleton() {
  const darkMode = useDarkMode();

  return (
    <div
      data-testid="skeleton-base"
      className={`w-full max-w-screen-xl mx-auto px-4 py-8 md:pb-6 md:pt-10 md:px-8 lg:px-12 
        ${darkMode ? 'bg-capx-dark-box-bg' : 'bg-capx-light-bg'}
      `}
    >
      <div className="flex flex-col gap-8 max-w-[600px] mx-auto">
        <div className="flex flex-col gap-4">
          <SkeletonBase className="h-8 w-48" />
          <SkeletonBase className="h-4 w-64" />
          <SkeletonBase className="h-4 w-48" />
        </div>
      </div>
    </div>
  );
}
