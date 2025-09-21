import React, { useState } from 'react';
import { Opinion } from '../types';

interface TopicAccordionProps {
  topic: string;
  opinions: Opinion[];
  onGoToSocialCreator: (opinion: Opinion) => void;
}

interface ActionButtonProps {
    onClick: () => void;
    children: React.ReactNode;
    ariaLabel: string;
}

const ActionButton: React.FC<ActionButtonProps> = ({ onClick, children, ariaLabel }) => (
    <button onClick={onClick} aria-label={ariaLabel} className="p-1.5 rounded-md bg-slate-600 hover:bg-slate-500 transition-colors">
        {children}
    </button>
);

const TopicAccordion: React.FC<TopicAccordionProps> = ({ topic, opinions, onGoToSocialCreator }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = (textToCopy: string, index: number) => {
      navigator.clipboard.writeText(textToCopy);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="bg-slate-900/70 rounded-lg overflow-hidden border border-slate-700">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center p-4 text-left font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
      >
        <span>{topic}</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={`h-5 w-5 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isOpen && (
        <div className="p-4 border-t border-slate-700 space-y-4">
          {opinions.map((opinion, index) => (
            <div key={index} className="bg-slate-800 p-4 rounded-md relative">
              <p className="text-cyan-400 font-bold mb-1">{opinion.speaker}</p>
              <blockquote className="text-slate-300 border-l-4 border-cyan-500 pl-4 pr-16">
                {opinion.statement}
              </blockquote>
              <div className="absolute top-2 right-2 flex space-x-2">
                 <ActionButton onClick={() => onGoToSocialCreator(opinion)} ariaLabel="Create social post">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                 </ActionButton>
                 <ActionButton onClick={() => handleCopy(`"${opinion.statement}" - ${opinion.speaker} on ${topic}`, index)} ariaLabel="Copy quote">
                    {copiedIndex === index ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                    )}
                 </ActionButton>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TopicAccordion;