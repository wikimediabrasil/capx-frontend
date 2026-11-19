import { useQuery } from '@tanstack/react-query';
import {
  fetchMetabaseEntityLabels,
  fetchMetabaseEntityLabelsBatch,
  fetchWikidataEntityLabelsBatch,
} from '@/services/metabaseService';

export interface MetabaseEntityLabels {
  label: string | null;
  description: string | null;
}

export interface EntityLabelsMap {
  [qid: string]: MetabaseEntityLabels;
}

export function useMetabaseEntityLabels(qid: string | undefined, language: string) {
  const enabled = Boolean(qid?.startsWith('Q'));

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['metabase-entity', qid, language],
    queryFn: async () => {
      if (!qid) return { label: null, description: null };
      return fetchMetabaseEntityLabels(qid, language);
    },
    enabled,
    staleTime: 1000 * 60 * 60, // 1 hour - labels don't change often
    gcTime: 1000 * 60 * 60 * 24, // 24 hours
  });

  return {
    label: data?.label ?? null,
    description: data?.description ?? null,
    isLoading,
    error,
    refetch,
  };
}

/**
 * Hook for fetching labels for multiple Metabase entities in batch
 */
export function useMetabaseEntityLabelsBatch(qids: string[], language: string) {
  const enabled = qids.length > 0;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['metabase-entities-batch', qids.join(','), language],
    queryFn: async () => {
      if (!enabled) return new Map<string, MetabaseEntityLabels>();
      return fetchMetabaseEntityLabelsBatch(qids, language);
    },
    enabled,
    staleTime: 1000 * 60 * 60, // 1 hour
    gcTime: 1000 * 60 * 60 * 24, // 24 hours
  });

  // Convert Map to object for easier use
  const labelsMap: EntityLabelsMap = {};
  if (data) {
    data.forEach((value, key) => {
      labelsMap[key] = value;
    });
  }

  return {
    labels: labelsMap,
    isLoading,
    error,
    refetch,
  };
}

/**
 * Hook for fetching labels for multiple Wikidata entities in batch
 */
export function useWikidataEntityLabelsBatch(qids: string[], language: string) {
  const enabled = qids.length > 0;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['wikidata-entities-batch', qids.join(','), language],
    queryFn: async () => {
      if (!enabled) return new Map<string, MetabaseEntityLabels>();
      return fetchWikidataEntityLabelsBatch(qids, language);
    },
    enabled,
    staleTime: 1000 * 60 * 60, // 1 hour
    gcTime: 1000 * 60 * 60 * 24, // 24 hours
  });

  // Convert Map to object for easier use
  const labelsMap: EntityLabelsMap = {};
  if (data) {
    data.forEach((value, key) => {
      labelsMap[key] = value;
    });
  }

  return {
    labels: labelsMap,
    isLoading,
    error,
    refetch,
  };
}
