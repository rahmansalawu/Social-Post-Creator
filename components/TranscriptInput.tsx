import React from 'react';
import { Spinner } from './Spinner';

interface TranscriptInputProps {
  transcript: string;
  setTranscript: (value: string) => void;
  onAnalyze: () => void;
  isLoading: boolean;
}

const TranscriptInput: React.FC<TranscriptInputProps> = ({ transcript, setTranscript, onAnalyze, isLoading }) => {
  return (
    <div className="bg-slate-800 p-6 rounded-lg shadow-lg flex flex-col h-full">
      <h2 className="text-2xl font-bold mb-4 text-cyan-400">1. Paste Transcript</h2>
      <p className="text-slate-400 mb-4">
        Enter the full text from your interview, podcast, or document below. The AI will process it to identify speakers, topics, and opinions.
      </p>
      <div className="flex-grow flex flex-col">
        <textarea
          className="w-full flex-grow p-4 bg-slate-900 border-2 border-slate-700 rounded-md text-slate-300 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-300 min-h-[300px] md:min-h-[400px] lg:min-h-[500px] resize-y"
          placeholder="Start pasting your transcript here..."
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          disabled={isLoading}
        />
      </div>
      <button
        onClick={onAnalyze}
        disabled={isLoading}
        className="mt-6 w-full flex items-center justify-center bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-cyan-500/50 hover:shadow-lg"
      >
        {isLoading ? (
          <>
            <Spinner />
            Synthesizing...
          </>
        ) : (
          'Synthesize Content'
        )}
      </button>
    </div>
  );
};

export default TranscriptInput;