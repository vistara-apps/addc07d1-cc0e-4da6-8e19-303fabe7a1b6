import { NextRequest, NextResponse } from 'next/server';

// Mock calendar data - in production, this would integrate with Google Calendar/Microsoft Graph API
let mockCalendarEvents = [
  {
    eventId: '1',
    title: 'Team Standup',
    startTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 hours from now
    endTime: new Date(Date.now() + 2.5 * 60 * 60 * 1000).toISOString(),
    attendees: ['user1@example.com', 'user2@example.com'],
    type: 'meeting'
  },
  {
    eventId: '2',
    title: 'Focus Time',
    startTime: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(), // 4 hours from now
    endTime: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
    attendees: [],
    type: 'focus'
  }
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    // Filter events for the user
    const userEvents = mockCalendarEvents.filter(event =>
      event.attendees.includes(`${userId}@example.com`) || event.type === 'focus'
    );

    return NextResponse.json({
      success: true,
      events: userEvents
    });
  } catch (error) {
    console.error('Calendar API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, startTime, endTime, attendees, type, userId } = body;

    if (!title || !startTime || !endTime || !userId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const newEvent = {
      eventId: Date.now().toString(),
      title,
      startTime,
      endTime,
      attendees: attendees || [],
      type: type || 'meeting'
    };

    mockCalendarEvents.push(newEvent);

    return NextResponse.json({
      success: true,
      event: newEvent
    });
  } catch (error) {
    console.error('Calendar API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { eventId, title, startTime, endTime, attendees, type } = body;

    if (!eventId) {
      return NextResponse.json({ error: 'Event ID required' }, { status: 400 });
    }

    const eventIndex = mockCalendarEvents.findIndex(event => event.eventId === eventId);

    if (eventIndex === -1) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    mockCalendarEvents[eventIndex] = {
      ...mockCalendarEvents[eventIndex],
      title: title || mockCalendarEvents[eventIndex].title,
      startTime: startTime || mockCalendarEvents[eventIndex].startTime,
      endTime: endTime || mockCalendarEvents[eventIndex].endTime,
      attendees: attendees || mockCalendarEvents[eventIndex].attendees,
      type: type || mockCalendarEvents[eventIndex].type
    };

    return NextResponse.json({
      success: true,
      event: mockCalendarEvents[eventIndex]
    });
  } catch (error) {
    console.error('Calendar API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId');

    if (!eventId) {
      return NextResponse.json({ error: 'Event ID required' }, { status: 400 });
    }

    const eventIndex = mockCalendarEvents.findIndex(event => event.eventId === eventId);

    if (eventIndex === -1) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    mockCalendarEvents.splice(eventIndex, 1);

    return NextResponse.json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error) {
    console.error('Calendar API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

