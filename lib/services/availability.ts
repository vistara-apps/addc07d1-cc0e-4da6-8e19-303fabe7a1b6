import { User, CalendarEvent, PersonalRules, TimeBlock, EventType } from '../types';
import { DatabaseService } from '../database';
import { addMinutes, isWithinInterval, format, parseISO } from 'date-fns';
import { GoogleCalendarService, MicrosoftCalendarService } from '../calendar';

export class AvailabilityService {
  // Apply personal rules to create automatic blocks
  static async applyPersonalRules(userId: string): Promise<CalendarEvent[]> {
    const user = await DatabaseService.getUserById(userId);
    if (!user) throw new Error('User not found');

    const rules = user.personalRules;
    const events: CalendarEvent[] = [];

    // Get existing events for the next 30 days
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30);

    const existingEvents = await DatabaseService.getUserCalendarEvents(userId, startDate, endDate);

    // Apply focus time blocks
    for (const block of rules.focusTimeBlocks) {
      const blockEvents = this.generateTimeBlocks(userId, block, startDate, endDate, 'focus');
      events.push(...blockEvents);
    }

    // Apply travel time blocks
    for (const block of rules.travelTimeBlocks) {
      const blockEvents = this.generateTimeBlocks(userId, block, startDate, endDate, 'travel');
      events.push(...blockEvents);
    }

    // Apply meeting buffers
    for (const existingEvent of existingEvents) {
      if (existingEvent.type === 'meeting') {
        const bufferEvents = this.generateMeetingBuffers(userId, existingEvent, rules.meetingBuffers);
        events.push(...bufferEvents);
      }
    }

    return events;
  }

  // Generate time blocks for focus/travel time
  private static generateTimeBlocks(
    userId: string,
    block: TimeBlock,
    startDate: Date,
    endDate: Date,
    type: 'focus' | 'travel'
  ): CalendarEvent[] {
    const events: CalendarEvent[] = [];

    for (let date = new Date(startDate); date <= endDate; date.setDate(date.getDate() + 1)) {
      const dayOfWeek = date.getDay();

      if (!block.daysOfWeek.includes(dayOfWeek)) continue;

      const [startHour, startMinute] = block.startTime.split(':').map(Number);
      const [endHour, endMinute] = block.endTime.split(':').map(Number);

      const eventStart = new Date(date);
      eventStart.setHours(startHour, startMinute, 0, 0);

      const eventEnd = new Date(date);
      eventEnd.setHours(endHour, endMinute, 0, 0);

      const event: CalendarEvent = {
        eventId: `auto-${type}-${date.toISOString().split('T')[0]}-${block.id}`,
        userId,
        title: block.title,
        description: `Automatically scheduled ${type} time`,
        startTime: eventStart,
        endTime: eventEnd,
        attendees: [],
        type,
        status: 'confirmed',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      events.push(event);
    }

    return events;
  }

  // Generate buffer time around meetings
  private static generateMeetingBuffers(
    userId: string,
    meeting: CalendarEvent,
    buffers: any[]
  ): CalendarEvent[] {
    const events: CalendarEvent[] = [];

    for (const buffer of buffers) {
      // Check if this buffer applies to the meeting type
      if (buffer.meetingTypes && buffer.meetingTypes.length > 0) {
        // If specific meeting types are defined, check if this meeting matches
        const meetingType = this.inferMeetingType(meeting);
        if (!buffer.meetingTypes.includes(meetingType)) continue;
      }

      // Create before buffer
      if (buffer.beforeMinutes > 0) {
        const bufferStart = addMinutes(meeting.startTime, -buffer.beforeMinutes);
        const bufferEvent: CalendarEvent = {
          eventId: `buffer-before-${meeting.eventId}`,
          userId,
          title: 'Meeting Buffer',
          description: `Buffer time before ${meeting.title}`,
          startTime: bufferStart,
          endTime: meeting.startTime,
          attendees: [],
          type: 'buffer',
          status: 'confirmed',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        events.push(bufferEvent);
      }

      // Create after buffer
      if (buffer.afterMinutes > 0) {
        const bufferEnd = addMinutes(meeting.endTime, buffer.afterMinutes);
        const bufferEvent: CalendarEvent = {
          eventId: `buffer-after-${meeting.eventId}`,
          userId,
          title: 'Meeting Buffer',
          description: `Buffer time after ${meeting.title}`,
          startTime: meeting.endTime,
          endTime: bufferEnd,
          attendees: [],
          type: 'buffer',
          status: 'confirmed',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        events.push(bufferEvent);
      }
    }

    return events;
  }

  // Infer meeting type from event details
  private static inferMeetingType(event: CalendarEvent): string {
    const title = event.title.toLowerCase();
    const description = event.description?.toLowerCase() || '';

    if (title.includes('interview') || title.includes('recruiting')) return 'interview';
    if (title.includes('client') || title.includes('customer')) return 'client';
    if (title.includes('review') || title.includes('retro')) return 'review';
    if (title.includes('planning') || title.includes('strategy')) return 'planning';
    if (title.includes('training') || title.includes('workshop')) return 'training';

    return 'general';
  }

  // Get available time slots for a user
  static async getAvailableSlots(
    userId: string,
    duration: number, // minutes
    startDate: Date,
    endDate: Date,
    bufferMinutes: number = 0
  ): Promise<Date[]> {
    const user = await DatabaseService.getUserById(userId);
    if (!user) throw new Error('User not found');

    const rules = user.personalRules;
    const workingHours = rules.weeklySchedule;

    // Get existing events
    const existingEvents = await DatabaseService.getUserCalendarEvents(userId, startDate, endDate);

    const availableSlots: Date[] = [];

    // Check each day
    for (let date = new Date(startDate); date <= endDate; date.setDate(date.getDate() + 1)) {
      const dayOfWeek = date.getDay();

      // Skip non-working days
      if (!workingHours.workDays.includes(dayOfWeek)) continue;

      const [startHour, startMinute] = workingHours.workStartTime.split(':').map(Number);
      const [endHour, endMinute] = workingHours.workEndTime.split(':').map(Number);

      const workStart = new Date(date);
      workStart.setHours(startHour, startMinute, 0, 0);

      const workEnd = new Date(date);
      workEnd.setHours(endHour, endMinute, 0, 0);

      // Check every 30-minute interval
      for (let time = new Date(workStart); time < workEnd; time.setMinutes(time.getMinutes() + 30)) {
        const slotEnd = addMinutes(time, duration + (bufferMinutes * 2));

        if (slotEnd > workEnd) break;

        // Check for conflicts with existing events
        const hasConflict = existingEvents.some(event => {
          if (event.status === 'cancelled') return false;

          const eventStart = addMinutes(event.startTime, -bufferMinutes);
          const eventEnd = addMinutes(event.endTime, bufferMinutes);

          return isWithinInterval(time, { start: eventStart, end: eventEnd }) ||
                 isWithinInterval(slotEnd, { start: eventStart, end: eventEnd }) ||
                 (time <= eventStart && slotEnd >= eventEnd);
        });

        // Check for conflicts with focus/travel blocks
        const hasBlockConflict = this.hasTimeBlockConflict(time, slotEnd, rules.focusTimeBlocks, dayOfWeek) ||
                                this.hasTimeBlockConflict(time, slotEnd, rules.travelTimeBlocks, dayOfWeek);

        if (!hasConflict && !hasBlockConflict) {
          availableSlots.push(new Date(time));
        }
      }
    }

    return availableSlots;
  }

  // Check if a time slot conflicts with time blocks
  private static hasTimeBlockConflict(
    slotStart: Date,
    slotEnd: Date,
    blocks: TimeBlock[],
    dayOfWeek: number
  ): boolean {
    return blocks.some(block => {
      if (!block.daysOfWeek.includes(dayOfWeek)) return false;

      const [blockStartHour, blockStartMinute] = block.startTime.split(':').map(Number);
      const [blockEndHour, blockEndMinute] = block.endTime.split(':').map(Number);

      const blockStart = new Date(slotStart);
      blockStart.setHours(blockStartHour, blockStartMinute, 0, 0);

      const blockEnd = new Date(slotStart);
      blockEnd.setHours(blockEndHour, blockEndMinute, 0, 0);

      return isWithinInterval(slotStart, { start: blockStart, end: blockEnd }) ||
             isWithinInterval(slotEnd, { start: blockStart, end: blockEnd }) ||
             (slotStart <= blockStart && slotEnd >= blockEnd);
    });
  }

  // Sync calendar and apply rules
  static async syncAndApplyRules(userId: string): Promise<{
    syncedEvents: number;
    appliedRules: number;
    conflicts: number;
  }> {
    const user = await DatabaseService.getUserById(userId);
    if (!user) throw new Error('User not found');

    let syncedEvents = 0;
    let appliedRules = 0;
    let conflicts = 0;

    // Sync calendar events (placeholder - would integrate with actual calendar APIs)
    // For now, we'll just apply rules to existing events
    const existingEvents = await DatabaseService.getUserCalendarEvents(userId);

    // Apply personal rules
    const ruleEvents = await this.applyPersonalRules(userId);
    appliedRules = ruleEvents.length;

    // Check for conflicts
    const allEvents = [...existingEvents, ...ruleEvents];
    const conflictGroups = this.detectConflicts(allEvents);
    conflicts = conflictGroups.length;

    return { syncedEvents, appliedRules, conflicts };
  }

  // Detect conflicts between events
  private static detectConflicts(events: CalendarEvent[]): CalendarEvent[][] {
    const conflicts: CalendarEvent[][] = [];

    for (let i = 0; i < events.length; i++) {
      for (let j = i + 1; j < events.length; j++) {
        const event1 = events[i];
        const event2 = events[j];

        if (event1.status === 'cancelled' || event2.status === 'cancelled') continue;

        if (isWithinInterval(event1.startTime, { start: event2.startTime, end: event2.endTime }) ||
            isWithinInterval(event1.endTime, { start: event2.startTime, end: event2.endTime }) ||
            isWithinInterval(event2.startTime, { start: event1.startTime, end: event1.endTime })) {
          conflicts.push([event1, event2]);
        }
      }
    }

    return conflicts;
  }

  // Get user's availability summary for a specific day
  static async getDayAvailability(userId: string, date: Date): Promise<{
    availableSlots: { start: Date; end: Date }[];
    busySlots: { start: Date; end: Date; title: string; type: EventType }[];
    workingHours: { start: string; end: string };
  }> {
    const user = await DatabaseService.getUserById(userId);
    if (!user) throw new Error('User not found');

    const rules = user.personalRules;
    const dayOfWeek = date.getDay();

    // Check if it's a working day
    if (!rules.weeklySchedule.workDays.includes(dayOfWeek)) {
      return {
        availableSlots: [],
        busySlots: [],
        workingHours: { start: '00:00', end: '00:00' },
      };
    }

    const workingHours = {
      start: rules.weeklySchedule.workStartTime,
      end: rules.weeklySchedule.workEndTime,
    };

    // Get events for the day
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);

    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    const events = await DatabaseService.getUserCalendarEvents(userId, dayStart, dayEnd);

    // Separate busy and available slots
    const busySlots = events
      .filter(event => event.status !== 'cancelled')
      .map(event => ({
        start: event.startTime,
        end: event.endTime,
        title: event.title,
        type: event.type,
      }));

    // Calculate available slots (simplified - would need more complex logic for real implementation)
    const availableSlots = await this.getAvailableSlots(userId, 30, dayStart, dayEnd);

    return {
      availableSlots: availableSlots.map(slot => ({
        start: slot,
        end: addMinutes(slot, 30),
      })),
      busySlots,
      workingHours,
    };
  }
}

