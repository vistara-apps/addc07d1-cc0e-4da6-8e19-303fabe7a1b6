'use client';

import { useState, useEffect } from 'react';
import { format, startOfWeek, addDays, isSameDay, isToday } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, AlertTriangle, Clock } from 'lucide-react';
import { PrimaryButton } from './ui/PrimaryButton';

interface CalendarEvent {
  eventId: string;
  title: string;
  startTime: string;
  endTime: string;
  type: 'meeting' | 'focus' | 'travel' | 'buffer';
  attendees: string[];
}

export function CalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/calendar?userId=user123');
      const data = await response.json();

      if (data.success) {
        setEvents(data.events);
      } else {
        setError('Failed to load calendar events');
      }
    } catch (err) {
      setError('Failed to load calendar events');
      console.error('Error fetching events:', err);
    } finally {
      setLoading(false);
    }
  };

  const getEventsForDate = (date: Date) => {
    return events.filter(event => {
      const eventDate = new Date(event.startTime);
      return isSameDay(eventDate, date);
    });
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'meeting': return 'bg-primary';
      case 'focus': return 'bg-accent';
      case 'travel': return 'bg-orange-500';
      case 'buffer': return 'bg-gray-500';
      default: return 'bg-primary';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-text-primary">Calendar</h2>
            <p className="text-text-secondary">Manage your schedule and availability</p>
          </div>
        </div>
        <div className="text-center py-12">
          <div className="text-text-secondary">Loading calendar events...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-text-primary">Calendar</h2>
            <p className="text-text-secondary">Manage your schedule and availability</p>
          </div>
        </div>
        <div className="text-center py-12">
          <div className="text-red-400">{error}</div>
          <button
            onClick={fetchEvents}
            className="btn-primary mt-4"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-text-primary">Calendar</h2>
          <p className="text-text-secondary">Manage your schedule and availability</p>
        </div>
        <PrimaryButton>
          <Plus className="w-4 h-4 mr-2" />
          Schedule Meeting
        </PrimaryButton>
      </div>

      {/* Conflict Alert */}
      <div className="bg-accent/10 border border-accent/20 rounded-lg p-4">
        <div className="flex items-center space-x-3">
          <AlertTriangle className="w-5 h-5 text-accent" />
          <div>
            <h3 className="font-medium text-text-primary">Conflict Detected</h3>
            <p className="text-sm text-text-secondary">
              Your 2 PM meeting overlaps with focus time. Would you like to reschedule?
            </p>
          </div>
          <div className="flex space-x-2 ml-auto">
            <button className="px-3 py-1 text-sm bg-surface hover:bg-primary/10 rounded-md transition-colors">
              Ignore
            </button>
            <button className="px-3 py-1 text-sm bg-primary text-bg rounded-md hover:bg-primary/90 transition-colors">
              Resolve
            </button>
          </div>
        </div>
      </div>

      {/* Week Navigation */}
      <div className="flex items-center justify-between bg-surface rounded-lg p-4">
        <button
          onClick={() => setCurrentDate(addDays(currentDate, -7))}
          className="p-2 hover:bg-primary/10 rounded-lg transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <h3 className="text-lg font-semibold text-text-primary">
          {format(weekStart, 'MMMM yyyy')}
        </h3>

        <button
          onClick={() => setCurrentDate(addDays(currentDate, 7))}
          className="p-2 hover:bg-primary/10 rounded-lg transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Week View */}
      <div className="grid grid-cols-7 gap-4">
        {weekDays.map((day, index) => {
          const dayEvents = getEventsForDate(day);
          const isSelected = isSameDay(day, selectedDate);
          const isCurrentDay = isToday(day);

          return (
            <div
              key={index}
              onClick={() => setSelectedDate(day)}
              className={`min-h-[200px] p-4 rounded-lg border cursor-pointer transition-colors ${
                isSelected
                  ? 'bg-primary/10 border-primary'
                  : 'bg-surface border-primary/20 hover:border-primary/40'
              }`}
            >
              <div className={`text-sm font-medium mb-3 ${
                isCurrentDay ? 'text-primary' : 'text-text-primary'
              }`}>
                {format(day, 'EEE')}
                <span className="block text-lg">{format(day, 'd')}</span>
              </div>

              <div className="space-y-2">
                {dayEvents.map((event) => (
                  <div
                    key={event.eventId}
                    className={`text-xs p-2 rounded ${getEventColor(event.type)} text-bg`}
                  >
                    <div className="font-medium truncate">{event.title}</div>
                    <div className="flex items-center space-x-1 mt-1">
                      <Clock className="w-3 h-3" />
                      <span>{format(new Date(event.startTime), 'HH:mm')}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Day Details */}
      <div className="bg-surface rounded-lg p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">
          {format(selectedDate, 'EEEE, MMMM d')}
        </h3>

        <div className="space-y-3">
          {getEventsForDate(selectedDate).map((event) => (
            <div key={event.eventId} className="flex items-center justify-between p-3 bg-bg rounded-lg">
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${getEventColor(event.type)}`} />
                <div>
                  <h4 className="font-medium text-text-primary">{event.title}</h4>
                  <p className="text-sm text-text-secondary">
                    {format(new Date(event.startTime), 'HH:mm')} - {format(new Date(event.endTime), 'HH:mm')}
                  </p>
                  {event.attendees && event.attendees.length > 0 && (
                    <p className="text-xs text-text-secondary mt-1">
                      with {event.attendees.join(', ')}
                    </p>
                  )}
                </div>
              </div>
              <button className="text-text-secondary hover:text-text-primary transition-colors">
                Edit
              </button>
            </div>
          ))}

          {getEventsForDate(selectedDate).length === 0 && (
            <p className="text-text-secondary text-center py-8">
              No events scheduled for this day
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
