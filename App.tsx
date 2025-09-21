import React, { useState, useEffect } from 'react';
import TranscriptInput from './components/TranscriptInput';
import AnalysisOutput from './components/AnalysisOutput';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { AnalysisResult, HistoryItem, Opinion } from './types';
import { analyzeTranscript } from './services/geminiService';
import HistoryList from './components/HistoryList';
import SocialPostCreator from './components/SocialPostCreator';

function App() {
  const [transcript, setTranscript] = useState('');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeAnalysis, setActiveAnalysis] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [view, setView] = useState<'analysis' | 'social_creator'>('analysis');
  const [socialPostData, setSocialPostData] = useState<{ opinion: Opinion; topic: string } | null>(null);

  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem('analysisHistory');
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (e) {
      console.error("Failed to load history from localStorage", e);
      setHistory([]);
    }
  }, []);

  const saveHistory = (newHistory: HistoryItem[]) => {
    setHistory(newHistory);
    localStorage.setItem('analysisHistory', JSON.stringify(newHistory));
  };

  const handleAnalyze = async () => {
    if (!transcript.trim()) {
      setError('Please paste a transcript before analyzing.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setActiveAnalysis(null);
    setView('analysis');

    try {
      const result = await analyzeTranscript(transcript);
      const newItem: HistoryItem = {
        id: new Date().toISOString(),
        timestamp: new Date().toLocaleString(),
        summary: result.summary.substring(0, 100) + '...',
        result: result,
      };
      saveHistory([newItem, ...history]);
      setActiveAnalysis(result);
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'An unknown error occurred during analysis.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectHistory = (item: HistoryItem) => {
    setActiveAnalysis(item.result);
    setError(null);
    setView('analysis');
  };

  const handleDeleteHistory = (idToDelete: string) => {
    const newHistory = history.filter(item => item.id !== idToDelete);
    saveHistory(newHistory);
    if (activeAnalysis === history.find(item => item.id === idToDelete)?.result) {
        setActiveAnalysis(null);
    }
  };
  
  const handleGoToSocialCreator = (opinion: Opinion, topic: string) => {
      setSocialPostData({ opinion, topic });
      setView('social_creator');
  };

  return (
    <div className="bg-slate-900 text-white min-h-screen font-sans">
      <Header />
      <main className="container mx-auto px-4 md:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Input Panel (First in DOM order for mobile) */}
          <div className="lg:col-start-1">
            <TranscriptInput
              transcript={transcript}
              setTranscript={setTranscript}
              onAnalyze={handleAnalyze}
              isLoading={isLoading}
            />
          </div>
          
          {/* Output Panel (Second in DOM order for mobile) */}
          <div className="bg-slate-800 p-6 rounded-lg shadow-lg flex flex-col h-full lg:row-span-2 lg:col-start-2 lg:row-start-1">
            {view === 'analysis' && (
               <>
                <h2 className="text-2xl font-bold mb-4 text-cyan-400">2. Synthesized Content</h2>
                <AnalysisOutput
                    analysisResult={activeAnalysis}
                    isLoading={isLoading}
                    error={error}
                    onGoToSocialCreator={handleGoToSocialCreator}
                />
               </>
            )}
            {view === 'social_creator' && socialPostData && (
                 <>
                    <h2 className="text-2xl font-bold mb-4 text-cyan-400">3. Create Social Post</h2>
                    <SocialPostCreator 
                        opinion={socialPostData.opinion}
                        topic={socialPostData.topic}
                        onBack={() => setView('analysis')}
                    />
                 </>
            )}
          </div>
          
          {/* History Panel (Third in DOM order for mobile) */}
          <div className="lg:col-start-1">
            <HistoryList 
              history={history}
              onSelect={handleSelectHistory}
              onDelete={handleDeleteHistory}
              activeResult={activeAnalysis}
            />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default App;