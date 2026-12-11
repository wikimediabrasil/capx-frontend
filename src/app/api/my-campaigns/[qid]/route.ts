export const dynamic = 'force-dynamic';

import axios from 'axios';
import { NextRequest, NextResponse } from 'next/server';

/**
 * DELETE /api/my-campaigns/[qid]/
 * Remove a campaign from the user's profile
 * Path param: qid (metabase_qid)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ qid: string }> }
) {
  const { qid } = await params;
  const authHeader = request.headers.get('authorization');

  if (!authHeader) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  if (!qid) {
    return NextResponse.json({ error: 'Campaign QID is required' }, { status: 400 });
  }

  try {
    await axios.delete(`${process.env.BASE_URL}/campaigns/my/${qid}/`, {
      headers: {
        Authorization: authHeader,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error removing campaign from profile:', error.message, error.response?.data);
    return NextResponse.json(
      {
        error: 'Failed to remove campaign from profile',
        details: error.response?.data || error.message,
      },
      { status: error.response?.status || 500 }
    );
  }
}
