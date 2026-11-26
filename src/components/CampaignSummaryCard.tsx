'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePageContent } from '@/stores';
import { Campaign } from '@/types/campaign';
import { EntityLabelsMap } from '@/hooks/useMetabaseEntity';
import CapxPersonEvents from '@/public/static/images/capx_person_events.svg';

interface CampaignSummaryCardProps {
  campaign: Campaign;
  labels: EntityLabelsMap[string] | undefined;
  darkMode: boolean;
  pageContent: ReturnType<typeof usePageContent>;
  href?: string;
  variant?: 'carousel' | 'detail';
}

export function CampaignSummaryCard({
  campaign,
  labels,
  darkMode,
  pageContent,
  href,
  variant = 'carousel',
}: CampaignSummaryCardProps) {
  const metabaseLabel = labels?.label ?? null;
  const displayTitle = metabaseLabel || campaign.metabase_qid;

  const isCarousel = variant === 'carousel';
  const cardClasses = isCarousel
    ? 'flex-shrink-0 w-[260px] md:w-[300px] p-4 rounded-lg transition-transform duration-200 hover:scale-105 flex flex-col text-left'
    : 'w-full p-4 rounded-lg flex flex-col text-left';

  const bgClass = isCarousel
    ? darkMode
      ? 'bg-capx-dark-box-bg'
      : 'bg-[#F6F6F6]'
    : darkMode
      ? 'bg-capx-dark-bg'
      : 'bg-[#EFEFEF]';

  const textColorClass = darkMode ? 'text-white' : 'text-[#053749]';

  const bannerHeight = isCarousel ? 'h-32' : 'h-40';

  // Use campaign's image if available, otherwise fall back to default
  const bannerImage = campaign.image || CapxPersonEvents;
  const isExternalImage = Boolean(campaign.image);

  const cardContent = (
    <>
      <div className={`relative w-full mb-3 rounded-lg overflow-hidden ${bannerHeight}`}>
        <Image
          src={bannerImage}
          alt={pageContent['campaigns-banner-alt'] || 'Campaign illustration'}
          fill
          className="object-contain"
          {...(isExternalImage ? { unoptimized: true } : {})}
        />
      </div>
      <h3
        className={`
          ${isCarousel ? 'text-base md:text-lg' : 'text-xl'}
          font-bold
          mt-2
          ${textColorClass}
        `}
      >
        {displayTitle}
      </h3>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={`${cardClasses} ${bgClass}`}>
        {cardContent}
      </Link>
    );
  }

  return <div className={`${cardClasses} ${bgClass}`}>{cardContent}</div>;
}
