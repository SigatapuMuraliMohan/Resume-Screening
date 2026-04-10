
import React, { useState } from 'react';
import Header from './components/Header';
import UploadSection from './components/UploadSection';

// import ResultsDashboard from './components/ResultsDashboard';
import ResultPanel from './components/ResultPanel';
import HistoryPanel from './components/HistoryPanel';
import RankingPanel from './components/RankingPanel';

export default function App() {
  const [view, setView] = useState('analyze');       // 'analyze' | 'ranking' | 'history'
  const [singleResult, setSingleResult] = useState(null);
  const [rankingResults, setRankingResults] = useState([]);
  const [detailResult, setDetailResult] = useState(null); // viewing one from ranking/history

  // Single resume analyzed
  const handleSingleResult = (result) => {
    setSingleResult(result);
  };

  // Multiple resumes → go to ranking tab
  const handleAddToRanking = (results) => {
    setRankingResults(results);
    setView('ranking');
  };

  // View detail from ranking or history
  const handleViewDetail = (result) => {
    setDetailResult(result);
    setSingleResult(result);
    setView('analyze');
  };

  const handleReset = () => {
    setSingleResult(null);
    setDetailResult(null);
  };

  return (
    <div className="noise-overlay min-h-screen" style={{ background: 'var(--bg)' }}>
      <Header
        view={view}
        setView={(v) => { setView(v); if (v === 'analyze') setSingleResult(null); }}
        resumeCount={rankingResults.length}
      />

      <main className="max-w-6xl mx-auto px-6 pb-20 pt-8">
        {view === 'analyze' && (
          singleResult
            ? <ResultPanel
                result={singleResult}
                onReset={handleReset}
              />
            : <UploadSection
                onResult={handleSingleResult}
                onAddToRanking={handleAddToRanking}
              />
        )}

        {view === 'ranking' && (
          <RankingPanel
            results={rankingResults}
            onReset={() => { setRankingResults([]); setView('analyze'); }}
            onViewDetail={handleViewDetail}
          />
        )}

        {view === 'history' && (
          <HistoryPanel onRestore={handleViewDetail} />
        )}
      </main>
    </div>
  );
}