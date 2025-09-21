import React from 'react';
import { HistoryItem, AnalysisResult } from '../types';

interface HistoryListProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  activeResult: AnalysisResult | null;
}

const HistoryList: React.FC<HistoryListProps> = ({ history, onSelect, onDelete, activeResult }) => {
  if (history.length === 0) {
    return null;
  }

  const isActive = (item: HistoryItem) => {
    return activeResult === item.result;
  };

  return (
    <div className="bg-slate-800 p-6 rounded-lg shadow-lg mt-8">
      <h2 className="text-2xl font-bold mb-4 text-cyan-400">History</h2>
      <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
        {history.map((item) => (
          <div
            key={item.id}
            className={`flex justify-between items-center p-3 rounded-md transition-colors duration-200 cursor-pointer ${
              isActive(item) ? 'bg-cyan-900/50 ring-2 ring-cyan-500' : 'bg-slate-900 hover:bg-slate-700'
            }`}
          >
            <div onClick={() => onSelect(item)} className="flex-grow">
              <p className="font-semibold text-slate-200">{item.timestamp}</p>
              <p className="text-sm text-slate-400 truncate">{item.summary}</p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(item.id);
              }}
              className="ml-4 p-2 rounded-full hover:bg-red-500/20 text-slate-500 hover:text-red-400 transition-colors"
              aria-label="Delete history item"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryList;
