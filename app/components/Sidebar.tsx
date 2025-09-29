'use client';

import { Calendar, Settings, Link, FileText, CheckCircle } from 'lucide-react';

type TabType = 'calendar' | 'rules' | 'bookings' | 'briefings';

interface SidebarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

const tabs = [
  { id: 'calendar' as TabType, label: 'Calendar', icon: Calendar },
  { id: 'rules' as TabType, label: 'Rules', icon: Settings },
  { id: 'bookings' as TabType, label: 'Booking Links', icon: Link },
  { id: 'briefings' as TabType, label: 'Briefings', icon: FileText },
];

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  return (
    <aside className="w-64 bg-surface border-r border-primary/20 p-4">
      <nav className="space-y-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                isActive
                  ? 'bg-primary text-bg'
                  : 'text-text-secondary hover:bg-primary/10 hover:text-text-primary'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-8 p-4 bg-primary/5 rounded-lg border border-primary/20">
        <div className="flex items-center space-x-2 mb-2">
          <CheckCircle className="w-4 h-4 text-accent" />
          <span className="text-sm font-medium text-text-primary">Pro Plan</span>
        </div>
        <p className="text-xs text-text-secondary">
          Unlimited auto-scheduling and advanced conflict resolution
        </p>
      </div>
    </aside>
  );
}
