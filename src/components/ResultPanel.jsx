import React, { useEffect, useState } from 'react';
import {
  ArrowLeft, CheckCircle2, XCircle, MessageSquare,
  Star, User, GraduationCap, Briefcase, FolderOpen, Shield
} from 'lucide-react';

function ScoreRing({ score, size = 130, strokeWidth = 8 }) {
  const radius = (size / 2) - strokeWidth - 2;
  const circ = 2 * Math.PI * radius;
  const [offset, setOffset] = useState(circ);
  const pct = Math.min(100, Math.round(score));

  useEffect(() => { setTimeout(() => setOffset(circ * (1 - pct / 100)), 120); }, [score]);

  const color = pct >= 70 ? '#34D399' : pct >= 45 ? '#FBBF24' : '#FB7185';
  const cx = size / 2, cy = size / 2;

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={cx} cy={cy} r={radius} fill="none" stroke="var(--border-light)" strokeWidth={strokeWidth} />
        <circle cx={cx} cy={cy} r={radius} fill="none" stroke={color} strokeWidth={strokeWidth}
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" transform={`rotate(-90 ${cx} ${cy})`}
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)' }} />
        <text x={cx} y={cy - 6} textAnchor="middle" fill="var(--text-primary)"
          style={{ fontSize: 24, fontFamily: 'DM Serif Display', fontWeight: 700 }}>{pct}</text>
        <text x={cx} y={cy + 12} textAnchor="middle" fill="var(--text-muted)"
          style={{ fontSize: 10, fontFamily: 'DM Sans' }}>/ 100</text>
      </svg>
      <span className="text-xs font-medium mt-1" style={{ color, fontFamily: 'JetBrains Mono' }}>
        {pct >= 70 ? 'STRONG MATCH' : pct >= 45 ? 'PARTIAL MATCH' : 'WEAK MATCH'}
      </span>
    </div>
  );
}

function QualityBar({ score }) {
  const [width, setWidth] = useState(0);
  useEffect(() => { setTimeout(() => setWidth((score / 10) * 100), 200); }, [score]);
  const color = score >= 7 ? '#34D399' : score >= 5 ? '#FBBF24' : '#FB7185';
  return (
    <div>
      <div className="flex justify-between text-xs mb-1" style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono' }}>
        <span>Resume Quality</span><span style={{ color }}>{score}/10</span>
      </div>
      <div className="rounded-full h-2 overflow-hidden" style={{ background: 'var(--border-light)' }}>
        <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${width}%`, background: color }} />
      </div>
    </div>
  );
}

export default function ResultPanel({ result, onReset, onAddToRanking }) {
  const { filename, resumeData, jdData, analysis, biasMode } = result;
  const { score, matchedSkills, missingSkills, explanation, qualityScore, skillScore, experienceScore } = analysis;

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto' }}>
      {/* Top bar */}
      <div className="flex items-center justify-between mb-8 pt-4 flex-wrap gap-3">
        <button onClick={onReset}
          className="flex items-center gap-2 text-sm px-3 py-2 rounded-lg transition-all"
          style={{ color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
          <ArrowLeft size={14} /> New Analysis
        </button>
        <div className="flex items-center gap-2">
          {biasMode && (
            <span className="text-xs px-3 py-1 rounded-full flex items-center gap-1"
              style={{ background: 'rgba(212,168,83,0.15)', color: 'var(--accent)', border: '1px solid rgba(212,168,83,0.3)' }}>
              <Shield size={11} /> Bias-Free
            </span>
          )}
          <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>{filename}</span>
        </div>
      </div>

      {/* Score row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
        <div className="card p-5 flex flex-col items-center justify-center animate-fade-up stagger-1" style={{ minHeight: 160 }}>
          <p className="text-xs mb-3 font-medium tracking-widest" style={{ color: 'var(--text-muted)' }}>MATCH SCORE</p>
          <ScoreRing score={score} />
        </div>

        <StatCard label="SKILL MATCH" value={`${matchedSkills.length}/${jdData.skills.length}`}
          sub={`${skillScore}% skill coverage`} color="#34D399" delay="stagger-2" />
        <StatCard label="EXPERIENCE" value={`${analysis.candidateYears}yr`}
          sub={`${analysis.requiredYears > 0 ? `${analysis.requiredYears}yr required` : 'No req. specified'}`}
          color="#FBBF24" delay="stagger-3" />
        <StatCard label="QUALITY" value={`${qualityScore.score}/10`}
          sub="resume completeness" color="#a78bfa" delay="stagger-4" />
      </div>

      {/* Sub-scores bar */}
      <div className="card p-5 mb-5 animate-fade-up stagger-2">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <ScoreBar label="Skill Score" value={skillScore} color="#34D399" />
          <ScoreBar label="Experience Score" value={experienceScore} color="#FBBF24" />
        </div>
        <div className="mt-4">
          <QualityBar score={qualityScore.score} />
        </div>
      </div>

      {/* Candidate Info (hide name/edu in bias mode) */}
      {!biasMode && (
        <div className="card p-5 mb-5 animate-fade-up stagger-2">
          <p className="text-xs font-medium mb-4 tracking-widest" style={{ color: 'var(--text-muted)' }}>CANDIDATE OVERVIEW</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InfoItem icon={<User size={14} style={{ color: 'var(--accent)' }} />} label="Name" value={resumeData.name} />
            <InfoItem icon={<GraduationCap size={14} style={{ color: '#a78bfa' }} />} label="Education"
              value={resumeData.education.length > 0 ? resumeData.education[0] : 'Not detected'} />
            <InfoItem icon={<Briefcase size={14} style={{ color: '#34D399' }} />} label="Experience"
              value={analysis.candidateYears > 0 ? `~${analysis.candidateYears} year(s)` : 'Not specified'} />
          </div>
        </div>
      )}

      {/* Skills grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
        <SkillsPanel title="Matched Skills" skills={matchedSkills} type="matched"
          icon={<CheckCircle2 size={14} style={{ color: '#34D399' }} />} />
        <SkillsPanel title="Missing Skills" skills={missingSkills} type="missing"
          icon={<XCircle size={14} style={{ color: '#FB7185' }} />} />
      </div>

      {/* Projects */}
      {!biasMode && resumeData.projects.length > 0 && (
        <div className="card p-5 mb-5 animate-fade-up stagger-3">
          <div className="flex items-center gap-2 mb-3">
            <FolderOpen size={14} style={{ color: 'var(--accent)' }} />
            <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Projects Detected</p>
          </div>
          <ul className="space-y-1">
            {resumeData.projects.slice(0, 4).map((p, i) => (
              <li key={i} className="text-sm pl-3 truncate" style={{ color: 'var(--text-secondary)', borderLeft: '2px solid var(--border-light)' }}>{p}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Quality Suggestions */}
      {qualityScore.suggestions.length > 0 && (
        <div className="card p-5 mb-5 animate-fade-up stagger-4">
          <div className="flex items-center gap-2 mb-3">
            <Star size={14} style={{ color: '#FBBF24' }} />
            <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Resume Improvement Tips</p>
          </div>
          <ul className="space-y-2">
            {qualityScore.suggestions.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                <span style={{ color: '#FBBF24', fontSize: 10, marginTop: 5 }}>▶</span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Explanation */}
      <div className="card p-5 animate-fade-up stagger-5">
        <div className="flex items-center gap-2 mb-3">
          <MessageSquare size={14} style={{ color: 'var(--accent)' }} />
          <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>AI Verdict</p>
        </div>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-primary)', lineHeight: 1.8 }}>{explanation}</p>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, color, delay }) {
  return (
    <div className={`card p-5 animate-fade-up ${delay}`}>
      <p className="text-xs mb-2 tracking-widest" style={{ color: 'var(--text-muted)' }}>{label}</p>
      <p className="font-display text-3xl mb-1" style={{ color }}>{value}</p>
      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{sub}</p>
    </div>
  );
}

function InfoItem({ icon, label, value }) {
  return (
    <div className="card-elevated p-3">
      <div className="flex items-center gap-2 mb-1">{icon}<span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span></div>
      <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{value}</p>
    </div>
  );
}

function ScoreBar({ label, value, color }) {
  const [w, setW] = useState(0);
  useEffect(() => { setTimeout(() => setW(value), 200); }, [value]);
  return (
    <div>
      <div className="flex justify-between text-xs mb-1" style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono' }}>
        <span>{label}</span><span style={{ color }}>{value}%</span>
      </div>
      <div className="rounded-full h-2 overflow-hidden" style={{ background: 'var(--border-light)' }}>
        <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${w}%`, background: color }} />
      </div>
    </div>
  );
}

function SkillsPanel({ title, skills, type, icon }) {
  const cls = type === 'matched' ? 'skill-badge-matched' : 'skill-badge-missing';
  return (
    <div className="card p-5 animate-fade-up stagger-3">
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{title}</p>
        <span className="ml-auto text-xs font-mono px-2 py-0.5 rounded"
          style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)' }}>{skills.length}</span>
      </div>
      {skills.length > 0
        ? <div className="flex flex-wrap gap-2 max-h-44 overflow-y-auto pr-1">
            {skills.map((s, i) => <span key={i} className={cls}>{s}</span>)}
          </div>
        : <p className="text-sm" style={{ color: 'var(--text-muted)' }}>None detected.</p>
      }
    </div>
  );
}