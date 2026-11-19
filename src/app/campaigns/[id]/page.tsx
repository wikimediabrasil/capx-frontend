'use client';

import Banner from '@/components/Banner';
import CampaignCard from './components/CampaignCard';
import { useCampaign } from '@/hooks/useCampaign';
import { useParams } from 'next/navigation';
import { usePageContent } from '@/stores';
import CapxPersonEvent from '@/public/static/images/capx_person_events.svg';

export default function CampaignDetailPage() {
  const { id } = useParams();
  const campaignId = Array.isArray(id) ? id[0] : id;
  const pageContent = usePageContent();

  const { campaign, isLoading, error } = useCampaign(campaignId);

  return (
    <section className="w-full flex flex-col min-h-screen pt-24 md:pt-8 gap-4 mx-auto md:max-w-[1200px]">
      <Banner
        image={CapxPersonEvent}
        title={pageContent['campaigns-banner-title'] || 'Campaign'}
        alt={pageContent['campaigns-banner-alt'] || 'Campaign illustration'}
      />

      <div className="w-full max-w-screen-xl mx-auto px-4 flex-1">
        {isLoading ? (
          <CampaignCard campaign={{ metabase_qid: campaignId || '' }} isLoading={true} />
        ) : error ? (
          <CampaignCard campaign={{ metabase_qid: campaignId || '' }} error={true} />
        ) : !campaign ? (
          <CampaignCard campaign={{ metabase_qid: campaignId || '' }} error={true} />
        ) : (
          <CampaignCard campaign={campaign} />
        )}
      </div>
    </section>
  );
}
