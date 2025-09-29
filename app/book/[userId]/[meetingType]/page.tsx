'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';

export default function BookingPage() {
  const params = useParams();
  const userId = params.userId as string;
  const meetingType = params.meetingType as string;

  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    // Mock available time slots
    const mockSlots = [
      'Today 2:00 PM - 2:15 PM',
      'Today 3:30 PM - 3:45 PM',
      'Tomorrow 10:00 AM - 10:15 AM',
      'Tomorrow 2:00 PM - 2:15 PM'
    ];
    setAvailableSlots(mockSlots);
    setLoading(false);
  }, []);

  const handleBooking = async () => {
    if (!selectedSlot) return;

    setBooking(true);
    // Mock booking process
    setTimeout(() => {
      setBooked(true);
      setBooking(false);
    }, 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-text-primary">Loading available times...</div>
      </div>
    );
  }

  if (booked) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="card max-w-md w-full p-6 text-center">
          <h1 className="text-2xl font-bold text-text-primary mb-4">Meeting Scheduled! 🎉</h1>
          <p className="text-text-secondary mb-4">
            Your {meetingType.replace(/-/g, ' ')} has been booked for {selectedSlot}.
          </p>
          <p className="text-sm text-text-secondary">
            You'll receive a calendar invite and meeting details via email.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg py-12 px-4">
      <div className="max-w-md mx-auto">
        <div className="card p-6">
          <h1 className="text-2xl font-bold text-text-primary mb-2">
            Book a {meetingType.replace(/-/g, ' ')}
          </h1>
          <p className="text-text-secondary mb-6">
            with {userId}'s Chronosync AI
          </p>

          <div className="space-y-3 mb-6">
            <h3 className="font-medium text-text-primary">Available Times:</h3>
            {availableSlots.map((slot, index) => (
              <label key={index} className="flex items-center space-x-3 p-3 border border-text-secondary rounded-lg cursor-pointer hover:bg-surface">
                <input
                  type="radio"
                  name="timeSlot"
                  value={slot}
                  checked={selectedSlot === slot}
                  onChange={(e) => setSelectedSlot(e.target.value)}
                  className="text-primary"
                />
                <span className="text-text-primary">{slot}</span>
              </label>
            ))}
          </div>

          <button
            onClick={handleBooking}
            disabled={!selectedSlot || booking}
            className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {booking ? 'Scheduling...' : 'Schedule Meeting'}
          </button>
        </div>
      </div>
    </div>
  );
}

