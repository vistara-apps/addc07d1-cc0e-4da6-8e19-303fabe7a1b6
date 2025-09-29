import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, userId } = body;

    if (!action || !userId) {
      return NextResponse.json({ error: 'Action and User ID required' }, { status: 400 });
    }

    let response;

    switch (action) {
      case 'viewMyDay':
        // Return immediate schedule summary
        response = {
          type: 'view_my_day',
          data: {
            nextHours: [
              {
                time: '2:00 PM',
                event: 'Team Standup',
                type: 'meeting'
              },
              {
                time: '4:00 PM',
                event: 'Focus Time',
                type: 'focus'
              }
            ],
            availableSlots: [
              '3:00 PM - 15 min call',
              '5:00 PM - 30 min meeting'
            ]
          }
        };
        break;

      case 'createBookingLink':
        // Generate quick booking link
        response = {
          type: 'booking_link_created',
          data: {
            url: `https://chronosync.ai/book/${userId}/quick-call`,
            expiresIn: '24 hours',
            meetingType: '15 min Quick Call'
          }
        };
        break;

      case 'scheduleQuickChat':
        // Schedule immediate meeting
        response = {
          type: 'meeting_scheduled',
          data: {
            time: 'Next available slot',
            duration: '15 minutes',
            confirmation: 'Meeting scheduled successfully'
          }
        };
        break;

      default:
        return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      ...response
    });
  } catch (error) {
    console.error('Frame API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    const userId = searchParams.get('userId');

    if (!action || !userId) {
      return NextResponse.json({ error: 'Action and User ID required' }, { status: 400 });
    }

    // Handle GET requests for frame metadata
    const frameMetadata = {
      'fc:frame': 'vNext',
      'fc:frame:image': 'https://chronosync.ai/og-image.png',
      'fc:frame:button:1': 'View My Day',
      'fc:frame:button:2': 'Schedule Meeting',
      'fc:frame:post_url': `${new URL(request.url).origin}/api/frame`
    };

    return new NextResponse(null, {
      status: 200,
      headers: frameMetadata
    });
  } catch (error) {
    console.error('Frame API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
