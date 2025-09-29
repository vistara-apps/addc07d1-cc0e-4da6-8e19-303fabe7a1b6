// Calendar API integration types

export interface CalendarProviderConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export interface CalendarToken {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
  scope?: string;
}

export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: {
    dateTime: string;
    timeZone: string;
  };
  end: {
    dateTime: string;
    timeZone: string;
  };
  attendees?: Array<{
    email: string;
    displayName?: string;
    responseStatus: 'accepted' | 'declined' | 'tentative' | 'needsAction';
  }>;
  location?: string;
  status: 'confirmed' | 'tentative' | 'cancelled';
}

export interface MicrosoftCalendarEvent {
  id: string;
  subject: string;
  body?: {
    contentType: 'text' | 'html';
    content: string;
  };
  start: {
    dateTime: string;
    timeZone: string;
  };
  end: {
    dateTime: string;
    timeZone: string;
  };
  attendees?: Array<{
    emailAddress: {
      address: string;
      name?: string;
    };
    status: {
      response: 'accepted' | 'declined' | 'tentativelyAccepted' | 'notResponded';
    };
  }>;
  location?: {
    displayName: string;
  };
  showAs: 'free' | 'tentative' | 'busy' | 'oof' | 'workingElsewhere' | 'unknown';
}

export interface CalendarSyncOptions {
  startDate: Date;
  endDate: Date;
  includeCancelled?: boolean;
  maxResults?: number;
}

export interface CalendarEventCreate {
  summary: string;
  description?: string;
  start: {
    dateTime: string;
    timeZone: string;
  };
  end: {
    dateTime: string;
    timeZone: string;
  };
  attendees?: Array<{
    email: string;
    displayName?: string;
  }>;
  location?: string;
}

export interface CalendarEventUpdate extends Partial<CalendarEventCreate> {
  id: string;
}

export interface CalendarApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  provider: 'google' | 'microsoft';
}

