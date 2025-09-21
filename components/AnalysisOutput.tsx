import React from 'react';
import { AnalysisResult, Opinion } from '../types';
import TopicAccordion from './TopicAccordion';
import { Spinner } from './Spinner';

interface AnalysisOutputProps {
  analysisResult: AnalysisResult | null;
  isLoading: boolean;
  error: string | null;
  onGoToSocialCreator: (opinion: Opinion, topic: string) => void;
}

const AnalysisOutput: React.FC<AnalysisOutputProps> = ({ analysisResult, isLoading, error, onGoToSocialCreator }) => {
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center text-center text-slate-400 h-full">
          <Spinner />
          <p className="mt-4 text-lg">AI is analyzing the transcript...</p>
          <p className="text-sm">This may take a moment for longer content.</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center text-center text-red-400 bg-red-900/50 p-4 rounded-lg h-full">
          <p><strong>Error:</strong> {error}</p>
        </div>
      );
    }

    if (!analysisResult) {
      return (
        <div className="flex items-center justify-center text-center text-slate-500 h-full">
          <p>Your content synthesis will appear here once analysis is complete, or select an item from the history.</p>
        </div>
      );
    }

    return (
      <div>
        <h3 className="text-xl font-bold text-cyan-400 mb-2">Summary</h3>
        <p className="text-slate-300 mb-6 bg-slate-900/50 p-4 rounded-md">{analysisResult.summary}</p>
        
        <div className="mb-6">
            <h3 className="text-xl font-bold text-cyan-400 mb-2">Key Insights</h3>
            <div className="bg-slate-900/50 p-4 rounded-md">
                <p className="text-slate-300"><strong className="text-cyan-400">{analysisResult.speakerCount}</strong> unique speaker(s) identified.</p>
            </div>
        </div>

        <h3 className="text-xl font-bold text-cyan-400 mb-4">Topics Discussed</h3>
        <div className="space-y-4">
          {analysisResult.topics.map((topic, index) => (
            <TopicAccordion 
              key={index} 
              topic={topic.topic} 
              opinions={topic.opinions}
              onGoToSocialCreator={(opinion) => onGoToSocialCreator(opinion, topic.topic)}
            />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="flex-grow bg-slate-900 border-2 border-slate-700 rounded-md p-4 overflow-y-auto min-h-[400px] lg:min-h-[500px]">
      {renderContent()}
    </div>
  );
};

export default AnalysisOutput;
