'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Calendar,
  Clock,
  Users,
  Link as LinkIcon,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Plus
} from 'lucide-react';

export default function DashboardPage() {
  // Mock data - in a real app, this would come from API calls
  const stats = {
    totalMeetings: 24,
    upcomingMeetings: 5,
    activeBookingLinks: 3,
    conflictsResolved: 12,
  };

  const upcomingMeetings = [
    {
      id: '1',
      title: 'Team Standup',
      time: '10:00 AM',
      attendees: 5,
      type: 'meeting',
    },
    {
      id: '2',
      title: 'Client Review',
      time: '2:00 PM',
      attendees: 3,
      type: 'client',
    },
    {
      id: '3',
      title: 'Focus Time',
      time: '3:00 PM',
      attendees: 1,
      type: 'focus',
    },
  ];

  const recentConflicts = [
    {
      id: '1',
      description: 'Meeting overlap resolved',
      resolved: true,
      time: '2 hours ago',
    },
    {
      id: '2',
      description: 'Double-booked time slot',
      resolved: true,
      time: '1 day ago',
    },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Welcome back!</h1>
            <p className="text-muted-foreground mt-1">
              Here's what's happening with your schedule today.
            </p>
          </div>
          <Button className="flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>Schedule Meeting</span>
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Meetings</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalMeetings}</div>
              <p className="text-xs text-muted-foreground">
                This month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Upcoming</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.upcomingMeetings}</div>
              <p className="text-xs text-muted-foreground">
                Next 24 hours
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Booking Links</CardTitle>
              <LinkIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeBookingLinks}</div>
              <p className="text-xs text-muted-foreground">
                Active links
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Conflicts Resolved</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.conflictsResolved}</div>
              <p className="text-xs text-muted-foreground">
                This week
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Upcoming Meetings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-5 w-5" />
                <span>Today's Schedule</span>
              </CardTitle>
              <CardDescription>
                Your meetings and focus time for today
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {upcomingMeetings.map((meeting) => (
                  <div
                    key={meeting.id}
                    className="flex items-center justify-between p-3 rounded-lg border"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="flex-shrink-0">
                        {meeting.type === 'meeting' && <Users className="h-4 w-4 text-blue-500" />}
                        {meeting.type === 'client' && <TrendingUp className="h-4 w-4 text-green-500" />}
                        {meeting.type === 'focus' && <Clock className="h-4 w-4 text-purple-500" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{meeting.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {meeting.time} • {meeting.attendees} attendee{meeting.attendees !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      View
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5" />
                <span>Recent Conflicts</span>
              </CardTitle>
              <CardDescription>
                Scheduling conflicts that were automatically resolved
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentConflicts.map((conflict) => (
                  <div
                    key={conflict.id}
                    className="flex items-center justify-between p-3 rounded-lg border"
                  >
                    <div className="flex items-center space-x-3">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <div>
                        <p className="text-sm font-medium">{conflict.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {conflict.time}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common tasks to manage your schedule
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <Button variant="outline" className="h-20 flex-col space-y-2">
                <Calendar className="h-6 w-6" />
                <span>View Calendar</span>
              </Button>
              <Button variant="outline" className="h-20 flex-col space-y-2">
                <LinkIcon className="h-6 w-6" />
                <span>Create Booking Link</span>
              </Button>
              <Button variant="outline" className="h-20 flex-col space-y-2">
                <Clock className="h-6 w-6" />
                <span>Set Availability</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

