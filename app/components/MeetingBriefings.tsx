'use client';

import { useState } from 'react';
import { FileText, Clock, Users, Calendar, ChevronDown, ChevronUp } from 'lucide-react';

interface MeetingBriefing {
  id: string;
  eventId: string;
  title: string;
  startTime: Date;
  attendees: string[];
  briefingContent: string;
  generatedAt: Date;
  isRead: boolean;
}

const mockBriefings: MeetingBriefing[] = [
  {
    id: '1',
    eventId: 'event-1',
    title: 'Team Standup',
    startTime: new Date(2024, 8, 30, 9, 0),
    attendees: ['Alice Johnson', 'Bob Smith', 'Charlie Brown'],
    briefingContent: `## Meeting Context
- **Previous Discussion**: Last week's standup focused on the new authentication system implementation
- **Key Updates**: Alice completed the OAuth integration, Bob is working on the database schema
- **Action Items**: Review PR #123 for the auth middleware

## Attendee Background
- **Alice Johnson**: Senior Frontend Developer, specializes in React and authentication flows
- **Bob Smith**: Backend Engineer, working on the user management system
- **Charlie Brown**: Product Manager, overseeing the authentication feature rollout

## Suggested Talking Points
1. Review progress on OAuth implementation
2. Discuss any blockers in the database schema work
3. Plan next steps for the authentication system`,
    generatedAt: new Date(2024, 8, 29, 18, 0),
    isRead: false
  },
  {
    id: '2',
    eventId: 'event-2',
    title: 'Client Presentation',
    startTime: new Date(2024, 8, 30, 14, 0),
    attendees: ['Sarah Wilson (Client)', 'Mike Davis', 'You'],
    briefingContent: `## Meeting Context
- **Client Background**: Sarah Wilson is CTO at TechCorp, interested in our AI scheduling solution
- **Previous Interactions**: Initial discovery call last month, they expressed interest in enterprise features
- **Meeting Goal**: Present our Pro plan features and discuss potential partnership

## Attendee Background
- **Sarah Wilson**: CTO at TechCorp, 15+ years in enterprise software, focuses on productivity tools
- **Mike Davis**: Sales Lead, has worked with TechCorp on previous deals

## Key Points to Cover
1. Demo of intelligent conflict resolution
2. Showcase automated meeting briefings feature
3. Discuss enterprise pricing and deployment options
4. Address their specific requirements for team scheduling

## Preparation Notes
- Review TechCorp's requirements document
- Prepare demo environment with sample data
- Have pricing calculator ready for discussion`,
    generatedAt: new Date(2024, 8, 29, 16, 30),
    isRead: true
  }
];

export function MeetingBriefings() {
  const [expandedBriefing, setExpandedBriefing] = useState<string | null>(null);
  const [briefings, setBriefings] = useState<MeetingBriefing[]>(mockBriefings);

  const toggleBriefing = (id: string) => {
    setExpandedBriefing(expandedBriefing === id ? null : id);
  };

  const markAsRead = (id: string) => {
    setBriefings(briefings.map(briefing =>
      briefing.id === id ? { ...briefing, isRead: true } : briefing
    ));
  };

  const formatBriefingContent = (content: string) => {
    return content.split('\n').map((line, index) => {
      if (line.startsWith('## ')) {
        return (
          <h3 key={index} className="text-lg font-semibold text-text-primary mt-4 mb-2">
            {line.replace('## ', '')}
          </h3>
        );
      } else if (line.startsWith('### ')) {
        return (
          <h4 key={index} className="text-md font-medium text-text-primary mt-3 mb-1">
            {line.replace('### ', '')}
          </h4>
        );
      } else if (line.match(/^\d+\./)) {
        return (
          <li key={index} className="text-text-primary ml-4 mb-1">
            {line}
          </li>
        );
      } else if (line.startsWith('- ')) {
        return (
          <li key={index} className="text-text-primary ml-4 mb-1">
            {line.replace('- ', '')}
          </li>
        );
      } else if (line.trim() === '') {
        return <br key={index} />;
      } else {
        return (
          <p key={index} className="text-text-primary mb-2">
            {line}
          </p>
        );
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-text-primary">Meeting Briefings</h2>
        <p className="text-text-secondary">AI-generated context and preparation materials for your meetings</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface rounded-lg p-4 border border-primary/20">
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-text-primary">Total Briefings</span>
          </div>
          <p className="text-2xl font-bold text-text-primary mt-2">{briefings.length}</p>
        </div>

        <div className="bg-surface rounded-lg p-4 border border-primary/20">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-accent" />
            <span className="text-sm font-medium text-text-primary">Unread</span>
          </div>
          <p className="text-2xl font-bold text-text-primary mt-2">
            {briefings.filter(b => !b.isRead).length}
          </p>
        </div>

        <div className="bg-surface rounded-lg p-4 border border-primary/20">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-text-primary">Next Meeting</span>
          </div>
          <p className="text-sm text-text-primary mt-2">
            {briefings[0]?.startTime.toLocaleDateString()} at{' '}
            {briefings[0]?.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
      </div>

      {/* Briefings List */}
      <div className="space-y-4">
        {briefings.map((briefing) => (
          <div key={briefing.id} className="bg-surface rounded-lg border border-primary/20 overflow-hidden">
            {/* Header */}
            <div
              className={`p-4 cursor-pointer hover:bg-primary/5 transition-colors ${
                !briefing.isRead ? 'bg-accent/5 border-l-4 border-l-accent' : ''
              }`}
              onClick={() => toggleBriefing(briefing.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {!briefing.isRead && (
                    <div className="w-2 h-2 bg-accent rounded-full flex-shrink-0" />
                  )}
                  <div>
                    <h3 className="font-medium text-text-primary">{briefing.title}</h3>
                    <div className="flex items-center space-x-4 mt-1">
                      <div className="flex items-center space-x-1 text-sm text-text-secondary">
                        <Clock className="w-4 h-4" />
                        <span>{briefing.startTime.toLocaleDateString()} at {briefing.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div className="flex items-center space-x-1 text-sm text-text-secondary">
                        <Users className="w-4 h-4" />
                        <span>{briefing.attendees.length} attendees</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {!briefing.isRead && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        markAsRead(briefing.id);
                      }}
                      className="px-3 py-1 text-xs bg-accent text-bg rounded-full hover:bg-accent/90 transition-colors"
                    >
                      Mark Read
                    </button>
                  )}
                  {expandedBriefing === briefing.id ? (
                    <ChevronUp className="w-5 h-5 text-text-secondary" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-text-secondary" />
                  )}
                </div>
              </div>
            </div>

            {/* Expanded Content */}
            {expandedBriefing === briefing.id && (
              <div className="px-4 pb-4 border-t border-primary/20">
                <div className="pt-4">
                  <div className="mb-4">
                    <h4 className="font-medium text-text-primary mb-2">Attendees</h4>
                    <div className="flex flex-wrap gap-2">
                      {briefing.attendees.map((attendee, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                        >
                          {attendee}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="prose prose-invert max-w-none">
                    {formatBriefingContent(briefing.briefingContent)}
                  </div>

                  <div className="mt-4 pt-4 border-t border-primary/20">
                    <p className="text-xs text-text-secondary">
                      Generated on {briefing.generatedAt.toLocaleDateString()} at{' '}
                      {briefing.generatedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}

        {briefings.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-text-secondary mx-auto mb-4" />
            <h3 className="text-lg font-medium text-text-primary mb-2">No briefings yet</h3>
            <p className="text-text-secondary">
              Meeting briefings will appear here as your meetings approach
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
