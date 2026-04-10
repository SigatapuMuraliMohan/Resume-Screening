import React, { useEffect, useState } from 'react';
import { Clock, FileText, Trash2, RefreshCw } from 'lucide-react';
import { loadHistory, clearHistory } from '../utils/textAnalysis';

export default function HistoryPanel({ onRestore }) {
  const [history, setHistory] = useState([]);

  useEffect(() => { setHistory(loadHistory()); }, []);

  const handleClear = () => {
    clearHistory();
    setHistory([]);
  };

  const refresh = () => setHistory(loadHistory());

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }} className="pt-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-2xl" style={{ color: 'var(--text-primary)' }}>Analysis History</h2>
        <div className="flex gap-2">
          <button onClick={refresh}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all"
            style={{ color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
            <RefreshCw size={13} /> Refresh
          </button>
          {history.length > 0 && (
            <button onClick={handleClear}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all"
              style={{ color: '#FB7185', border: '1px solid rgba(251,113,133,0.3)', background: 'rgba(251,113,133,0.08)' }}>
              <Trash2 size={13} /> Clear All
            </button>
          )}
        </div>
      </div>

      {history.length === 0 ? (
        <div className="card p-16 text-center">
          <Clock size={32} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
          <p style={{ color: 'var(--text-muted)' }}>No past analyses yet. Run your first analysis to see it here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((entry, i) => {
            const pct = Math.round(entry.analysis?.score ?? 0);
            const color = pct >= 70 ? '#34D399' : pct >= 45 ? '#FBBF24' : '#FB7185';
            const matched = entry.analysis?.matchedSkills?.length ?? 0;
            const missing = entry.analysis?.missingSkills?.length ?? 0;
            return (
              <div key={entry.id ?? i}
                className="card p-5 flex items-center gap-4 cursor-pointer transition-all hover:border-[var(--border-light)] animate-fade-up"
                style={{ animationDelay: `${i * 0.04}s` }}
                onClick={() => onRestore && onRestore(entry)}>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'var(--bg-elevated)' }}>
                  <FileText size={15} style={{ color: 'var(--accent)' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                    {entry.filename}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {new Date(entry.timestamp).toLocaleString()} ·{' '}
                    <span style={{ color: '#34D399' }}>{matched} matched</span> ·{' '}
                    <span style={{ color: '#FB7185' }}>{missing} missing</span>
                  </p>
                  {entry.jobDescSnippet && (
                    <p className="text-xs mt-1 truncate" style={{ color: 'var(--text-muted)' }}>
                      JD: {entry.jobDescSnippet}
                    </p>
                  )}
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-display text-2xl" style={{ color }}>{pct}</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>score</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}