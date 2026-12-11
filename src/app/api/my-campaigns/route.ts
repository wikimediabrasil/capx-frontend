export const dynamic = 'force-dynamic';

import axios from 'axios';
import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/my-campaigns/
 * Returns the authenticated user's campaigns
 * Query params: role_wikidata_qid (optional filter)
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const role_wikidata_qid = searchParams.get('role_wikidata_qid');

  const authHeader = request.headers.get('authorization');
  if (!authHeader) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const params: Record<string, string> = {};
  if (role_wikidata_qid) params.role_wikidata_qid = role_wikidata_qid;

  try {
    const response = await axios.get(`${process.env.BASE_URL}/campaigns/my/`, {
      params,
      headers: {
        Authorization: authHeader,
      },
    });

    return NextResponse.json({
      results: response.data.results || [],
      count: response.data.count || response.data.results?.length || 0,
    });
  } catch (error: any) {
    console.error('Error fetching user campaigns:', error.message, error.response?.data);
    return NextResponse.json(
      {
        error: 'Failed to fetch user campaigns',
        details: error.response?.data || error.message,
      },
      { status: error.response?.status || 500 }
    );
  }
}

/**
 * POST /api/my-campaigns/
 * Add a campaign to the user's profile
 * Body: { campaign: string (metabase_qid), role_wikidata_qid?: string }
 */
export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { campaign, role_wikidata_qid } = body;

    if (!campaign) {
      return NextResponse.json({ error: 'Campaign QID is required' }, { status: 400 });
    }

    const response = await axios.post(
      `${process.env.BASE_URL}/campaigns/my/`,
      { campaign, role_wikidata_qid },
      {
        headers: {
          Authorization: authHeader,
          'Content-Type': 'application/json',
        },
      }
    );

    return NextResponse.json(response.data);
  } catch (error: any) {
    console.error('Error adding campaign to profile:', error.message, error.response?.data);
    return NextResponse.json(
      {
        error: 'Failed to add campaign to profile',
        details: error.response?.data || error.message,
      },
      { status: error.response?.status || 500 }
    );
  }
}
