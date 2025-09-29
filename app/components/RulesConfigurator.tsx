'use client';

import { useState } from 'react';
import { Clock, Plus, Trash2, Save } from 'lucide-react';
import { PrimaryButton } from './ui/PrimaryButton';

interface AvailabilityRule {
  id: string;
  type: 'focus' | 'travel' | 'buffer';
  days: number[]; // 0-6, Sunday to Saturday
  startTime: string;
  endTime: string;
  bufferMinutes: number;
}

const DAYS_OF_WEEK = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
];

export function RulesConfigurator() {
  const [rules, setRules] = useState<AvailabilityRule[]>([
    {
      id: '1',
      type: 'focus',
      days: [1, 2, 3, 4, 5], // Monday to Friday
      startTime: '10:00',
      endTime: '12:00',
      bufferMinutes: 15
    }
  ]);

  const [newRule, setNewRule] = useState<Partial<AvailabilityRule>>({
    type: 'focus',
    days: [],
    startTime: '09:00',
    endTime: '17:00',
    bufferMinutes: 15
  });

  const addRule = () => {
    if (newRule.type && newRule.days && newRule.startTime && newRule.endTime) {
      const rule: AvailabilityRule = {
        id: Date.now().toString(),
        type: newRule.type,
        days: newRule.days,
        startTime: newRule.startTime,
        endTime: newRule.endTime,
        bufferMinutes: newRule.bufferMinutes || 15
      };
      setRules([...rules, rule]);
      setNewRule({
        type: 'focus',
        days: [],
        startTime: '09:00',
        endTime: '17:00',
        bufferMinutes: 15
      });
    }
  };

  const removeRule = (id: string) => {
    setRules(rules.filter(rule => rule.id !== id));
  };

  const toggleDay = (ruleId: string, dayIndex: number) => {
    setRules(rules.map(rule =>
      rule.id === ruleId
        ? {
            ...rule,
            days: rule.days.includes(dayIndex)
              ? rule.days.filter(d => d !== dayIndex)
              : [...rule.days, dayIndex]
          }
        : rule
    ));
  };

  const getRuleTypeColor = (type: string) => {
    switch (type) {
      case 'focus': return 'bg-accent';
      case 'travel': return 'bg-orange-500';
      case 'buffer': return 'bg-gray-500';
      default: return 'bg-primary';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-text-primary">Availability Rules</h2>
        <p className="text-text-secondary">Configure your personal scheduling preferences</p>
      </div>

      {/* Existing Rules */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-text-primary">Current Rules</h3>
        {rules.map((rule) => (
          <div key={rule.id} className="bg-surface rounded-lg p-4 border border-primary/20">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${getRuleTypeColor(rule.type)}`} />
                <span className="font-medium text-text-primary capitalize">{rule.type} Time</span>
              </div>
              <button
                onClick={() => removeRule(rule.id)}
                className="p-1 text-text-secondary hover:text-accent transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">
                  Time Range
                </label>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-text-secondary" />
                  <span className="text-sm text-text-primary">
                    {rule.startTime} - {rule.endTime}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">
                  Buffer
                </label>
                <span className="text-sm text-text-primary">{rule.bufferMinutes} minutes</span>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1">
                  Days
                </label>
                <div className="flex flex-wrap gap-1">
                  {rule.days.map(dayIndex => (
                    <span
                      key={dayIndex}
                      className="px-2 py-1 text-xs bg-primary/10 text-primary rounded"
                    >
                      {DAYS_OF_WEEK[dayIndex].slice(0, 3)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add New Rule */}
      <div className="bg-surface rounded-lg p-6 border border-primary/20">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Add New Rule</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Rule Type
            </label>
            <select
              value={newRule.type}
              onChange={(e) => setNewRule({ ...newRule, type: e.target.value as any })}
              className="w-full px-3 py-2 bg-bg border border-primary/20 rounded-lg text-text-primary focus:border-primary focus:outline-none"
            >
              <option value="focus">Focus Time</option>
              <option value="travel">Travel Time</option>
              <option value="buffer">Buffer Time</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Buffer Minutes
            </label>
            <input
              type="number"
              value={newRule.bufferMinutes}
              onChange={(e) => setNewRule({ ...newRule, bufferMinutes: parseInt(e.target.value) })}
              className="w-full px-3 py-2 bg-bg border border-primary/20 rounded-lg text-text-primary focus:border-primary focus:outline-none"
              min="0"
              max="120"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Start Time
            </label>
            <input
              type="time"
              value={newRule.startTime}
              onChange={(e) => setNewRule({ ...newRule, startTime: e.target.value })}
              className="w-full px-3 py-2 bg-bg border border-primary/20 rounded-lg text-text-primary focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              End Time
            </label>
            <input
              type="time"
              value={newRule.endTime}
              onChange={(e) => setNewRule({ ...newRule, endTime: e.target.value })}
              className="w-full px-3 py-2 bg-bg border border-primary/20 rounded-lg text-text-primary focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-text-secondary mb-2">
            Days of Week
          </label>
          <div className="flex flex-wrap gap-2">
            {DAYS_OF_WEEK.map((day, index) => (
              <button
                key={index}
                onClick={() => {
                  const currentDays = newRule.days || [];
                  const newDays = currentDays.includes(index)
                    ? currentDays.filter(d => d !== index)
                    : [...currentDays, index];
                  setNewRule({ ...newRule, days: newDays });
                }}
                className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                  (newRule.days || []).includes(index)
                    ? 'bg-primary text-bg'
                    : 'bg-primary/10 text-primary hover:bg-primary/20'
                }`}
              >
                {day.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>

        <PrimaryButton onClick={addRule}>
          <Plus className="w-4 h-4 mr-2" />
          Add Rule
        </PrimaryButton>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <PrimaryButton>
          <Save className="w-4 h-4 mr-2" />
          Save All Rules
        </PrimaryButton>
      </div>
    </div>
  );
}
