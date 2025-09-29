import { google } from 'googleapis';
import { CalendarProviderConfig, CalendarToken, GoogleCalendarEvent, CalendarSyncOptions, CalendarEventCreate, CalendarEventUpdate, CalendarApiResponse } from './types';
import { CalendarEvent, Attendee, EventStatus, AttendeeStatus } from '../types';

export class GoogleCalendarService {
  private oauth2Client: any;
  private calendar: any;

  constructor(config: CalendarProviderConfig) {
    this.oauth2Client = new google.auth.OAuth2(
      config.clientId,
      config.clientSecret,
      config.redirectUri
    );

    this.calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });
  }

  // Authentication methods
  generateAuthUrl(scopes: string[]): string {
    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      prompt: 'consent',
    });
  }

  async getTokens(code: string): Promise<CalendarToken> {
    const { tokens } = await this.oauth2Client.getToken(code);
    return tokens as CalendarToken;
  }

  async refreshAccessToken(refreshToken: string): Promise<CalendarToken> {
    this.oauth2Client.setCredentials({ refresh_token: refreshToken });
    const { credentials } = await this.oauth2Client.refreshAccessToken();
    return credentials as CalendarToken;
  }

  setCredentials(accessToken: string, refreshToken?: string): void {
    this.oauth2Client.setCredentials({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
  }

  // Calendar operations
  async syncCalendarEvents(
    calendarId: string = 'primary',
    options: CalendarSyncOptions
  ): Promise<CalendarApiResponse<CalendarEvent[]>> {
    try {
      const response = await this.calendar.events.list({
        calendarId,
        timeMin: options.startDate.toISOString(),
        timeMax: options.endDate.toISOString(),
        singleEvents: true,
        orderBy: 'startTime',
        maxResults: options.maxResults || 2500,
      });

      const events: CalendarEvent[] = response.data.items
        .filter((event: GoogleCalendarEvent) =>
          options.includeCancelled || event.status !== 'cancelled'
        )
        .map(this.transformGoogleEvent);

      return {
        success: true,
        data: events,
        provider: 'google',
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to sync Google Calendar events: ${error.message}`,
        provider: 'google',
      };
    }
  }

  async createCalendarEvent(
    calendarId: string = 'primary',
    eventData: CalendarEventCreate
  ): Promise<CalendarApiResponse<CalendarEvent>> {
    try {
      const response = await this.calendar.events.insert({
        calendarId,
        resource: eventData,
      });

      const event = this.transformGoogleEvent(response.data);

      return {
        success: true,
        data: event,
        provider: 'google',
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to create Google Calendar event: ${error.message}`,
        provider: 'google',
      };
    }
  }

  async updateCalendarEvent(
    calendarId: string = 'primary',
    eventUpdate: CalendarEventUpdate
  ): Promise<CalendarApiResponse<CalendarEvent>> {
    try {
      const { id, ...updateData } = eventUpdate;

      const response = await this.calendar.events.update({
        calendarId,
        eventId: id,
        resource: updateData,
      });

      const event = this.transformGoogleEvent(response.data);

      return {
        success: true,
        data: event,
        provider: 'google',
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to update Google Calendar event: ${error.message}`,
        provider: 'google',
      };
    }
  }

  async deleteCalendarEvent(
    calendarId: string = 'primary',
    eventId: string
  ): Promise<CalendarApiResponse<void>> {
    try {
      await this.calendar.events.delete({
        calendarId,
        eventId,
      });

      return {
        success: true,
        provider: 'google',
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to delete Google Calendar event: ${error.message}`,
        provider: 'google',
      };
    }
  }

  // Helper methods
  private transformGoogleEvent(googleEvent: GoogleCalendarEvent): CalendarEvent {
    const attendees: Attendee[] = googleEvent.attendees?.map(attendee => ({
      email: attendee.email,
      name: attendee.displayName,
      status: this.transformAttendeeStatus(attendee.responseStatus),
    })) || [];

    return {
      eventId: googleEvent.id,
      userId: '', // Will be set by caller
      title: googleEvent.summary,
      description: googleEvent.description,
      startTime: new Date(googleEvent.start.dateTime),
      endTime: new Date(googleEvent.end.dateTime),
      attendees,
      location: googleEvent.location,
      type: 'meeting', // Default, can be overridden
      status: this.transformEventStatus(googleEvent.status),
      externalId: googleEvent.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  private transformEventStatus(status: string): EventStatus {
    switch (status) {
      case 'confirmed':
        return 'confirmed';
      case 'tentative':
        return 'tentative';
      case 'cancelled':
        return 'cancelled';
      default:
        return 'confirmed';
    }
  }

  private transformAttendeeStatus(responseStatus: string): AttendeeStatus {
    switch (responseStatus) {
      case 'accepted':
        return 'accepted';
      case 'declined':
        return 'declined';
      case 'tentativelyAccepted':
      case 'tentative':
        return 'tentative';
      case 'needsAction':
      case 'notResponded':
      default:
        return 'pending';
    }
  }
}

// Factory function to create Google Calendar service
export function createGoogleCalendarService(config: CalendarProviderConfig): GoogleCalendarService {
  return new GoogleCalendarService(config);
}

// Default Google Calendar scopes
export const GOOGLE_CALENDAR_SCOPES = [
  'https://www.googleapis.com/auth/calendar.readonly',
  'https://www.googleapis.com/auth/calendar.events',
];

