import { FrameAction, FrameResponse } from '../types';
import { AvailabilityService } from '../services/availability';
import { BookingLinksService } from '../services/booking-links';
import { DatabaseService } from '../database';

export class MiniKitActionsService {
  // Handle Frame Action: View My Day
  static async handleViewMyDay(userId: string): Promise<FrameResponse> {
    try {
      const today = new Date();
      const availability = await AvailabilityService.getDayAvailability(userId, today);

      const nextMeeting = availability.busySlots
        .filter(slot => slot.start > new Date())
        .sort((a, b) => a.start.getTime() - b.start.getTime())[0];

      const message = nextMeeting
        ? `Your next meeting is "${nextMeeting.title}" at ${nextMeeting.start.toLocaleTimeString()}`
        : 'You have no more meetings scheduled for today. Enjoy your free time!';

      return {
        success: true,
        message,
        data: {
          availability,
          nextMeeting,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to retrieve your schedule',
      };
    }
  }

  // Handle Frame Action: Create Booking Link
  static async handleCreateBookingLink(userId: string, data: {
    title: string;
    duration: number;
    meetingType: string;
  }): Promise<FrameResponse> {
    try {
      const bookingLink = await BookingLinksService.createBookingLink(userId, {
        title: data.title,
        meetingType: data.meetingType,
        duration: data.duration,
        bufferMinutes: 15, // Default buffer
        availabilityRules: {
          timeZone: 'America/New_York', // Default timezone
          workingHours: {
            start: '09:00',
            end: '17:00',
            days: [1, 2, 3, 4, 5], // Monday to Friday
          },
          blockedTimes: [],
          minimumNotice: 60, // 1 hour
          maximumAdvance: 30, // 30 days
        },
      });

      return {
        success: true,
        message: `Booking link "${bookingLink.title}" created successfully!`,
        data: {
          bookingLink,
          shareableUrl: BookingLinksService.generateShareableUrl(bookingLink),
        },
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to create booking link: ${error.message}`,
      };
    }
  }

  // Handle Frame Action: Quick Schedule
  static async handleQuickSchedule(userId: string): Promise<FrameResponse> {
    try {
      // Get user's active booking links
      const bookingLinks = await BookingLinksService.getUserBookingLinks(userId);
      const activeLink = bookingLinks.find(link => link.isActive);

      if (!activeLink) {
        return {
          success: false,
          message: 'No active booking link found. Create one first!',
        };
      }

      // Get available slots for the next few days
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + 7); // Next 7 days

      const availableSlots = await BookingLinksService.getAvailableSlots(
        activeLink.linkId,
        startDate,
        endDate
      );

      // Return next 3 available slots
      const nextSlots = availableSlots.slice(0, 3);

      if (nextSlots.length === 0) {
        return {
          success: false,
          message: 'No available slots found for the next 7 days',
        };
      }

      return {
        success: true,
        message: `Found ${nextSlots.length} available slots`,
        data: {
          bookingLink: activeLink,
          availableSlots: nextSlots,
        },
        nextAction: {
          type: 'quick_schedule',
          data: { slots: nextSlots },
        },
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to find available slots',
      };
    }
  }

  // Handle Frame Action: Book Meeting
  static async handleBookMeeting(
    userId: string,
    linkId: string,
    selectedSlot: Date,
    attendeeInfo: {
      name: string;
      email: string;
      notes?: string;
    }
  ): Promise<FrameResponse> {
    try {
      const result = await BookingLinksService.bookMeeting(linkId, selectedSlot, attendeeInfo);

      if (!result.success) {
        return {
          success: false,
          message: result.message,
        };
      }

      return {
        success: true,
        message: 'Meeting booked successfully!',
        data: {
          event: result.event,
          confirmationDetails: {
            title: result.event?.title,
            time: result.event?.startTime.toLocaleString(),
            attendee: attendeeInfo.name,
          },
        },
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to book meeting',
      };
    }
  }

  // Main handler for all Frame Actions
  static async handleFrameAction(
    action: FrameAction,
    userId: string,
    additionalData?: any
  ): Promise<FrameResponse> {
    switch (action.type) {
      case 'view_day':
        return await this.handleViewMyDay(userId);

      case 'create_booking_link':
        if (!additionalData) {
          return {
            success: false,
            message: 'Missing booking link data',
          };
        }
        return await this.handleCreateBookingLink(userId, additionalData);

      case 'quick_schedule':
        return await this.handleQuickSchedule(userId);

      default:
        return {
          success: false,
          message: 'Unknown action type',
        };
    }
  }
}

// Frame validation helpers
export class FrameValidation {
  static validateFrameData(action: FrameAction): boolean {
    switch (action.type) {
      case 'create_booking_link':
        return !!(
          action.data &&
          action.data.title &&
          action.data.duration &&
          action.data.meetingType
        );

      case 'view_day':
      case 'quick_schedule':
        return true;

      default:
        return false;
    }
  }

  static sanitizeFrameData(data: any): any {
    // Remove any potentially harmful data
    // In a real implementation, you might want to validate and sanitize user inputs
    return data;
  }
}

// Frame response formatting
export class FrameResponseFormatter {
  static formatSuccessResponse(data: any, message: string): FrameResponse {
    return {
      success: true,
      message,
      data,
    };
  }

  static formatErrorResponse(message: string): FrameResponse {
    return {
      success: false,
      message,
    };
  }

  static formatBookingConfirmation(event: any): FrameResponse {
    return {
      success: true,
      message: 'Meeting scheduled successfully!',
      data: {
        eventId: event.eventId,
        title: event.title,
        startTime: event.startTime.toISOString(),
        endTime: event.endTime.toISOString(),
        attendees: event.attendees.length,
      },
    };
  }
}

