import { MeetingBriefing, CalendarEvent, AttendeeProfile, DocumentReference, BriefingContent } from '../types';
import { DatabaseService } from '../database';
import { generateMeetingBriefing } from '../utils';

export class MeetingBriefingsService {
  // Generate a meeting briefing for an event
  static async generateBriefing(
    userId: string,
    eventId: string
  ): Promise<MeetingBriefing> {
    const user = await DatabaseService.getUserById(userId);
    if (!user) throw new Error('User not found');

    // Check subscription limits
    if (!this.canGenerateBriefings(user.subscriptionTier)) {
      throw new Error('Meeting briefings are not available for your subscription tier');
    }

    const event = await DatabaseService.getUserCalendarEvents(userId)
      .then(events => events.find(e => e.eventId === eventId));

    if (!event) {
      throw new Error('Event not found');
    }

    // Check if briefing already exists
    let existingBriefing = await DatabaseService.getEventBriefing(eventId);
    if (existingBriefing) {
      return existingBriefing;
    }

    // Generate briefing content
    const content = await this.generateBriefingContent(event, userId);

    const briefing: Omit<MeetingBriefing, 'briefingId'> = {
      userId,
      eventId,
      content,
      generatedAt: new Date(),
      status: 'completed',
    };

    return await DatabaseService.createMeetingBriefing(briefing);
  }

  // Generate briefing content
  private static async generateBriefingContent(
    event: CalendarEvent,
    userId: string
  ): Promise<BriefingContent> {
    const summary = this.generateSummary(event);
    const keyPoints = this.generateKeyPoints(event);
    const attendeeProfiles = await this.generateAttendeeProfiles(event.attendees, userId);
    const sharedDocuments = await this.findSharedDocuments(event, userId);
    const preparationItems = this.generatePreparationItems(event);
    const followUpActions = this.generateFollowUpActions(event);

    return {
      summary,
      keyPoints,
      attendeeProfiles,
      sharedDocuments,
      preparationItems,
      followUpActions,
    };
  }

  // Generate meeting summary
  private static generateSummary(event: CalendarEvent): string {
    const duration = Math.round((event.endTime.getTime() - event.startTime.getTime()) / (1000 * 60));
    const attendeeCount = event.attendees.length;

    return `Meeting: ${event.title} (${duration} minutes) with ${attendeeCount} attendee${attendeeCount !== 1 ? 's' : ''}`;
  }

  // Generate key points
  private static generateKeyPoints(event: CalendarEvent): string[] {
    const points: string[] = [];

    // Duration
    const duration = Math.round((event.endTime.getTime() - event.startTime.getTime()) / (1000 * 60));
    points.push(`Duration: ${duration} minutes`);

    // Attendees
    if (event.attendees.length > 0) {
      points.push(`Attendees: ${event.attendees.map(a => a.name || a.email).join(', ')}`);
    }

    // Location
    if (event.location) {
      points.push(`Location: ${event.location}`);
    }

    // Time
    const timeString = event.startTime.toLocaleString();
    points.push(`Time: ${timeString}`);

    // Meeting type inference
    const inferredType = this.inferMeetingType(event);
    if (inferredType) {
      points.push(`Type: ${inferredType}`);
    }

    return points;
  }

  // Generate attendee profiles
  private static async generateAttendeeProfiles(
    attendees: any[],
    userId: string
  ): Promise<AttendeeProfile[]> {
    // In a real implementation, this would query external APIs or databases
    // for attendee information (LinkedIn, company databases, etc.)
    // For now, we'll create basic profiles from available data

    return attendees.map(attendee => ({
      email: attendee.email,
      name: attendee.name,
      role: this.inferRole(attendee),
      company: this.inferCompany(attendee),
      linkedinUrl: undefined, // Would need external API integration
      previousInteractions: [], // Would need interaction history
    }));
  }

  // Find shared documents related to the meeting
  private static async findSharedDocuments(
    event: CalendarEvent,
    userId: string
  ): Promise<DocumentReference[]> {
    // In a real implementation, this would search for documents
    // shared in emails, Slack, Google Drive, etc. related to the meeting
    // For now, return empty array

    const documents: DocumentReference[] = [];

    // Check event description for document links
    if (event.description) {
      const urlRegex = /(https?:\/\/[^\s]+)/g;
      const urls = event.description.match(urlRegex);

      if (urls) {
        urls.forEach((url, index) => {
          documents.push({
            title: `Shared Document ${index + 1}`,
            url,
            type: this.inferDocumentType(url),
            lastModified: event.updatedAt,
          });
        });
      }
    }

    return documents;
  }

  // Generate preparation items
  private static generatePreparationItems(event: CalendarEvent): string[] {
    const items: string[] = [
      'Review meeting agenda and objectives',
      'Prepare any required materials or presentations',
      'Check for any prerequisites or background information',
    ];

    // Add specific preparation items based on meeting type
    const meetingType = this.inferMeetingType(event);

    switch (meetingType) {
      case 'interview':
        items.push('Review candidate resume and background');
        items.push('Prepare interview questions');
        break;
      case 'client':
        items.push('Review client history and previous interactions');
        items.push('Prepare client-specific materials');
        break;
      case 'review':
        items.push('Gather relevant metrics and data');
        items.push('Prepare summary of recent progress');
        break;
      case 'planning':
        items.push('Review current objectives and goals');
        items.push('Prepare agenda items for discussion');
        break;
    }

    return items;
  }

  // Generate follow-up actions
  private static generateFollowUpActions(event: CalendarEvent): string[] {
    const actions: string[] = [
      'Send meeting notes and action items',
      'Schedule follow-up meeting if needed',
      'Update relevant documentation or trackers',
    ];

    // Add specific follow-up actions based on meeting type
    const meetingType = this.inferMeetingType(event);

    switch (meetingType) {
      case 'interview':
        actions.push('Send feedback to recruitment team');
        actions.push('Follow up with candidate decision');
        break;
      case 'client':
        actions.push('Send client summary and next steps');
        actions.push('Update client relationship management system');
        break;
      case 'review':
        actions.push('Document decisions and action items');
        actions.push('Update project tracking systems');
        break;
    }

    return actions;
  }

  // Infer meeting type from title and description
  private static inferMeetingType(event: CalendarEvent): string {
    const text = `${event.title} ${event.description || ''}`.toLowerCase();

    if (text.includes('interview') || text.includes('candidate')) return 'interview';
    if (text.includes('client') || text.includes('customer') || text.includes('prospect')) return 'client';
    if (text.includes('review') || text.includes('retro') || text.includes('standup')) return 'review';
    if (text.includes('planning') || text.includes('strategy') || text.includes('roadmap')) return 'planning';
    if (text.includes('training') || text.includes('workshop') || text.includes('demo')) return 'training';

    return 'general';
  }

  // Infer role from attendee information
  private static inferRole(attendee: any): string | undefined {
    // In a real implementation, this would use external data sources
    // For now, return undefined
    return undefined;
  }

  // Infer company from attendee information
  private static inferCompany(attendee: any): string | undefined {
    // In a real implementation, this would use external data sources
    // For now, try to extract from email domain
    const email = attendee.email;
    if (email && email.includes('@')) {
      const domain = email.split('@')[1];
      if (domain && !['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'].includes(domain)) {
        return domain.split('.')[0].charAt(0).toUpperCase() + domain.split('.')[0].slice(1);
      }
    }
    return undefined;
  }

  // Infer document type from URL
  private static inferDocumentType(url: string): 'google_doc' | 'notion' | 'slack' | 'other' {
    if (url.includes('docs.google.com')) return 'google_doc';
    if (url.includes('notion.so')) return 'notion';
    if (url.includes('slack.com')) return 'slack';
    return 'other';
  }

  // Check if user can generate briefings based on subscription
  private static canGenerateBriefings(tier: string): boolean {
    return tier === 'premium';
  }

  // Get briefing for an event
  static async getBriefing(eventId: string, userId: string): Promise<MeetingBriefing | null> {
    const briefing = await DatabaseService.getEventBriefing(eventId);

    if (!briefing || briefing.userId !== userId) {
      return null;
    }

    return briefing;
  }

  // Get all briefings for a user
  static async getUserBriefings(userId: string, limit: number = 50): Promise<MeetingBriefing[]> {
    // This would need to be implemented in DatabaseService
    // For now, return empty array
    return [];
  }

  // Update briefing status
  static async updateBriefingStatus(
    briefingId: string,
    userId: string,
    status: 'pending' | 'generating' | 'completed' | 'failed'
  ): Promise<void> {
    const briefing = await DatabaseService.getMeetingBriefing(briefingId);

    if (!briefing || briefing.userId !== userId) {
      throw new Error('Briefing not found');
    }

    // Update status (would need to be implemented in DatabaseService)
    // await DatabaseService.updateMeetingBriefing(briefingId, { status });
  }

  // Generate briefing preview (for upcoming meetings)
  static async generateBriefingPreview(
    userId: string,
    event: CalendarEvent
  ): Promise<BriefingContent> {
    return await this.generateBriefingContent(event, userId);
  }

  // Get briefing statistics for user
  static async getBriefingStats(userId: string): Promise<{
    totalBriefings: number;
    thisMonth: number;
    averageGenerationTime: number;
  }> {
    // This would need to be implemented with actual data
    // For now, return mock data
    return {
      totalBriefings: 0,
      thisMonth: 0,
      averageGenerationTime: 0,
    };
  }
}

