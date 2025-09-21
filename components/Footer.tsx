
import React from 'react';

export const Footer: React.FC = () => (
  <footer className="bg-slate-800/50 mt-8">
    <div className="container mx-auto px-4 md:px-8 py-4 text-center text-slate-500">
      <p>&copy; {new Date().getFullYear()} Transcript Synthesizer AI. All rights reserved.</p>
    </div>
  </footer>
);
