import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, XCircle, MessageSquare, Award } from 'lucide-react';

function ScoreRing({ score }) {
  const pct = Math.round(score * 100);
  const radius = 52;
  const circ = 2 * Math.PI * radius;
  const [offset, setOffset] = useState(circ);

  useEffect(() => {
    setTimeout(() => setOffset(circ * (1 - score)), 100);
  }, [score]);

  const color = pct >= 70 ? '#34D399' : pct >= 45 ? '#FBBF24' : '#FB7185';

  return (
    <div className="flex flex-col items-center justify-center">
      <svg width="130" height="130" viewBox="0 0 130 130">
        <circle cx="65" cy="65" r={radius} fill="none" stroke="var(--border-light)" strokeWidth="8" />
        <circle cx="65" cy="65" r={radius} fill="none" stroke={color} strokeWidth="8"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" transform="rotate(-90 65 65)"
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)' }} />
        <text x="65" y="58" textAnchor="middle" fill="var(--text-primary)"
          style={{ fontSize: 26, fontFamily: 'DM Serif Display', fontWeight: 700 }}>{pct}</text>
        <text x="65" y="74" textAnchor="middle" fill="var(--text-muted)"
          style={{ fontSize: 11, fontFamily: 'DM Sans' }}>/ 100</text>
      </svg>
      <span className="text-xs font-medium mt-1" style={{
        color,
        fontFamily: 'JetBrains Mono'
      }}>
        {pct >= 70 ? 'STRONG MATCH' : pct >= 45 ? 'PARTIAL MATCH' : 'WEAK MATCH'}
      </span>
    </div>
  );
}

export default function ResultsDashboard({ result, onReset }) {
  const { score, matched_skills, missing_skills, explanation, resumeFilename, createdAt } = result;

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      {/* Top bar */}
      <div className="flex items-center justify-between mb-8 pt-4">
        <button onClick={onReset}
          className="flex items-center gap-2 text-sm transition-colors px-3 py-2 rounded-lg"
          style={{ color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
          <ArrowLeft size={14} />
          New Analysis
        </button>
        <div className="text-right">
          <p className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono' }}>
            {resumeFilename}
          </p>
        </div>
      </div>

      {/* Score + stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* Score Card */}
        <div className="card p-6 flex flex-col items-center justify-center animate-fade-up stagger-1" style={{ minHeight: 180 }}>
          <p className="text-xs mb-4 font-medium" style={{ color: 'var(--text-muted)', letterSpacing: '0.1em' }}>
            COMPATIBILITY SCORE
          </p>
          <ScoreRing score={score} />
        </div>

        {/* Matched */}
        <div className="card p-6 animate-fade-up stagger-2">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 size={16} style={{ color: '#34D399' }} />
            <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Matched Skills</p>
          </div>
          <p className="font-display text-4xl mb-1" style={{ color: '#34D399' }}>
            {matched_skills?.length ?? 0}
          </p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>skills found in resume</p>
        </div>

        {/* Missing */}
        <div className="card p-6 animate-fade-up stagger-3">
          <div className="flex items-center gap-2 mb-3">
            <XCircle size={16} style={{ color: '#FB7185' }} />
            <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Missing Skills</p>
          </div>
          <p className="font-display text-4xl mb-1" style={{ color: '#FB7185' }}>
            {missing_skills?.length ?? 0}
          </p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>skill gaps detected</p>
        </div>
      </div>

      {/* Skills Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <SkillsPanel title="Matched Skills" skills={matched_skills} type="matched" icon={<CheckCircle2 size={15} style={{ color: '#34D399' }} />} />
        <SkillsPanel title="Missing Skills" skills={missing_skills} type="missing" icon={<XCircle size={15} style={{ color: '#FB7185' }} />} />
      </div>

      {/* Explanation */}
      <div className="card p-6 animate-fade-up stagger-4">
        <div className="flex items-center gap-2 mb-4">
          <MessageSquare size={15} style={{ color: 'var(--accent)' }} />
          <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>AI Explanation</p>
        </div>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-primary)', lineHeight: 1.8 }}>
          {explanation}
        </p>
      </div>
    </div>
  );
}

function SkillsPanel({ title, skills, type, icon }) {
  const badgeClass = type === 'matched' ? 'skill-badge-matched' : 'skill-badge-missing';
  return (
    <div className="card p-6 animate-fade-up stagger-4">
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{title}</p>
        <span className="ml-auto text-xs font-mono px-2 py-0.5 rounded-md"
          style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)' }}>
          {skills?.length ?? 0}
        </span>
      </div>
      {skills && skills.length > 0 ? (
        <div className="flex flex-wrap gap-2 max-h-52 overflow-y-auto pr-1">
          {skills.map((s, i) => (
            <span key={i} className={badgeClass}>{s}</span>
          ))}
        </div>
      ) : (
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>None detected.</p>
      )}
    </div>
  );
}