'use client';

import { Calendar, Clock, Users, Settings } from 'lucide-react';

export function Header() {
  return (
    <header className="bg-surface border-b border-primary/20 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Calendar className="w-5 h-5 text-bg" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-text-primary">Chronosync AI</h1>
            <p className="text-sm text-text-secondary">Your intelligent meeting scheduler</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-sm text-text-secondary">
            <Clock className="w-4 h-4" />
            <span>Next: Team Standup in 2h</span>
          </div>
          <div className="flex items-center space-x-2 text-sm text-text-secondary">
            <Users className="w-4 h-4" />
            <span>3 meetings today</span>
          </div>
          <button className="p-2 hover:bg-primary/10 rounded-lg transition-colors">
            <Settings className="w-5 h-5 text-text-secondary" />
          </button>
        </div>
      </div>
    </header>
  );
}
