'use client';

import { useState } from 'react';
import { CalendarView } from './components/CalendarView';
import { RulesConfigurator } from './components/RulesConfigurator';
import { BookingLinksManager } from './components/BookingLinksManager';
import { MeetingBriefings } from './components/MeetingBriefings';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';

type TabType = 'calendar' | 'rules' | 'bookings' | 'briefings';

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('calendar');

  const renderContent = () => {
    switch (activeTab) {
      case 'calendar':
        return <CalendarView />;
      case 'rules':
        return <RulesConfigurator />;
      case 'bookings':
        return <BookingLinksManager />;
      case 'briefings':
        return <MeetingBriefings />;
      default:
        return <CalendarView />;
    }
  };

  return (
    <div className="min-h-screen bg-bg text-text-primary">
      <Header />
      <div className="flex">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
        <main className="flex-1 p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
