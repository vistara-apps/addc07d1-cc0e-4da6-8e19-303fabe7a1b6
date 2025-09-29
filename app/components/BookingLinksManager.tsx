'use client';

import { useState } from 'react';
import { Link, Plus, Copy, Edit, Trash2, ExternalLink } from 'lucide-react';
import { PrimaryButton } from './ui/PrimaryButton';

interface BookingLink {
  id: string;
  name: string;
  meetingType: string;
  duration: number;
  bufferMinutes: number;
  url: string;
  createdAt: Date;
  isActive: boolean;
}

const mockLinks: BookingLink[] = [
  {
    id: '1',
    name: '15 min Intro Call',
    meetingType: 'Introduction',
    duration: 15,
    bufferMinutes: 5,
    url: 'https://chronosync.ai/book/alice-intro',
    createdAt: new Date(2024, 8, 25),
    isActive: true
  },
  {
    id: '2',
    name: '30 min Project Sync',
    meetingType: 'Project Discussion',
    duration: 30,
    bufferMinutes: 10,
    url: 'https://chronosync.ai/book/alice-project',
    createdAt: new Date(2024, 8, 20),
    isActive: true
  }
];

export function BookingLinksManager() {
  const [links, setLinks] = useState<BookingLink[]>(mockLinks);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newLink, setNewLink] = useState({
    name: '',
    meetingType: '',
    duration: 30,
    bufferMinutes: 15
  });

  const createLink = () => {
    if (newLink.name && newLink.meetingType) {
      const link: BookingLink = {
        id: Date.now().toString(),
        name: newLink.name,
        meetingType: newLink.meetingType,
        duration: newLink.duration,
        bufferMinutes: newLink.bufferMinutes,
        url: `https://chronosync.ai/book/${newLink.name.toLowerCase().replace(/\s+/g, '-')}`,
        createdAt: new Date(),
        isActive: true
      };
      setLinks([...links, link]);
      setNewLink({
        name: '',
        meetingType: '',
        duration: 30,
        bufferMinutes: 15
      });
      setShowCreateForm(false);
    }
  };

  const copyToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    // In a real app, you'd show a toast notification here
  };

  const toggleLinkStatus = (id: string) => {
    setLinks(links.map(link =>
      link.id === id ? { ...link, isActive: !link.isActive } : link
    ));
  };

  const deleteLink = (id: string) => {
    setLinks(links.filter(link => link.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-text-primary">Booking Links</h2>
          <p className="text-text-secondary">Create and manage personalized scheduling links</p>
        </div>
        <PrimaryButton onClick={() => setShowCreateForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create Link
        </PrimaryButton>
      </div>

      {/* Create Link Form */}
      {showCreateForm && (
        <div className="bg-surface rounded-lg p-6 border border-primary/20">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Create New Booking Link</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Link Name
              </label>
              <input
                type="text"
                value={newLink.name}
                onChange={(e) => setNewLink({ ...newLink, name: e.target.value })}
                placeholder="e.g., 15 min Intro Call"
                className="w-full px-3 py-2 bg-bg border border-primary/20 rounded-lg text-text-primary focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Meeting Type
              </label>
              <input
                type="text"
                value={newLink.meetingType}
                onChange={(e) => setNewLink({ ...newLink, meetingType: e.target.value })}
                placeholder="e.g., Introduction, Consultation"
                className="w-full px-3 py-2 bg-bg border border-primary/20 rounded-lg text-text-primary focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Duration (minutes)
              </label>
              <input
                type="number"
                value={newLink.duration}
                onChange={(e) => setNewLink({ ...newLink, duration: parseInt(e.target.value) })}
                className="w-full px-3 py-2 bg-bg border border-primary/20 rounded-lg text-text-primary focus:border-primary focus:outline-none"
                min="15"
                max="240"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Buffer Time (minutes)
              </label>
              <input
                type="number"
                value={newLink.bufferMinutes}
                onChange={(e) => setNewLink({ ...newLink, bufferMinutes: parseInt(e.target.value) })}
                className="w-full px-3 py-2 bg-bg border border-primary/20 rounded-lg text-text-primary focus:border-primary focus:outline-none"
                min="0"
                max="60"
              />
            </div>
          </div>

          <div className="flex space-x-3">
            <PrimaryButton onClick={createLink}>
              Create Link
            </PrimaryButton>
            <button
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2 text-text-secondary hover:text-text-primary transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Links List */}
      <div className="space-y-4">
        {links.map((link) => (
          <div key={link.id} className="bg-surface rounded-lg p-4 border border-primary/20">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${link.isActive ? 'bg-accent' : 'bg-gray-500'}`} />
                <div>
                  <h3 className="font-medium text-text-primary">{link.name}</h3>
                  <p className="text-sm text-text-secondary">{link.meetingType}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => toggleLinkStatus(link.id)}
                  className={`px-3 py-1 text-xs rounded-full transition-colors ${
                    link.isActive
                      ? 'bg-accent/10 text-accent'
                      : 'bg-gray-500/10 text-gray-500'
                  }`}
                >
                  {link.isActive ? 'Active' : 'Inactive'}
                </button>
                <button className="p-1 text-text-secondary hover:text-text-primary transition-colors">
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => deleteLink(link.id)}
                  className="p-1 text-text-secondary hover:text-accent transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
              <div>
                <span className="text-sm text-text-secondary">Duration:</span>
                <span className="ml-2 text-sm text-text-primary">{link.duration} minutes</span>
              </div>
              <div>
                <span className="text-sm text-text-secondary">Buffer:</span>
                <span className="ml-2 text-sm text-text-primary">{link.bufferMinutes} minutes</span>
              </div>
              <div>
                <span className="text-sm text-text-secondary">Created:</span>
                <span className="ml-2 text-sm text-text-primary">
                  {link.createdAt.toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between bg-bg rounded-lg p-3">
              <div className="flex items-center space-x-2 flex-1 min-w-0">
                <Link className="w-4 h-4 text-text-secondary flex-shrink-0" />
                <span className="text-sm text-text-primary truncate">{link.url}</span>
              </div>
              <div className="flex items-center space-x-2 ml-4">
                <button
                  onClick={() => copyToClipboard(link.url)}
                  className="p-1 text-text-secondary hover:text-text-primary transition-colors"
                  title="Copy link"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 text-text-secondary hover:text-text-primary transition-colors"
                  title="Open link"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        ))}

        {links.length === 0 && (
          <div className="text-center py-12">
            <Link className="w-12 h-12 text-text-secondary mx-auto mb-4" />
            <h3 className="text-lg font-medium text-text-primary mb-2">No booking links yet</h3>
            <p className="text-text-secondary mb-4">
              Create your first personalized booking link to get started
            </p>
            <PrimaryButton onClick={() => setShowCreateForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Link
            </PrimaryButton>
          </div>
        )}
      </div>
    </div>
  );
}
