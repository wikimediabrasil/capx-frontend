'use client';

import CampaignDetail from './components/CampaignDetail';
import { CampaignDetailSkeleton } from '@/components/skeletons';
import { useCampaign } from '@/hooks/useCampaign';
import { useParams } from 'next/navigation';

export default function CampaignDetailPage() {
  const { id } = useParams();
  const campaignId = Number(Array.isArray(id) ? id[0] : id);

  const { campaign, isLoading, error } = useCampaign(campaignId);

  if (isLoading || !campaign) {
    return <CampaignDetailSkeleton />;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <h2 className="text-xl font-bold text-red-600 mb-2">
          {error?.message || 'Failed to load campaign'}
        </h2>
        <p className="text-gray-500 dark:text-gray-400">Please try again later.</p>
      </div>
    );
  }

  return <CampaignDetail campaign={campaign} />;
}
