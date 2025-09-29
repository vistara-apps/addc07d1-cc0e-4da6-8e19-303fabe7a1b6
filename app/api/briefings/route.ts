import { NextRequest, NextResponse } from 'next/server';

// Mock meeting briefings data
let mockBriefings = [
  {
    briefingId: '1',
    eventId: '1',
    content: {
      summary: 'Team standup to discuss project progress and blockers',
      attendees: [
        { name: 'John Doe', role: 'Product Manager', profile: 'Experienced in agile development' },
        { name: 'Jane Smith', role: 'Developer', profile: 'Frontend specialist' }
      ],
      keyPoints: [
        'Review sprint progress',
        'Discuss technical challenges',
        'Plan next sprint goals'
      ],
      documents: [
        { title: 'Sprint Backlog', url: 'https://docs.example.com/backlog' },
        { title: 'Technical Specs', url: 'https://docs.example.com/specs' }
      ]
    },
    generatedAt: new Date().toISOString()
  }
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const eventId = searchParams.get('eventId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    let userBriefings = mockBriefings;

    if (eventId) {
      userBriefings = mockBriefings.filter(briefing => briefing.eventId === eventId);
    }

    return NextResponse.json({
      success: true,
      briefings: userBriefings
    });
  } catch (error) {
    console.error('Briefings API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { eventId, userId } = body;

    if (!eventId || !userId) {
      return NextResponse.json({ error: 'Event ID and User ID required' }, { status: 400 });
    }

    // Check if briefing already exists
    const existingBriefing = mockBriefings.find(b => b.eventId === eventId);
    if (existingBriefing) {
      return NextResponse.json({
        success: true,
        briefing: existingBriefing
      });
    }

    // Generate mock briefing content
    const newBriefing = {
      briefingId: Date.now().toString(),
      eventId,
      content: {
        summary: 'AI-generated meeting briefing with attendee profiles and relevant context',
        attendees: [
          { name: 'Attendee 1', role: 'Team Member', profile: 'Active contributor to the project' },
          { name: 'Attendee 2', role: 'Stakeholder', profile: 'Key decision maker for this initiative' }
        ],
        keyPoints: [
          'Discuss project milestones',
          'Review current progress',
          'Identify potential risks',
          'Plan next steps'
        ],
        documents: [
          { title: 'Meeting Agenda', url: 'https://docs.example.com/agenda' },
          { title: 'Project Timeline', url: 'https://docs.example.com/timeline' }
        ]
      },
      generatedAt: new Date().toISOString()
    };

    mockBriefings.push(newBriefing);

    return NextResponse.json({
      success: true,
      briefing: newBriefing
    });
  } catch (error) {
    console.error('Briefings API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { briefingId, content } = body;

    if (!briefingId) {
      return NextResponse.json({ error: 'Briefing ID required' }, { status: 400 });
    }

    const briefingIndex = mockBriefings.findIndex(briefing => briefing.briefingId === briefingId);

    if (briefingIndex === -1) {
      return NextResponse.json({ error: 'Briefing not found' }, { status: 404 });
    }

    mockBriefings[briefingIndex] = {
      ...mockBriefings[briefingIndex],
      content: content || mockBriefings[briefingIndex].content,
      generatedAt: new Date().toISOString() // Update timestamp
    };

    return NextResponse.json({
      success: true,
      briefing: mockBriefings[briefingIndex]
    });
  } catch (error) {
    console.error('Briefings API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const briefingId = searchParams.get('briefingId');

    if (!briefingId) {
      return NextResponse.json({ error: 'Briefing ID required' }, { status: 400 });
    }

    const briefingIndex = mockBriefings.findIndex(briefing => briefing.briefingId === briefingId);

    if (briefingIndex === -1) {
      return NextResponse.json({ error: 'Briefing not found' }, { status: 404 });
    }

    mockBriefings.splice(briefingIndex, 1);

    return NextResponse.json({
      success: true,
      message: 'Briefing deleted successfully'
    });
  } catch (error) {
    console.error('Briefings API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

