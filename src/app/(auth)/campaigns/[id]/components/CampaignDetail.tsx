'use client';

import { Campaign } from '@/types/campaign';
import { useDarkMode, usePageContent } from '@/stores';
import { formatDateForLanguage } from '@/lib/utils/dateLocale';
import { useLanguage } from '@/stores';

interface CampaignDetailProps {
  campaign: Campaign;
}

export default function CampaignDetail({ campaign }: CampaignDetailProps) {
  const darkMode = useDarkMode();
  const pageContent = usePageContent();
  const language = useLanguage();

  const startDate = campaign.min_start_date
    ? formatDateForLanguage(new Date(campaign.min_start_date), language)
    : null;
  const endDate = campaign.max_end_date
    ? formatDateForLanguage(new Date(campaign.max_end_date), language)
    : null;

  const label = (key: string, fallback: string) => pageContent[key] || fallback;

  return (
    <div
      className={`w-full max-w-screen-xl mx-auto px-4 py-8 md:pb-6 md:pt-10 md:px-8 lg:px-12
        ${darkMode ? 'bg-capx-dark-box-bg' : 'bg-capx-light-bg'}
      `}
    >
      <div className="flex flex-col gap-6 max-w-[600px] mx-auto">
        <h1 className="text-3xl font-bold">{campaign.metabase_qid}</h1>

        <dl className="flex flex-col gap-4 text-lg">
          <DefinitionTerm
            label={label('campaign-detail-metabase-qid', 'Metabase QID')}
            value={campaign.metabase_qid}
            valueClass="font-mono text-capx-secondary-purple"
          />
          {startDate && (
            <DefinitionTerm
              label={label('campaign-detail-start-date', 'Start Date')}
              value={startDate}
            />
          )}
          {endDate && (
            <DefinitionTerm label={label('campaign-detail-end-date', 'End Date')} value={endDate} />
          )}
          {!startDate && !endDate && (
            <div className="text-gray-500 dark:text-gray-400">
              {label('campaign-detail-no-dates', 'No dates available')}
            </div>
          )}
        </dl>
      </div>
    </div>
  );
}

function DefinitionTerm({
  label,
  value,
  valueClass = '',
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <dt className="font-semibold min-w-[160px]">{label}</dt>
      <dd className={valueClass}>{value}</dd>
    </div>
  );
}
