import React, { useState, useRef } from 'react';
import { Opinion } from '../types';
import { generateSocialImage, editSocialImage } from '../services/geminiService';
import { Spinner } from './Spinner';

interface SocialPostCreatorProps {
  opinion: Opinion;
  topic: string;
  onBack: () => void;
}

const SocialPostCreator: React.FC<SocialPostCreatorProps> = ({ opinion, topic, onBack }) => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetState = () => {
    setImageFile(null);
    setImagePreview(null);
    setGeneratedImage(null);
    setIsLoading(false);
    setError(null);
    setEditPrompt('');
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      resetState();
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleGenerate = async () => {
    if (!imageFile) {
        setError("Please upload an image first.");
        return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
        const result = await generateSocialImage(imageFile, opinion, topic);
        setGeneratedImage(result);
    } catch (e: any) {
        setError(e.message || "Failed to generate image.");
    } finally {
        setIsLoading(false);
    }
  };

  const handleEdit = async () => {
    if (!generatedImage || !editPrompt.trim()) {
        setError("Cannot edit without a generated image and an instruction.");
        return;
    }
    setIsLoading(true);
    setError(null);

    try {
        const result = await editSocialImage(generatedImage, editPrompt);
        setGeneratedImage(result);
        setEditPrompt(''); // Clear prompt after successful edit
    } catch (e: any) {
        setError(e.message || "Failed to edit image.");
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex-grow bg-slate-900 border-2 border-slate-700 rounded-md p-4 overflow-y-auto min-h-[400px] lg:min-h-[500px] flex flex-col">
        <button onClick={onBack} className="flex items-center space-x-2 text-cyan-400 hover:text-cyan-300 mb-4 self-start">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 17l-5-5m0 0l5-5m-5 5h12" />
            </svg>
            <span>Back to Analysis</span>
        </button>

      <div className="bg-slate-800 p-4 rounded-md mb-4">
        <p className="text-cyan-400 font-bold">{opinion.speaker} on "{topic}"</p>
        <blockquote className="text-slate-300 border-l-4 border-cyan-500 pl-4 mt-1">
          {opinion.statement}
        </blockquote>
      </div>

      <div className="flex-grow flex flex-col items-center justify-center">
        <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
        
        {generatedImage && !isLoading ? (
            <div className="w-full text-center">
                <img src={generatedImage} alt="Generated social post" className="max-w-full max-h-80 rounded-lg mx-auto shadow-lg" />
            </div>
        ) : isLoading ? (
             <div className="text-center">
                <Spinner />
                <p className="mt-2 text-slate-400">{generatedImage ? 'Applying your edit...' : 'Generating your post...'} this can take a minute.</p>
             </div>
        ) : (
            <div 
                onClick={() => fileInputRef.current?.click()} 
                className="w-full h-64 border-4 border-dashed border-slate-600 rounded-lg flex flex-col items-center justify-center text-center text-slate-500 hover:border-cyan-500 hover:text-cyan-400 transition-colors cursor-pointer bg-slate-900/50"
            >
            {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="max-h-full max-w-full object-contain" />
            ) : (
                <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="mt-2">Click to upload background image</p>
                </>
            )}
            </div>
        )}
        
        {imageFile && !isLoading && !generatedImage && (
            <button
                onClick={handleGenerate}
                className="mt-6 w-full max-w-md flex items-center justify-center bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-cyan-500/50 hover:shadow-lg"
            >
                Generate Social Post
            </button>
        )}

        {generatedImage && !isLoading && (
            <div className="w-full max-w-lg mx-auto mt-4">
                <div className="bg-slate-800 p-4 rounded-lg">
                    <h4 className="text-lg font-semibold text-cyan-400 mb-2">Refine Image</h4>
                    <div className="flex space-x-2">
                        <input 
                            type="text"
                            value={editPrompt}
                            onChange={(e) => setEditPrompt(e.target.value)}
                            placeholder="e.g., Change 'outrgiatt' to 'outright'"
                            className="flex-grow p-2 bg-slate-900 border border-slate-700 rounded-md text-slate-300 focus:ring-2 focus:ring-cyan-500"
                        />
                        <button onClick={handleEdit} disabled={!editPrompt.trim()} className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-600 text-white font-bold py-2 px-4 rounded-md transition-colors">
                            Apply Edit
                        </button>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">
                        <strong>Pro Tip:</strong> For best results, apply one correction at a time (e.g., fix one word, then change a color).
                    </p>
                </div>

                <div className="flex space-x-2 mt-4">
                    <button onClick={resetState} className="w-full bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-6 rounded-lg transition-colors">
                        Start Over
                    </button>
                    <a href={generatedImage} download="social_post.png" className="w-full text-center bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-6 rounded-lg transition-colors">
                        Download
                    </a>
                </div>
            </div>
        )}
      </div>

       {error && <p className="text-red-400 text-center mt-4">{error}</p>}
    </div>
  );
};

export default SocialPostCreator;