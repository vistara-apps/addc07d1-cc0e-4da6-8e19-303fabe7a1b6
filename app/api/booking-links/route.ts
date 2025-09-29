import { NextRequest, NextResponse } from 'next/server';

// Mock booking links data
let mockBookingLinks = [
  {
    linkId: '1',
    uniqueUrl: 'https://chronosync.ai/book/user123/meeting',
    meetingType: '15 min Intro Call',
    duration: 15,
    bufferMinutes: 5,
    availabilityRules: {
      weekdays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
      startTime: '09:00',
      endTime: '17:00'
    },
    createdAt: new Date().toISOString()
  }
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    // Filter links for the user
    const userLinks = mockBookingLinks.filter(link =>
      link.uniqueUrl.includes(userId)
    );

    return NextResponse.json({
      success: true,
      links: userLinks
    });
  } catch (error) {
    console.error('Booking links API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { meetingType, duration, bufferMinutes, availabilityRules, userId } = body;

    if (!meetingType || !duration || !userId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const newLink = {
      linkId: Date.now().toString(),
      uniqueUrl: `https://chronosync.ai/book/${userId}/${meetingType.toLowerCase().replace(/\s+/g, '-')}`,
      meetingType,
      duration,
      bufferMinutes: bufferMinutes || 0,
      availabilityRules: availabilityRules || {
        weekdays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
        startTime: '09:00',
        endTime: '17:00'
      },
      createdAt: new Date().toISOString()
    };

    mockBookingLinks.push(newLink);

    return NextResponse.json({
      success: true,
      link: newLink
    });
  } catch (error) {
    console.error('Booking links API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { linkId, meetingType, duration, bufferMinutes, availabilityRules } = body;

    if (!linkId) {
      return NextResponse.json({ error: 'Link ID required' }, { status: 400 });
    }

    const linkIndex = mockBookingLinks.findIndex(link => link.linkId === linkId);

    if (linkIndex === -1) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    mockBookingLinks[linkIndex] = {
      ...mockBookingLinks[linkIndex],
      meetingType: meetingType || mockBookingLinks[linkIndex].meetingType,
      duration: duration || mockBookingLinks[linkIndex].duration,
      bufferMinutes: bufferMinutes !== undefined ? bufferMinutes : mockBookingLinks[linkIndex].bufferMinutes,
      availabilityRules: availabilityRules || mockBookingLinks[linkIndex].availabilityRules
    };

    return NextResponse.json({
      success: true,
      link: mockBookingLinks[linkIndex]
    });
  } catch (error) {
    console.error('Booking links API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const linkId = searchParams.get('linkId');

    if (!linkId) {
      return NextResponse.json({ error: 'Link ID required' }, { status: 400 });
    }

    const linkIndex = mockBookingLinks.findIndex(link => link.linkId === linkId);

    if (linkIndex === -1) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    mockBookingLinks.splice(linkIndex, 1);

    return NextResponse.json({
      success: true,
      message: 'Link deleted successfully'
    });
  } catch (error) {
    console.error('Booking links API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

