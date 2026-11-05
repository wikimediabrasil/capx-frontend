export const dynamic = 'force-dynamic';

import axios from 'axios';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const params: Record<string, string> = {};

  searchParams.forEach((value, key) => {
    params[key] = value;
  });

  const limit = searchParams.get('limit');
  const offset = searchParams.get('offset');
  const metabase_qid = searchParams.get('metabase_qid');
  const min_start_date = searchParams.get('min_start_date');
  const max_end_date = searchParams.get('max_end_date');
  const skills = searchParams.get('skills');
  const ordering = searchParams.get('ordering');

  if (limit) params.limit = limit;
  if (offset) params.offset = offset;
  if (metabase_qid) params.metabase_qid = metabase_qid;
  if (min_start_date) params.min_start_date = min_start_date;
  if (max_end_date) params.max_end_date = max_end_date;
  if (skills) params.skills = skills;
  if (ordering) params.ordering = ordering;

  try {
    const response = await axios.get(`${process.env.BASE_URL}/campaigns/`, {
      params,
    });

    return NextResponse.json({
      results: response.data.results || [],
      count: response.data.count || response.data.results?.length || 0,
    });
  } catch (error: any) {
    console.error('Error fetching campaigns:', error.message, error.response?.data);
    return NextResponse.json(
      {
        error: 'Failed to fetch campaigns',
        details: error.response?.data || error.message,
      },
      { status: error.response?.status || 500 }
    );
  }
}
