'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useDarkMode, usePageContent, useSession } from '@/stores';
import { formatCampaignDateString } from '@/lib/utils/dateLocale';
import { useLanguage } from '@/stores';
import {
  useMetabaseEntityLabels,
  useMetabaseEntityLabelsBatch,
  useWikidataEntityLabelsBatch,
} from '@/hooks/useMetabaseEntity';
import {
  useUserCampaigns,
  useAddCampaignToProfile,
  useRemoveCampaignFromProfile,
} from '@/hooks/useCampaign';
import BarCodeIcon from '@/public/static/images/barcode.svg';
import BarCodeLightIcon from '@/public/static/images/barcode_white.svg';
import MetabaseIcon from '@/public/static/images/metabase_black.svg';
import MetabaseLightIcon from '@/public/static/images/metabase_light.svg';

interface CampaignCardProps {
  campaign: {
    metabase_qid: string;
    org_qids?: string[];
    location_qids?: string[];
    language_qids?: string[];
    skill_wikidata_qids?: string[];
    min_start_date?: string | null;
    max_end_date?: string | null;
    image?: string | null;
  };
  isLoading?: boolean;
  error?: boolean;
  isDetailPage?: boolean;
}

export default function CampaignCard({
  campaign,
  isLoading,
  error,
  isDetailPage,
}: CampaignCardProps) {
  const darkMode = useDarkMode();
  const pageContent = usePageContent();
  const language = useLanguage();
  const router = useRouter();

  // Fetch campaign's own Metabase label/description
  const {
    label: metabaseLabel,
    description: metabaseDescription,
    isLoading: isLoadingMetabase,
  } = useMetabaseEntityLabels(campaign.metabase_qid, language);

  // Fetch labels for org_qids, location_qids and language_qids from Metabase (batched)
  const metabaseQids = [
    ...(campaign.org_qids || []),
    ...(campaign.location_qids || []),
    ...(campaign.language_qids || []),
  ];
  const { labels: metabaseLabels } = useMetabaseEntityLabelsBatch(metabaseQids, language);

  // Fetch labels for skill_wikidata_qids from Wikidata (batched)
  const { labels: wikidataLabels } = useWikidataEntityLabelsBatch(
    campaign.skill_wikidata_qids || [],
    language
  );

  const dateString = formatCampaignDateString(
    campaign.min_start_date ?? null,
    campaign.max_end_date ?? null,
    language
  );

  const label = (key: string, fallback: string) => pageContent[key] || fallback;

  const displayTitle = metabaseLabel || campaign.metabase_qid;

  // Get label for a Metabase QID (org or language)
  const getMetabaseLabel = (qid: string) => {
    return metabaseLabels[qid]?.label || qid;
  };

  // Get label for a Wikidata QID (skill)
  const getWikidataLabel = (qid: string) => {
    return wikidataLabels[qid]?.label || qid;
  };

  // User campaigns hooks for add/remove functionality
  const session = useSession();
  const { userCampaigns } = useUserCampaigns();
  const isCampaignInProfile = userCampaigns.some(c => c.metabase_qid === campaign.metabase_qid);

  const addCampaignMutation = useAddCampaignToProfile();
  const removeCampaignMutation = useRemoveCampaignFromProfile();

  const handleAddCampaign = () => {
    if (!session?.user?.token) return;
    // Default role: participant (Q56512863)
    addCampaignMutation.mutate({
      campaign: campaign.metabase_qid,
      role_wikidata_qid: 'Q56512863',
    });
  };

  const handleRemoveCampaign = () => {
    removeCampaignMutation.mutate(campaign.metabase_qid);
  };

  if (isLoading || isLoadingMetabase) {
    return <CampaignCardSkeleton />;
  }

  if (error) {
    return <CampaignCardNotFound campaignQid={campaign.metabase_qid} />;
  }

  const bannerImage = campaign.image;
  const isExternalImage = Boolean(campaign.image);

  const handleDetailsClick = () => {
    router.push(`/campaigns/${campaign.metabase_qid}`);
  };

  return (
    <div
      className={`
        flex flex-col rounded-[4px] p-4
        w-full max-w-screen-xl mx-auto
        ${darkMode ? 'bg-capx-dark-bg text-white' : 'bg-[#EFEFEF] text-capx-dark-box-bg'}
      `}
    >
      <div className="flex flex-col lg:flex-row gap-8">
        {/* left column on desktop, top on mobile */}
        {bannerImage && (
          <div className="relative lg:w-72 lg:flex-shrink-0 w-full h-64 mb-4 lg:mb-0 rounded-lg overflow-hidden">
            <Image
              src={bannerImage}
              alt={pageContent['campaigns-banner-alt'] || 'Campaign illustration'}
              fill
              className="object-contain"
              {...(isExternalImage ? { unoptimized: true } : {})}
            />
          </div>
        )}
        {/* right column on desktop, below on mobile */}
        <div className="flex flex-col gap-4 flex-1 min-w-0">
          {/* Title */}
          <div className="flex flex-col gap-1">
            <h2 className="font-Montserrat font-extrabold text-xl">{displayTitle}</h2>

            <a
              href={`https://metabase.wikibase.cloud/wiki/Item:${campaign.metabase_qid}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`font-Montserrat text-sm hover:underline underline-offset-2 font-mono ${
                darkMode ? 'text-white' : 'text-capx-secondary-purple'
              }`}
            >
              <span className="flex items-center gap-1">
                <Image
                  src={darkMode ? MetabaseLightIcon : MetabaseIcon}
                  alt="Metabase"
                  width={14}
                  height={14}
                  className="inline"
                />
                {campaign.metabase_qid}
              </span>
            </a>
          </div>

          {/* Description */}
          {metabaseDescription && (
            <p className="font-Montserrat text-sm leading-relaxed">{metabaseDescription}</p>
          )}

          {/* Date */}
          <div className="flex flex-wrap items-center gap-2">
            {dateString && (
              <span className="font-Montserrat text-sm font-medium">{dateString}</span>
            )}
            {!dateString && (
              <span className="font-Montserrat text-sm font-medium text-gray-500">
                {label('campaign-detail-no-date', 'No date available')}
              </span>
            )}
          </div>

          {/* Organizations */}
          {campaign.org_qids && campaign.org_qids.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="font-Montserrat text-sm font-extrabold">
                {label('campaign-detail-organizations', 'Organizations')}
              </p>
              <div className="flex flex-row flex-wrap gap-2">
                {campaign.org_qids.map((qid, _index) => (
                  <a
                    key={qid}
                    href={`https://metabase.wikibase.cloud/wiki/Item:${qid}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-Montserrat text-sm px-2 py-1 rounded-[8px] w-fit whitespace-nowrap transition-opacity hover:opacity-80 flex items-center gap-1"
                    style={{
                      backgroundColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                      color: darkMode ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.7)',
                    }}
                  >
                    <Image
                      src={darkMode ? MetabaseLightIcon : MetabaseIcon}
                      alt="Metabase"
                      width={14}
                      height={14}
                      className="inline"
                    />
                    {getMetabaseLabel(qid)}
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Locations */}
          {campaign.location_qids && campaign.location_qids.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="font-Montserrat text-sm font-extrabold">
                {label('campaign-detail-locations', 'Locations')}
              </p>
              <div className="flex flex-row flex-wrap gap-2">
                {campaign.location_qids.map(qid => (
                  <a
                    key={qid}
                    href={`https://metabase.wikibase.cloud/wiki/Item:${qid}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-Montserrat text-sm px-2 py-1 rounded-[8px] w-fit whitespace-nowrap transition-opacity hover:opacity-80 flex items-center gap-1"
                    style={{
                      backgroundColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                      color: darkMode ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.7)',
                    }}
                  >
                    <Image
                      src={darkMode ? MetabaseLightIcon : MetabaseIcon}
                      alt="Metabase"
                      width={14}
                      height={14}
                      className="inline"
                    />
                    {getMetabaseLabel(qid)}
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Languages */}
          {campaign.language_qids && campaign.language_qids.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="font-Montserrat text-sm font-extrabold">
                {label('campaign-detail-languages', 'Languages')}
              </p>
              <div className="flex flex-row flex-wrap gap-2">
                {campaign.language_qids.map((qid, _index) => (
                  <a
                    key={qid}
                    href={`https://metabase.wikibase.cloud/wiki/Item:${qid}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-Montserrat text-sm px-2 py-1 rounded-[8px] w-fit whitespace-nowrap transition-opacity hover:opacity-80 flex items-center gap-1"
                    style={{
                      backgroundColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                      color: darkMode ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.7)',
                    }}
                  >
                    <Image
                      src={darkMode ? MetabaseLightIcon : MetabaseIcon}
                      alt="Metabase"
                      width={14}
                      height={14}
                      className="inline"
                    />
                    {getMetabaseLabel(qid)}
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Skills */}
          {campaign.skill_wikidata_qids && campaign.skill_wikidata_qids.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="font-Montserrat text-sm font-extrabold">
                {label('campaign-detail-skills', 'Skills')}
              </p>
              <div className="flex flex-row flex-wrap gap-2">
                {campaign.skill_wikidata_qids.map((skill, _index) => (
                  <a
                    key={skill}
                    href={`https://www.wikidata.org/wiki/${skill}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-Montserrat text-sm px-2 py-1 rounded-[8px] w-fit whitespace-nowrap transition-opacity hover:opacity-80 flex items-center gap-1"
                    style={{
                      backgroundColor: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                      color: darkMode ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.7)',
                    }}
                  >
                    <Image
                      src={darkMode ? BarCodeLightIcon : BarCodeIcon}
                      alt="Wikidata"
                      width={14}
                      height={14}
                      className="inline"
                    />
                    {getWikidataLabel(skill)}
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-row gap-2 mt-4">
            {/* Details: only on the list page, always first */}
            {!isDetailPage && campaign.metabase_qid && (
              <button
                onClick={handleDetailsClick}
                className={`flex justify-center items-center gap-2 px-4 py-3 rounded-[8px] font-Montserrat font-extrabold text-md transition-colors flex-1 ${
                  darkMode
                    ? 'bg-capx-primary-blue hover:bg-capx-dark-link text-white hover:text-capx-dark-bg'
                    : 'bg-capx-dark-bg hover:bg-capx-secondary-purple text-white hover:text-capx-dark-bg'
                }`}
              >
                {label('campaign-detail-view-details', 'Details')}
              </button>
            )}
            {session?.user?.token && campaign.metabase_qid && (
              <>
                {!isCampaignInProfile && (
                  <button
                    onClick={handleAddCampaign}
                    disabled={addCampaignMutation.isPending}
                    className="flex justify-center items-center gap-2 px-4 py-3 rounded-[8px] bg-capx-primary-green hover:bg-capx-secondary-purple text-capx-dark-bg hover:text-white font-Montserrat font-extrabold text-md transition-colors flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {addCampaignMutation.isPending
                      ? label('campaign-add-pending', 'Adding...')
                      : label('campaign-add-to-profile', 'Add to profile')}
                  </button>
                )}
                {isCampaignInProfile && (
                  <button
                    onClick={handleRemoveCampaign}
                    disabled={removeCampaignMutation.isPending}
                    className="flex justify-center items-center gap-2 px-4 py-3 rounded-[8px] bg-capx-primary-red hover:bg-capx-secondary-red text-white font-Montserrat font-extrabold text-md transition-colors flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {removeCampaignMutation.isPending
                      ? label('campaign-remove-pending', 'Removing...')
                      : label('campaign-remove-from-profile', 'Remove from profile')}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Skeleton for loading state
function CampaignCardSkeleton() {
  const darkMode = useDarkMode();

  return (
    <div
      data-testid="skeleton-base"
      className={`
        flex flex-col rounded-[4px] p-4
        w-full max-w-screen-xl mx-auto
        ${darkMode ? 'bg-capx-dark-bg text-white' : 'bg-[#EFEFEF] text-capx-dark-box-bg'}
      `}
    >
      <div className="flex flex-col gap-4 animate-pulse">
        <div className="h-8 bg-gray-300 dark:bg-gray-600 rounded w-3/4" />
        <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-1/4" />
        <div className="h-16 bg-gray-300 dark:bg-gray-600 rounded" />
        <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded w-1/3" />
        <div className="flex flex-wrap gap-2">
          <div className="h-8 bg-gray-300 dark:bg-gray-600 rounded px-3" />
          <div className="h-8 bg-gray-300 dark:bg-gray-600 rounded px-3" />
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="h-8 bg-gray-300 dark:bg-gray-600 rounded px-3" />
          <div className="h-8 bg-gray-300 dark:bg-gray-600 rounded px-3" />
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="h-8 bg-gray-300 dark:bg-gray-600 rounded px-3" />
          <div className="h-8 bg-gray-300 dark:bg-gray-600 rounded px-3" />
        </div>
        <div className="h-12 bg-gray-300 dark:bg-gray-600 rounded w-full mt-4" />
      </div>
    </div>
  );
}

// Not found state
function CampaignCardNotFound({ campaignQid }: { campaignQid: string }) {
  const darkMode = useDarkMode();
  const pageContent = usePageContent();

  return (
    <div
      className={`
        flex flex-col rounded-[4px] p-8
        w-full max-w-screen-xl mx-auto
        ${darkMode ? 'bg-capx-dark-bg text-white' : 'bg-[#EFEFEF] text-capx-dark-box-bg'}
        items-center text-center
      `}
    >
      <div className="flex flex-col items-center gap-4">
        <div className="text-6xl opacity-50">📋</div>
        <h2 className="font-Montserrat font-extrabold text-xl">
          {pageContent['campaign-detail-not-found-title'] || 'Campaign not found'}
        </h2>
        <p className="font-Montserrat text-sm opacity-70 max-w-md">
          {pageContent['campaign-detail-not-found-desc'] ||
            'The campaign you are looking for does not exist or has been removed.'}
        </p>
        <p className="font-Montserrat text-xs font-mono text-capx-secondary-purple">
          QID: {campaignQid}
        </p>
      </div>
    </div>
  );
}
