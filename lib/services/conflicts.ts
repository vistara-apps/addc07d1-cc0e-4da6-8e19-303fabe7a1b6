import { CalendarEvent, ConflictResolution, ResolutionOption, User } from '../types';
import { DatabaseService } from '../database';
import { addMinutes, isWithinInterval, differenceInMinutes } from 'date-fns';

export class ConflictResolutionService {
  // Detect conflicts in user's calendar
  static async detectConflicts(userId: string, daysAhead: number = 7): Promise<ConflictResolution[]> {
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + daysAhead);

    const events = await DatabaseService.getUserCalendarEvents(userId, startDate, endDate);
    const conflicts = this.findConflictingEvents(events);

    const conflictResolutions: ConflictResolution[] = [];

    for (const conflict of conflicts) {
      const existingConflict = await DatabaseService.getUserConflicts(userId).then(
        conflicts => conflicts.find(c => c.status === 'detected' && this.eventsMatch(c.conflictingEvents, conflict))
      );

      if (!existingConflict) {
        const resolution = await DatabaseService.createConflictResolution({
          conflictId: `conflict-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          userId,
          conflictingEvents: conflict,
          suggestedResolutions: this.generateResolutionOptions(conflict),
          status: 'detected',
          createdAt: new Date(),
        });

        conflictResolutions.push(resolution);
      }
    }

    return conflictResolutions;
  }

  // Find conflicting events
  private static findConflictingEvents(events: CalendarEvent[]): CalendarEvent[][] {
    const conflicts: CalendarEvent[][] = [];
    const processed = new Set<string>();

    for (let i = 0; i < events.length; i++) {
      for (let j = i + 1; j < events.length; j++) {
        const event1 = events[i];
        const event2 = events[j];

        if (event1.status === 'cancelled' || event2.status === 'cancelled') continue;
        if (processed.has(`${event1.eventId}-${event2.eventId}`)) continue;

        if (this.eventsOverlap(event1, event2)) {
          conflicts.push([event1, event2]);
          processed.add(`${event1.eventId}-${event2.eventId}`);
          processed.add(`${event2.eventId}-${event1.eventId}`);
        }
      }
    }

    return conflicts;
  }

  // Check if two events overlap
  private static eventsOverlap(event1: CalendarEvent, event2: CalendarEvent): boolean {
    return isWithinInterval(event1.startTime, { start: event2.startTime, end: event2.endTime }) ||
           isWithinInterval(event1.endTime, { start: event2.startTime, end: event2.endTime }) ||
           isWithinInterval(event2.startTime, { start: event1.startTime, end: event1.endTime }) ||
           (event1.startTime <= event2.startTime && event1.endTime >= event2.endTime);
  }

  // Generate resolution options for conflicts
  private static generateResolutionOptions(conflictingEvents: CalendarEvent[]): ResolutionOption[] {
    const options: ResolutionOption[] = [];
    const [event1, event2] = conflictingEvents;

    // Option 1: Reschedule the second event to after the first
    options.push({
      id: `reschedule-${event2.eventId}-after-${event1.eventId}`,
      type: 'reschedule',
      description: `Move "${event2.title}" to start after "${event1.title}" ends`,
      affectedEvents: [event2.eventId],
      newTimes: [{
        eventId: event2.eventId,
        startTime: event1.endTime,
        endTime: addMinutes(event1.endTime, differenceInMinutes(event2.endTime, event2.startTime)),
      }],
      confidence: this.calculateConfidence(event1, event2, 'reschedule'),
    });

    // Option 2: Shorten the overlapping event
    const overlapMinutes = this.calculateOverlapMinutes(event1, event2);
    if (overlapMinutes > 0 && differenceInMinutes(event2.endTime, event2.startTime) > overlapMinutes + 15) {
      options.push({
        id: `shorten-${event2.eventId}`,
        type: 'shorten',
        description: `Shorten "${event2.title}" by ${overlapMinutes} minutes to avoid overlap`,
        affectedEvents: [event2.eventId],
        newTimes: [{
          eventId: event2.eventId,
          startTime: event2.startTime,
          endTime: addMinutes(event2.endTime, -overlapMinutes),
        }],
        confidence: this.calculateConfidence(event1, event2, 'shorten'),
      });
    }

    // Option 3: Move the less important event
    const lessImportantEvent = this.determineLessImportantEvent(event1, event2);
    if (lessImportantEvent === event2) {
      options.push({
        id: `move-${event2.eventId}-to-next-available`,
        type: 'reschedule',
        description: `Move "${event2.title}" to the next available time slot`,
        affectedEvents: [event2.eventId],
        newTimes: [], // Would need availability service to find next slot
        confidence: 70,
      });
    }

    // Option 4: Cancel one of the events (lowest priority)
    options.push({
      id: `cancel-${event2.eventId}`,
      type: 'cancel',
      description: `Cancel "${event2.title}" (can be rescheduled later)`,
      affectedEvents: [event2.eventId],
      confidence: 30, // Low confidence as cancellation should be last resort
    });

    return options.sort((a, b) => b.confidence - a.confidence);
  }

  // Calculate overlap in minutes
  private static calculateOverlapMinutes(event1: CalendarEvent, event2: CalendarEvent): number {
    const latestStart = event1.startTime > event2.startTime ? event1.startTime : event2.startTime;
    const earliestEnd = event1.endTime < event2.endTime ? event1.endTime : event2.endTime;

    if (latestStart >= earliestEnd) return 0;

    return differenceInMinutes(earliestEnd, latestStart);
  }

  // Calculate confidence score for resolution option
  private static calculateConfidence(
    event1: CalendarEvent,
    event2: CalendarEvent,
    resolutionType: string
  ): number {
    let confidence = 50; // Base confidence

    // Prefer rescheduling meetings over focus/travel time
    if (resolutionType === 'reschedule') {
      if (event2.type === 'meeting' && (event1.type === 'focus' || event1.type === 'travel')) {
        confidence += 20;
      }
    }

    // Prefer shortening meetings over focus time
    if (resolutionType === 'shorten') {
      if (event1.type === 'focus' || event1.type === 'travel') {
        confidence += 15;
      }
    }

    // Consider event duration - shorter events are easier to reschedule
    const event2Duration = differenceInMinutes(event2.endTime, event2.startTime);
    if (event2Duration <= 30) confidence += 10;
    else if (event2Duration <= 60) confidence += 5;

    // Consider number of attendees - events with more attendees are harder to reschedule
    if (event2.attendees.length === 0) confidence += 10;
    else if (event2.attendees.length <= 2) confidence += 5;

    return Math.min(confidence, 95); // Cap at 95%
  }

  // Determine which event is less important (simplified logic)
  private static determineLessImportantEvent(event1: CalendarEvent, event2: CalendarEvent): CalendarEvent {
    // Priority order: focus > travel > meeting > buffer > personal
    const priorityOrder = { focus: 5, travel: 4, meeting: 3, buffer: 2, personal: 1 };

    const priority1 = priorityOrder[event1.type] || 1;
    const priority2 = priorityOrder[event2.type] || 1;

    if (priority1 !== priority2) {
      return priority1 < priority2 ? event1 : event2;
    }

    // If same type, prefer the shorter event
    const duration1 = differenceInMinutes(event1.endTime, event1.startTime);
    const duration2 = differenceInMinutes(event2.endTime, event2.startTime);

    return duration1 < duration2 ? event1 : event2;
  }

  // Apply a resolution option
  static async applyResolution(
    conflictId: string,
    resolutionId: string
  ): Promise<{ success: boolean; message: string }> {
    const conflict = await DatabaseService.getUserConflicts('').find(c => c.conflictId === conflictId);
    if (!conflict) {
      return { success: false, message: 'Conflict not found' };
    }

    const resolution = conflict.suggestedResolutions.find(r => r.id === resolutionId);
    if (!resolution) {
      return { success: false, message: 'Resolution option not found' };
    }

    try {
      // Apply the resolution based on type
      switch (resolution.type) {
        case 'reschedule':
          if (resolution.newTimes && resolution.newTimes.length > 0) {
            for (const timeChange of resolution.newTimes) {
              await DatabaseService.updateCalendarEvent(timeChange.eventId, {
                startTime: timeChange.startTime,
                endTime: timeChange.endTime,
              });
            }
          }
          break;

        case 'shorten':
          if (resolution.newTimes && resolution.newTimes.length > 0) {
            for (const timeChange of resolution.newTimes) {
              await DatabaseService.updateCalendarEvent(timeChange.eventId, {
                endTime: timeChange.endTime,
              });
            }
          }
          break;

        case 'cancel':
          for (const eventId of resolution.affectedEvents) {
            await DatabaseService.updateCalendarEvent(eventId, {
              status: 'cancelled',
            });
          }
          break;
      }

      // Mark conflict as resolved
      await DatabaseService.updateConflictStatus(conflictId, 'resolved', new Date());

      return { success: true, message: 'Resolution applied successfully' };
    } catch (error) {
      return { success: false, message: `Failed to apply resolution: ${error.message}` };
    }
  }

  // Get conflict summary for user
  static async getConflictSummary(userId: string): Promise<{
    totalConflicts: number;
    resolvedToday: number;
    pendingResolutions: number;
    recentConflicts: ConflictResolution[];
  }> {
    const conflicts = await DatabaseService.getUserConflicts(userId);

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const totalConflicts = conflicts.length;
    const resolvedToday = conflicts.filter(c =>
      c.status === 'resolved' &&
      c.resolvedAt &&
      c.resolvedAt >= today
    ).length;
    const pendingResolutions = conflicts.filter(c => c.status === 'detected').length;
    const recentConflicts = conflicts
      .filter(c => c.status === 'detected')
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 5);

    return {
      totalConflicts,
      resolvedToday,
      pendingResolutions,
      recentConflicts,
    };
  }

  // Helper method to check if event arrays match
  private static eventsMatch(events1: CalendarEvent[], events2: CalendarEvent[]): boolean {
    if (events1.length !== events2.length) return false;

    const ids1 = events1.map(e => e.eventId).sort();
    const ids2 = events2.map(e => e.eventId).sort();

    return ids1.every((id, index) => id === ids2[index]);
  }
}

