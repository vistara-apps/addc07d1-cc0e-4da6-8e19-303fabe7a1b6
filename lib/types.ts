// Data models for Chronosync AI

export interface User {
  userId: string;
  name: string;
  email: string;
  calendarIntegrationToken?: string;
  personalRules: PersonalRule[];
  timezone: string;
}

export interface PersonalRule {
  id: string;
  type: 'focus' | 'travel' | 'buffer';
  days: number[]; // 0-6, Sunday to Saturday
  startTime: string;
  endTime: string;
  bufferMinutes: number;
}

export interface CalendarEvent {
  eventId: string;
  title: string;
  startTime: Date;
  endTime: Date;
  attendees: string[];
  type: 'focus' | 'travel' | 'meeting' | 'buffer';
  description?: string;
}

export interface BookingLink {
  linkId: string;
  uniqueUrl: string;
  meetingType: string;
  duration: number;
  bufferMinutes: number;
  availabilityRules: PersonalRule[];
  createdAt: Date;
  isActive: boolean;
}

export interface MeetingBriefing {
  briefingId: string;
  eventId: string;
  content: string;
  generatedAt: Date;
  isRead: boolean;
}

// API Response types
export interface CalendarAPIEvent {
  id: string;
  summary: string;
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
}

// Frame Action types for Base Mini App
export interface FrameAction {
  type: 'view_my_day' | 'create_booking_link' | 'schedule_meeting';
  data?: any;
}

export interface FrameResponse {
  success: boolean;
  data?: any;
  error?: string;
}

