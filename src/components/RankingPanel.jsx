import React from 'react';
import { Trophy, ArrowLeft, CheckCircle2, XCircle, Shield } from 'lucide-react';

const MEDAL = ['🥇', '🥈', '🥉'];

export default function RankingPanel({ results, onReset, onViewDetail }) {
  if (!results || results.length === 0) return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }} className="pt-8 text-center">
      <Trophy size={32} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
      <p style={{ color: 'var(--text-muted)' }}>No rankings yet. Upload multiple resumes to compare them.</p>
    </div>
  );

  // Sort by score desc
  const ranked = [...results].sort((a, b) => b.analysis.score - a.analysis.score);

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto' }} className="pt-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-2xl" style={{ color: 'var(--text-primary)' }}>
          Candidate Rankings
        </h2>
        <button onClick={onReset}
          className="flex items-center gap-2 text-sm px-3 py-2 rounded-lg"
          style={{ color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
          <ArrowLeft size={13} /> New Analysis
        </button>
      </div>

      {/* Top 3 podium */}
      {ranked.length >= 2 && (
        <div className="grid grid-cols-3 gap-3 mb-6">
          {ranked.slice(0, 3).map((r, i) => {
            const pct = Math.round(r.analysis.score);
            const color = pct >= 70 ? '#34D399' : pct >= 45 ? '#FBBF24' : '#FB7185';
            return (
              <div key={i} className={`card p-5 text-center ${i === 0 ? 'border-[var(--accent)]' : ''}`}
                style={{ borderColor: i === 0 ? 'var(--accent)' : undefined, cursor: 'pointer' }}
                onClick={() => onViewDetail && onViewDetail(r)}>
                <div className="text-2xl mb-2">{MEDAL[i] || `#${i + 1}`}</div>
                <p className="font-display text-3xl mb-1" style={{ color }}>{pct}</p>
                <p className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                  {r.biasMode ? 'Candidate ' + (i + 1) : (r.resumeData?.name || r.filename)}
                </p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                  {r.analysis.matchedSkills.length} skills matched
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Full table */}
      <div className="card overflow-hidden">
        <div className="grid text-xs font-medium px-5 py-3"
          style={{
            gridTemplateColumns: '40px 1fr 80px 80px 80px 80px',
            color: 'var(--text-muted)',
            borderBottom: '1px solid var(--border)',
            letterSpacing: '0.08em',
          }}>
          <span>#</span>
          <span>CANDIDATE</span>
          <span className="text-right">SCORE</span>
          <span className="text-right">SKILLS</span>
          <span className="text-right">MISSING</span>
          <span className="text-right">QUALITY</span>
        </div>
        {ranked.map((r, i) => {
          const pct = Math.round(r.analysis.score);
          const color = pct >= 70 ? '#34D399' : pct >= 45 ? '#FBBF24' : '#FB7185';
          return (
            <div key={i}
              className="grid px-5 py-4 cursor-pointer transition-all"
              style={{
                gridTemplateColumns: '40px 1fr 80px 80px 80px 80px',
                borderBottom: i < ranked.length - 1 ? '1px solid var(--border)' : undefined,
                background: i === 0 ? 'rgba(212,168,83,0.04)' : undefined,
              }}
              onClick={() => onViewDetail && onViewDetail(r)}>
              <span className="font-mono text-sm" style={{ color: 'var(--text-muted)' }}>
                {MEDAL[i] || `${i + 1}`}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                  {r.biasMode ? `Candidate ${i + 1}` : (r.resumeData?.name || r.filename)}
                </p>
                <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{r.filename}</p>
                {r.biasMode && (
                  <span className="inline-flex items-center gap-1 text-xs mt-1"
                    style={{ color: 'var(--accent)' }}>
                    <Shield size={10} /> bias-free
                  </span>
                )}
              </div>
              <div className="text-right">
                <span className="font-display text-xl" style={{ color }}>{pct}</span>
              </div>
              <div className="text-right flex items-center justify-end gap-1">
                <CheckCircle2 size={12} style={{ color: '#34D399' }} />
                <span className="text-sm" style={{ color: '#34D399' }}>{r.analysis.matchedSkills.length}</span>
              </div>
              <div className="text-right flex items-center justify-end gap-1">
                <XCircle size={12} style={{ color: '#FB7185' }} />
                <span className="text-sm" style={{ color: '#FB7185' }}>{r.analysis.missingSkills.length}</span>
              </div>
              <div className="text-right">
                <span className="text-sm" style={{ color: '#a78bfa' }}>{r.analysis.qualityScore?.score}/10</span>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs mt-3 text-center" style={{ color: 'var(--text-muted)' }}>
        Click any row to view detailed analysis
      </p>
    </div>
  );
}