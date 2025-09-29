import { BookingLink, CreateBookingLinkForm, CalendarEvent, User } from '../types';
import { DatabaseService } from '../database';
import { AvailabilityService } from './availability';
import { generateUniqueUrl, generateBookingLinkUrl } from '../utils';
import { addMinutes } from 'date-fns';

export class BookingLinksService {
  // Create a new booking link
  static async createBookingLink(
    userId: string,
    formData: CreateBookingLinkForm
  ): Promise<BookingLink> {
    const user = await DatabaseService.getUserById(userId);
    if (!user) throw new Error('User not found');

    // Check subscription limits
    const limits = await this.checkSubscriptionLimits(userId);
    if (!limits.canCreate) {
      throw new Error(`Booking link limit reached for ${user.subscriptionTier} tier`);
    }

    // Generate unique URL
    const uniqueUrl = generateUniqueUrl(8);
    const fullUrl = generateBookingLinkUrl(process.env.NEXT_PUBLIC_APP_URL || '', uniqueUrl);

    const bookingLink: Omit<BookingLink, 'createdAt' | 'updatedAt' | 'usageCount'> = {
      linkId: `link-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId,
      uniqueUrl: fullUrl,
      title: formData.title,
      meetingType: formData.meetingType,
      duration: formData.duration,
      bufferMinutes: formData.bufferMinutes,
      availabilityRules: formData.availabilityRules,
      isActive: true,
    };

    return await DatabaseService.createBookingLink(bookingLink);
  }

  // Get all booking links for a user
  static async getUserBookingLinks(userId: string): Promise<BookingLink[]> {
    return await DatabaseService.getUserBookingLinks(userId);
  }

  // Get booking link by URL
  static async getBookingLinkByUrl(url: string): Promise<BookingLink | null> {
    return await DatabaseService.getBookingLinkByUrl(url);
  }

  // Update booking link
  static async updateBookingLink(
    linkId: string,
    userId: string,
    updates: Partial<CreateBookingLinkForm & { isActive: boolean }>
  ): Promise<BookingLink> {
    const existingLink = await DatabaseService.getUserBookingLinks(userId)
      .then(links => links.find(l => l.linkId === linkId));

    if (!existingLink) {
      throw new Error('Booking link not found');
    }

    const updateData: any = { updatedAt: new Date() };

    if (updates.title !== undefined) updateData.title = updates.title;
    if (updates.meetingType !== undefined) updateData.meetingType = updates.meetingType;
    if (updates.duration !== undefined) updateData.duration = updates.duration;
    if (updates.bufferMinutes !== undefined) updateData.bufferMinutes = updates.bufferMinutes;
    if (updates.availabilityRules !== undefined) {
      updateData.availabilityRules = JSON.stringify(updates.availabilityRules);
    }
    if (updates.isActive !== undefined) updateData.isActive = updates.isActive;

    // Update in database
    const updatedLink = await DatabaseService.updateBookingLink(linkId, updateData);

    return {
      ...updatedLink,
      availabilityRules: updates.availabilityRules || updatedLink.availabilityRules,
    };
  }

  // Delete booking link
  static async deleteBookingLink(linkId: string, userId: string): Promise<void> {
    const existingLink = await DatabaseService.getUserBookingLinks(userId)
      .then(links => links.find(l => l.linkId === linkId));

    if (!existingLink) {
      throw new Error('Booking link not found');
    }

    // Instead of deleting, mark as inactive
    await DatabaseService.updateBookingLink(linkId, { isActive: false });
  }

  // Get available time slots for a booking link
  static async getAvailableSlots(
    linkId: string,
    startDate: Date,
    endDate: Date
  ): Promise<Date[]> {
    const link = await DatabaseService.getBookingLinkById(linkId);
    if (!link || !link.isActive) {
      throw new Error('Booking link not found or inactive');
    }

    return await AvailabilityService.getAvailableSlots(
      link.userId,
      link.duration,
      startDate,
      endDate,
      link.bufferMinutes
    );
  }

  // Book a meeting using a booking link
  static async bookMeeting(
    linkId: string,
    selectedSlot: Date,
    attendeeInfo: {
      name: string;
      email: string;
      notes?: string;
    }
  ): Promise<{ success: boolean; event?: CalendarEvent; message: string }> {
    const link = await DatabaseService.getBookingLinkById(linkId);
    if (!link || !link.isActive) {
      return { success: false, message: 'Booking link not found or inactive' };
    }

    const user = await DatabaseService.getUserById(link.userId);
    if (!user) {
      return { success: false, message: 'User not found' };
    }

    // Check if slot is still available
    const availableSlots = await this.getAvailableSlots(linkId, selectedSlot, addMinutes(selectedSlot, 1));
    const isAvailable = availableSlots.some(slot =>
      slot.getTime() === selectedSlot.getTime()
    );

    if (!isAvailable) {
      return { success: false, message: 'Selected time slot is no longer available' };
    }

    // Create the calendar event
    const eventData = {
      eventId: `booking-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: link.userId,
      title: `${link.title} with ${attendeeInfo.name}`,
      description: `Booked via ${link.title}\n\nAttendee: ${attendeeInfo.name} (${attendeeInfo.email})\n${attendeeInfo.notes ? `Notes: ${attendeeInfo.notes}` : ''}`,
      startTime: selectedSlot,
      endTime: addMinutes(selectedSlot, link.duration),
      attendees: [{
        email: attendeeInfo.email,
        name: attendeeInfo.name,
        status: 'pending' as const,
      }],
      type: 'meeting' as const,
      status: 'confirmed' as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    try {
      const event = await DatabaseService.createCalendarEvent(eventData);

      // Increment usage count
      await DatabaseService.incrementBookingLinkUsage(linkId);

      return {
        success: true,
        event,
        message: 'Meeting booked successfully',
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to book meeting: ${error.message}`,
      };
    }
  }

  // Get booking link statistics
  static async getBookingLinkStats(userId: string): Promise<{
    totalLinks: number;
    activeLinks: number;
    totalBookings: number;
    recentBookings: number; // Last 30 days
  }> {
    const links = await DatabaseService.getUserBookingLinks(userId);

    const totalLinks = links.length;
    const activeLinks = links.filter(l => l.isActive).length;
    const totalBookings = links.reduce((sum, link) => sum + link.usageCount, 0);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentBookings = links.reduce((sum, link) => {
      // This would need to be implemented with booking history
      // For now, return total bookings
      return sum + link.usageCount;
    }, 0);

    return {
      totalLinks,
      activeLinks,
      totalBookings,
      recentBookings,
    };
  }

  // Check subscription limits for booking links
  private static async checkSubscriptionLimits(userId: string): Promise<{
    canCreate: boolean;
    currentCount: number;
    limit: number;
  }> {
    const user = await DatabaseService.getUserById(userId);
    if (!user) throw new Error('User not found');

    const links = await DatabaseService.getUserBookingLinks(userId);
    const activeLinks = links.filter(l => l.isActive);

    const limits = {
      free: 1,
      pro: 10,
      premium: -1, // unlimited
    };

    const limit = limits[user.subscriptionTier as keyof typeof limits] || 1;
    const canCreate = limit === -1 || activeLinks.length < limit;

    return {
      canCreate,
      currentCount: activeLinks.length,
      limit,
    };
  }

  // Generate a shareable booking link URL
  static generateShareableUrl(link: BookingLink): string {
    return link.uniqueUrl;
  }

  // Validate booking link data
  static validateBookingLinkData(data: CreateBookingLinkForm): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!data.title || data.title.trim().length === 0) {
      errors.push('Title is required');
    }

    if (!data.meetingType || data.meetingType.trim().length === 0) {
      errors.push('Meeting type is required');
    }

    if (!data.duration || data.duration <= 0) {
      errors.push('Duration must be greater than 0');
    }

    if (data.duration > 480) { // 8 hours
      errors.push('Duration cannot exceed 8 hours');
    }

    if (data.bufferMinutes < 0) {
      errors.push('Buffer minutes cannot be negative');
    }

    if (!data.availabilityRules) {
      errors.push('Availability rules are required');
    } else {
      if (!data.availabilityRules.timeZone) {
        errors.push('Timezone is required');
      }
      if (!data.availabilityRules.workingHours.start || !data.availabilityRules.workingHours.end) {
        errors.push('Working hours are required');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

// Helper function to get booking link by ID (not exposed in DatabaseService)
async function getBookingLinkById(linkId: string): Promise<BookingLink | null> {
  // This would need to be implemented in DatabaseService
  // For now, we'll use the existing method
  const links = await DatabaseService.getUserBookingLinks(''); // This needs userId
  return links.find(l => l.linkId === linkId) || null;
}

