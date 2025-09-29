import { Client } from '@microsoft/microsoft-graph-client';
import { MicrosoftCalendarEvent, CalendarSyncOptions, CalendarEventCreate, CalendarEventUpdate, CalendarApiResponse } from './types';
import { CalendarEvent, Attendee, EventStatus, AttendeeStatus } from '../types';

export class MicrosoftCalendarService {
  private client: Client;

  constructor(accessToken: string) {
    this.client = Client.init({
      authProvider: (done) => {
        done(null, accessToken);
      },
    });
  }

  // Authentication methods
  static generateAuthUrl(clientId: string, redirectUri: string, scopes: string[]): string {
    const params = new URLSearchParams({
      client_id: clientId,
      response_type: 'code',
      redirect_uri: redirectUri,
      scope: scopes.join(' '),
      response_mode: 'query',
    });

    return `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?${params}`;
  }

  // Calendar operations
  async syncCalendarEvents(
    calendarId?: string,
    options: CalendarSyncOptions
  ): Promise<CalendarApiResponse<CalendarEvent[]>> {
    try {
      const endpoint = calendarId
        ? `/me/calendars/${calendarId}/events`
        : '/me/events';

      const response = await this.client
        .api(endpoint)
        .filter(`start/dateTime ge '${options.startDate.toISOString()}' and end/dateTime le '${options.endDate.toISOString()}'`)
        .orderby('start/dateTime')
        .top(options.maxResults || 1000)
        .get();

      const events: CalendarEvent[] = response.value
        .filter((event: MicrosoftCalendarEvent) =>
          options.includeCancelled || event.showAs !== 'cancelled'
        )
        .map(this.transformMicrosoftEvent);

      return {
        success: true,
        data: events,
        provider: 'microsoft',
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to sync Microsoft Calendar events: ${error.message}`,
        provider: 'microsoft',
      };
    }
  }

  async createCalendarEvent(
    eventData: CalendarEventCreate
  ): Promise<CalendarApiResponse<CalendarEvent>> {
    try {
      const microsoftEvent = this.transformToMicrosoftEvent(eventData);

      const response = await this.client
        .api('/me/events')
        .post(microsoftEvent);

      const event = this.transformMicrosoftEvent(response);

      return {
        success: true,
        data: event,
        provider: 'microsoft',
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to create Microsoft Calendar event: ${error.message}`,
        provider: 'microsoft',
      };
    }
  }

  async updateCalendarEvent(
    eventUpdate: CalendarEventUpdate
  ): Promise<CalendarApiResponse<CalendarEvent>> {
    try {
      const { id, ...updateData } = eventUpdate;
      const microsoftEvent = this.transformToMicrosoftEvent(updateData as CalendarEventCreate);

      const response = await this.client
        .api(`/me/events/${id}`)
        .update(microsoftEvent);

      const event = this.transformMicrosoftEvent(response);

      return {
        success: true,
        data: event,
        provider: 'microsoft',
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to update Microsoft Calendar event: ${error.message}`,
        provider: 'microsoft',
      };
    }
  }

  async deleteCalendarEvent(eventId: string): Promise<CalendarApiResponse<void>> {
    try {
      await this.client
        .api(`/me/events/${eventId}`)
        .delete();

      return {
        success: true,
        provider: 'microsoft',
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to delete Microsoft Calendar event: ${error.message}`,
        provider: 'microsoft',
      };
    }
  }

  // Helper methods
  private transformMicrosoftEvent(microsoftEvent: MicrosoftCalendarEvent): CalendarEvent {
    const attendees: Attendee[] = microsoftEvent.attendees?.map(attendee => ({
      email: attendee.emailAddress.address,
      name: attendee.emailAddress.name,
      status: this.transformAttendeeStatus(attendee.status.response),
    })) || [];

    return {
      eventId: microsoftEvent.id,
      userId: '', // Will be set by caller
      title: microsoftEvent.subject,
      description: microsoftEvent.body?.content,
      startTime: new Date(microsoftEvent.start.dateTime),
      endTime: new Date(microsoftEvent.end.dateTime),
      attendees,
      location: microsoftEvent.location?.displayName,
      type: 'meeting', // Default, can be overridden
      status: this.transformEventStatus(microsoftEvent.showAs),
      externalId: microsoftEvent.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  private transformToMicrosoftEvent(eventData: CalendarEventCreate): Partial<MicrosoftCalendarEvent> {
    return {
      subject: eventData.summary,
      body: eventData.description ? {
        contentType: 'text',
        content: eventData.description,
      } : undefined,
      start: {
        dateTime: eventData.start.dateTime,
        timeZone: eventData.start.timeZone,
      },
      end: {
        dateTime: eventData.end.dateTime,
        timeZone: eventData.end.timeZone,
      },
      attendees: eventData.attendees?.map(attendee => ({
        emailAddress: {
          address: attendee.email,
          name: attendee.displayName,
        },
      })),
      location: eventData.location ? {
        displayName: eventData.location,
      } : undefined,
    };
  }

  private transformEventStatus(showAs: string): EventStatus {
    switch (showAs) {
      case 'busy':
        return 'confirmed';
      case 'tentative':
        return 'tentative';
      case 'free':
        return 'cancelled'; // Microsoft uses 'free' for cancelled/declined
      case 'oof':
      case 'workingElsewhere':
      case 'unknown':
      default:
        return 'confirmed';
    }
  }

  private transformAttendeeStatus(response: string): AttendeeStatus {
    switch (response) {
      case 'accepted':
        return 'accepted';
      case 'declined':
        return 'declined';
      case 'tentativelyAccepted':
        return 'tentative';
      case 'notResponded':
      default:
        return 'pending';
    }
  }
}

// Factory function to create Microsoft Calendar service
export function createMicrosoftCalendarService(accessToken: string): MicrosoftCalendarService {
  return new MicrosoftCalendarService(accessToken);
}

// Default Microsoft Graph scopes
export const MICROSOFT_CALENDAR_SCOPES = [
  'Calendars.Read',
  'Calendars.ReadWrite',
  'offline_access',
];

