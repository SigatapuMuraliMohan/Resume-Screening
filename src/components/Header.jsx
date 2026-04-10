import React from 'react';
import { Zap, History, LayoutDashboard, Users } from 'lucide-react';

export default function Header({ view, setView, resumeCount }) {
  const tabs = [
    { id: 'analyze', label: 'Analyze', icon: LayoutDashboard },
    { id: 'ranking', label: `Ranking${resumeCount > 0 ? ` (${resumeCount})` : ''}`, icon: Users },
    { id: 'history', label: 'History', icon: History },
  ];

  return (
    <header style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-card)' }}
      className="sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--accent)' }}>
            <Zap size={16} color="#0e0c0a" fill="#0e0c0a" />
          </div>
          <span className="font-display text-lg" style={{ color: 'var(--text-primary)' }}>
            ResumeAI
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full font-mono"
            style={{ background: 'var(--bg-elevated)', color: 'var(--accent)', border: '1px solid var(--border-light)' }}>
            offline
          </span>
        </div>
        <nav className="flex gap-1">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setView(id)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
              style={{
                background: view === id ? 'var(--bg-elevated)' : 'transparent',
                color: view === id ? 'var(--text-primary)' : 'var(--text-secondary)',
                border: view === id ? '1px solid var(--border-light)' : '1px solid transparent',
              }}>
              <Icon size={14} />
              {label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}