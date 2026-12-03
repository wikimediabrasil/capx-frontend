'use client';

import Banner from '@/components/Banner';
import CampaignCard from '@/app/campaigns/[id]/components/CampaignCard';
import { useCampaigns } from '@/hooks/useCampaign';
import { usePageContent } from '@/stores';
import { PaginationButtons } from '@/components/PaginationButtons';
import { useState, useEffect } from 'react';
import CapxPersonEvent from '@/public/static/images/capx_person_events.svg';

export default function CampaignsListPage() {
  const pageContent = usePageContent();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const offset = (currentPage - 1) * itemsPerPage;

  const {
    campaigns,
    count: totalRecords,
    isLoading,
    error,
  } = useCampaigns({
    limit: itemsPerPage,
    offset,
    filters: {
      ordering: '-start_date',
    },
  });

  const numberOfPages = Math.ceil(totalRecords / itemsPerPage) || 1;

  // Reset to first page when filters change (if any filters added in future)
  useEffect(() => {
    setCurrentPage(1);
  }, []);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= numberOfPages) {
      setCurrentPage(newPage);
      window.scrollTo(0, 0);
    }
  };

  return (
    <section className="w-full flex flex-col min-h-screen pt-24 md:pt-8 gap-4 mx-auto md:max-w-[1200px]">
      <Banner
        image={CapxPersonEvent}
        title={pageContent['campaigns-list-banner-title'] || 'Campaigns'}
        alt={pageContent['campaigns-list-banner-alt'] || 'Campaigns illustration'}
      />

      <div className="w-full max-w-screen-xl mx-auto px-4 flex-1">
        {isLoading ? (
          <>
            {[...Array(5)].map((_, i) => (
              <CampaignCard key={i} campaign={{ metabase_qid: '', id: i }} isLoading={true} />
            ))}
          </>
        ) : error ? (
          <div className="text-center py-12">
            <p className="font-Montserrat text-lg">
              {pageContent['campaigns-error'] || 'Failed to load campaigns'}
            </p>
          </div>
        ) : campaigns.length === 0 ? (
          <div className="text-center py-12">
            <p className="font-Montserrat text-lg">
              {pageContent['campaigns-empty'] || 'No campaigns found'}
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {campaigns.map(campaign => (
                <CampaignCard key={campaign.id} campaign={campaign} />
              ))}
            </div>

            {/* Pagination */}
            <PaginationButtons
              currentPage={currentPage}
              totalPages={numberOfPages}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>
    </section>
  );
}
