
import React from 'react';

export const Header: React.FC = () => (
  <header className="bg-slate-800/50 backdrop-blur-sm shadow-md sticky top-0 z-10">
    <div className="container mx-auto px-4 md:px-8 py-4">
      <div className="text-center">
        <h1 className="text-3xl md:text-4xl font-extrabold">
          <span className="text-white">Transcript </span>
          <span className="text-cyan-400">Synthesizer AI</span>
        </h1>
        <p className="mt-2 text-slate-400">
          Turn long-form content into social-ready insights instantly.
        </p>
      </div>
    </div>
  </header>
);
