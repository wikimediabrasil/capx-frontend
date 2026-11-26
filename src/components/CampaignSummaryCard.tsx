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
  const metabaseDescription = labels?.description ?? null;
  const displayTitle = metabaseLabel || campaign.metabase_qid;

  const isCarousel = variant === 'carousel';
  const cardClasses = isCarousel
    ? 'flex-shrink-0 w-[280px] md:w-[320px] p-4 rounded-lg transition-transform duration-200 hover:scale-105 flex flex-col text-left'
    : 'w-full p-4 rounded-lg flex flex-col text-left';

  const bgClass = isCarousel
    ? darkMode
      ? 'bg-capx-dark-box-bg'
      : 'bg-[#F6F6F6]'
    : darkMode
      ? 'bg-capx-dark-bg'
      : 'bg-[#EFEFEF]';

  const textColorClass = darkMode ? 'text-white' : 'text-[#053749]';
  const descColorClass = darkMode ? 'text-gray-300' : 'text-gray-600';
  const qidColorClass = 'text-capx-secondary-purple';

  const bannerHeight = isCarousel ? 'h-32' : 'h-40';

  const cardContent = (
    <>
      <div className="relative w-full mb-3 rounded-lg overflow-hidden">
        <Image
          src={CapxPersonEvents}
          alt={pageContent['campaigns-banner-alt'] || 'Campaign illustration'}
          fill
          className={`${bannerHeight} object-cover`}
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
      {metabaseDescription && (
        <p
          className={`
            ${isCarousel ? 'text-sm' : 'text-sm leading-relaxed'}
            mt-1
            font-medium
            ${isCarousel ? 'line-clamp-2' : ''}
            ${descColorClass}
          `}
        >
          {metabaseDescription}
        </p>
      )}
      <p className={`font-Montserrat text-xs font-mono ${qidColorClass} mt-2`}>
        {campaign.metabase_qid}
      </p>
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
