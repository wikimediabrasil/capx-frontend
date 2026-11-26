export interface Campaign {
  id: number;
  metabase_qid: string;
  date_string?: string | null;
  min_start_date: string | null;
  max_end_date: string | null;
  org_qids: string[];
  location_qids: string[];
  language_qids: string[];
  skill_wikidata_qids: string[];
  created_at: string;
  updated_at: string;
  image?: string | null;
}

export interface UserCampaign extends Campaign {
  role_wikidata_qid: string;
}

export interface CampaignListResponse {
  count: number;
  results: Campaign[];
}
