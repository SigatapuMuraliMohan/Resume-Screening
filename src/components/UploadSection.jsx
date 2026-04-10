import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { FileText, Upload, Loader2, AlertCircle, X, Eye, EyeOff, Plus } from 'lucide-react';
import { extractTextFromPDF, parseResumeText } from '../utils/pdfParser';
import { parseJobDescription, analyzeMatch, saveToHistory } from '../utils/textAnalysis';

export default function UploadSection({ onResult, onAddToRanking }) {
  const [files, setFiles] = useState([]);          // [{file, name}]
  const [jobDesc, setJobDesc] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('');
  const [error, setError] = useState('');
  const [biasMode, setBiasMode] = useState(false);

  const onDrop = useCallback((accepted) => {
    const pdfs = accepted.filter(f => f.name.toLowerCase().endsWith('.pdf'));
    setFiles(prev => {
      const existing = new Set(prev.map(p => p.name));
      const fresh = pdfs.filter(f => !existing.has(f.name)).map(f => ({ file: f, name: f.name }));
      return [...prev, ...fresh];
    });
    setError('');
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: true,
  });

  const removeFile = (name) => setFiles(prev => prev.filter(f => f.name !== name));

  const handleAnalyze = async () => {
    if (files.length === 0 || !jobDesc.trim()) return;
    setLoading(true);
    setError('');

    try {
      const jdData = parseJobDescription(jobDesc);
      const results = [];

      for (let i = 0; i < files.length; i++) {
        const { file, name } = files[i];
        setLoadingMsg(`Parsing ${name} (${i + 1}/${files.length})…`);
        const rawText = await extractTextFromPDF(file);
        const resumeData = parseResumeText(rawText);
        const analysis = analyzeMatch(resumeData, jdData, biasMode);

        const entry = {
          filename: name,
          resumeData,
          jdData,
          analysis,
          biasMode,
          jobDescSnippet: jobDesc.slice(0, 200),
          timestamp: new Date().toISOString(),
        };
        saveToHistory(entry);
        results.push(entry);
      }

      if (results.length === 1) {
        onResult(results[0]);
      } else {
        onAddToRanking(results);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to parse PDF. Make sure it contains selectable text (not a scanned image).');
    } finally {
      setLoading(false);
      setLoadingMsg('');
    }
  };

  return (
    <div className="animate-fade-up" style={{ maxWidth: '780px', margin: '0 auto' }}>
      {/* Hero */}
      <div className="text-center mb-12 pt-8">
        <h1 className="font-display text-5xl mb-4" style={{ color: 'var(--text-primary)', lineHeight: 1.1 }}>
          Screen Resumes<br />
          <em style={{ color: 'var(--accent)' }}>Intelligently.</em>
        </h1>
        <p className="text-base" style={{ color: 'var(--text-secondary)', maxWidth: 420, margin: '0 auto' }}>
          Upload PDF resumes, paste a job description — get real NLP scoring, skill gap analysis, and rankings. Runs 100% in your browser.
        </p>
      </div>

      {/* Bias-Free Toggle */}
      <div className="flex items-center justify-end mb-4">
        <button
          onClick={() => setBiasMode(b => !b)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
          style={{
            background: biasMode ? 'rgba(212,168,83,0.15)' : 'var(--bg-elevated)',
            border: `1px solid ${biasMode ? 'var(--accent)' : 'var(--border-light)'}`,
            color: biasMode ? 'var(--accent)' : 'var(--text-secondary)',
          }}>
          {biasMode ? <EyeOff size={14} /> : <Eye size={14} />}
          Bias-Free Mode {biasMode ? 'ON' : 'OFF'}
        </button>
      </div>
      {biasMode && (
        <div className="rounded-xl p-3 mb-4 text-sm"
          style={{ background: 'rgba(212,168,83,0.1)', border: '1px solid rgba(212,168,83,0.3)', color: 'var(--accent)' }}>
          Bias-Free Mode: Name and education will be hidden in results. Only skills and experience are shown.
        </div>
      )}

      {/* Upload Card */}
      <div className="card p-8 mb-6">
        <label className="block text-sm font-medium mb-3" style={{ color: 'var(--text-secondary)' }}>
          01 — RESUME FILES (PDF · multiple allowed)
        </label>

        <div {...getRootProps()}
          className="rounded-xl p-8 text-center cursor-pointer transition-all"
          style={{
            border: `2px dashed ${isDragActive ? 'var(--accent)' : 'var(--border-light)'}`,
            background: isDragActive ? 'var(--accent-glow)' : 'var(--bg)',
          }}>
          <input {...getInputProps()} />
          <Upload size={26} className="mx-auto mb-2" style={{ color: isDragActive ? 'var(--accent)' : 'var(--text-muted)' }} />
          <p className="font-medium text-sm" style={{ color: isDragActive ? 'var(--accent)' : 'var(--text-secondary)' }}>
            {isDragActive ? 'Drop PDFs here' : 'Drag & drop PDF resumes here, or click to browse'}
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Multiple files supported for ranking</p>
        </div>

        {files.length > 0 && (
          <div className="mt-4 space-y-2">
            {files.map(({ name, file }) => (
              <div key={name} className="card-elevated p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(212,168,83,0.15)' }}>
                    <FileText size={14} style={{ color: 'var(--accent)' }} />
                  </div>
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{name}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
                <button onClick={() => removeFile(name)} style={{ color: 'var(--text-muted)' }}>
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* JD Input */}
      <div className="card p-8 mb-6">
        <label className="block text-sm font-medium mb-3" style={{ color: 'var(--text-secondary)' }}>
          02 — JOB DESCRIPTION
        </label>
        <textarea
          value={jobDesc}
          onChange={e => setJobDesc(e.target.value)}
          placeholder="Paste the full job description here — required skills, responsibilities, qualifications…"
          rows={8}
          className="w-full rounded-xl px-4 py-3 text-sm resize-none outline-none transition-all"
          style={{
            background: 'var(--bg)',
            border: `1px solid ${jobDesc ? 'var(--border-light)' : 'var(--border)'}`,
            color: 'var(--text-primary)',
            fontFamily: 'DM Sans, sans-serif',
            lineHeight: 1.6,
          }}
        />
        <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>{jobDesc.length} characters</p>
      </div>

      {error && (
        <div className="rounded-xl p-4 mb-6 flex items-start gap-3"
          style={{ background: 'rgba(251,113,133,0.1)', border: '1px solid rgba(251,113,133,0.3)' }}>
          <AlertCircle size={16} className="mt-0.5 flex-shrink-0" style={{ color: '#FB7185' }} />
          <p className="text-sm" style={{ color: '#FB7185' }}>{error}</p>
        </div>
      )}

      <button
        className="btn-primary w-full py-4 text-base flex items-center justify-center gap-3"
        disabled={files.length === 0 || !jobDesc.trim() || loading}
        onClick={handleAnalyze}>
        {loading ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            {loadingMsg || 'Processing…'}
          </>
        ) : (
          <>
            <Plus size={18} />
            {files.length > 1 ? `Analyze & Rank ${files.length} Resumes` : 'Analyze Resume'}
          </>
        )}
      </button>
    </div>
  );
}