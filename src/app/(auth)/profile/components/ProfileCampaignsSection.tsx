'use client';

import Image from 'next/image';
import { useDarkMode, useIsMobile, usePageContent } from '@/stores';
import { useLanguage } from '@/stores';
import { useMetabaseEntityLabelsBatch, EntityLabelsMap } from '@/hooks/useMetabaseEntity';
import { Campaign } from '@/types/campaign';
import { useState, useMemo } from 'react';
import { motion, PanInfo } from 'framer-motion';
import WikiIcon from '@/public/static/images/wikimedia_logo_black.svg';
import WikiIconWhite from '@/public/static/images/wikimedia_logo_white.svg';
import { CampaignSummaryCard } from '@/components/CampaignSummaryCard';

interface ProfileCampaignsSectionProps {
  readonly campaigns: Campaign[];
  readonly count: number;
}

export default function ProfileCampaignsSection({
  campaigns,
  count,
}: ProfileCampaignsSectionProps) {
  const darkMode = useDarkMode();
  const isMobile = useIsMobile();
  const pageContent = usePageContent();
  const language = useLanguage();

  // Extract QIDs for batch fetching
  const campaignQids = useMemo(
    () => campaigns.map(c => c.metabase_qid).filter(qid => qid?.startsWith('Q')),
    [campaigns]
  );

  // Batch fetch all campaign labels in a single request
  const { labels: campaignLabels } = useMetabaseEntityLabelsBatch(campaignQids, language);

  const textSize = isMobile ? 'text-[14px]' : 'text-[24px]';
  const iconSize = isMobile ? { width: 20, height: 20 } : { width: 48, height: 48 };

  return (
    <section className="w-full">
      <div className={`flex flex-row gap-2 items-center ${isMobile ? '' : 'mb-[16px]'}`}>
        <div className="relative" style={{ height: iconSize.height, width: iconSize.width }}>
          <Image
            src={darkMode ? WikiIconWhite : WikiIcon}
            alt={pageContent['campaigns-banner-alt'] || 'Campaign illustration'}
            fill
            className="object-cover"
          />
        </div>
        <p
          className={`font-[Montserrat] ${textSize} not-italic font-extrabold leading-[normal] ${
            darkMode ? 'text-capx-light-bg' : 'text-capx-dark-box-bg'
          }`}
        >
          {pageContent['body-profile-section-title-campaigns'] || 'Campaigns'}{' '}
          <span>({count})</span>
        </p>
      </div>

      {campaigns.length > 0 ? (
        <CampaignsCarousel
          campaigns={campaigns}
          campaignLabels={campaignLabels}
          darkMode={darkMode}
          pageContent={pageContent}
          isMobile={isMobile}
        />
      ) : (
        <span
          className={`font-[Montserrat] ${textSize} ${darkMode ? 'text-white' : 'text-[#053749]'}`}
        >
          {pageContent['body-profile-campaigns-empty'] || 'No campaigns yet'}
        </span>
      )}
    </section>
  );
}

interface CampaignsCarouselProps {
  campaigns: Campaign[];
  campaignLabels: EntityLabelsMap;
  darkMode: boolean;
  pageContent: ReturnType<typeof usePageContent>;

  isMobile: boolean;
}

function CampaignsCarousel({
  campaigns,
  campaignLabels,
  darkMode,
  pageContent,

  isMobile,
}: CampaignsCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const cardWidth = isMobile ? 280 : 320;
  const cardGap = 16; // gap-4 = 16px
  const visibleCards = isMobile ? 1.5 : 3;
  const totalWidth = Math.max(
    0,
    campaigns.length * (cardWidth + cardGap) - visibleCards * (cardWidth + cardGap)
  );
  const maxIndex = Math.max(0, campaigns.length - Math.floor(visibleCards));

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    // Use the drag offset (info.offset.x) instead of absolute pointer position
    const dragOffset = info.offset.x;
    const index = Math.round(Math.abs(dragOffset) / (cardWidth + cardGap));
    const newIndex = Math.min(Math.max(0, index), maxIndex);
    setCurrentIndex(newIndex);
  };

  const handlePrevious = () => {
    const newIndex = Math.max(0, currentIndex - 1);
    setCurrentIndex(newIndex);
  };

  const handleNext = () => {
    const newIndex = Math.min(maxIndex, currentIndex + 1);
    setCurrentIndex(newIndex);
  };

  const canGoPrevious = currentIndex > 0;
  const canGoNext = currentIndex < maxIndex;

  const translateX = -currentIndex * (cardWidth + cardGap);

  return (
    <div className="relative w-full">
      <div className="w-full overflow-hidden px-4">
        <motion.div
          drag="x"
          dragConstraints={{
            left: -totalWidth,
            right: 0,
          }}
          dragElastic={0.1}
          dragTransition={{ bounceStiffness: 600, bounceDamping: 20 }}
          onDragEnd={handleDragEnd}
          animate={{ x: translateX }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="flex gap-4"
        >
          {campaigns.map(campaign => (
            <CampaignSummaryCard
              key={campaign.metabase_qid}
              campaign={campaign}
              labels={campaignLabels[campaign.metabase_qid]}
              darkMode={darkMode}
              pageContent={pageContent}
              href={`/campaigns/${campaign.metabase_qid}`}
              variant="carousel"
            />
          ))}
        </motion.div>
      </div>

      {/* Navigation arrows */}
      {campaigns.length > visibleCards && (
        <>
          {/* Previous button */}
          <button
            onClick={handlePrevious}
            disabled={!canGoPrevious}
            aria-label="Previous campaign"
            className={`
              absolute left-0 top-1/2 -translate-y-1/2 z-10
              p-2 rounded-full
              transition-all duration-200
              ${
                darkMode
                  ? 'bg-capx-dark-box-bg hover:bg-gray-700 text-white'
                  : 'bg-white hover:bg-gray-100 text-[#053749]'
              }
              ${!canGoPrevious ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer shadow-lg'}
              focus:outline-none focus:ring-2 focus:ring-blue-500
            `}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M15 18L9 12L15 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {/* Next button */}
          <button
            onClick={handleNext}
            disabled={!canGoNext}
            aria-label="Next campaign"
            className={`
              absolute right-0 top-1/2 -translate-y-1/2 z-10
              p-2 rounded-full
              transition-all duration-200
              ${
                darkMode
                  ? 'bg-capx-dark-box-bg hover:bg-gray-700 text-white'
                  : 'bg-white hover:bg-gray-100 text-[#053749]'
              }
              ${!canGoNext ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer shadow-lg'}
              focus:outline-none focus:ring-2 focus:ring-blue-500
            `}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M9 18L15 12L9 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </>
      )}
    </div>
  );
}
