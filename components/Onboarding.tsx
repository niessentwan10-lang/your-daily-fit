import React, { useState, useCallback } from 'react';
import { analyzeStyleProfile } from '../services/geminiService';
import { STYLES } from '../constants';

interface OnboardingProps {
    onOnboardingComplete: (styles: string[]) => void;
}

type OnboardingStep = 'intro' | 'select_styles';

const toBase64 = (file: File): Promise<{ data: string; mimeType: string }> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const [header, data] = result.split(',');
      const mimeType = header.match(/:(.*?);/)?.[1] || 'application/octet-stream';
      resolve({ data, mimeType });
    };
    reader.onerror = (error) => reject(error);
  });


const Onboarding: React.FC<OnboardingProps> = ({ onOnboardingComplete }) => {
    const [step, setStep] = useState<OnboardingStep>('intro');
    const [images, setImages] = useState<File[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);
    const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            const files = Array.from(event.target.files).slice(0, 5); // Max 5 files
            setImages(files);
            const newPreviews = files.map((file: File) => URL.createObjectURL(file));
            setPreviews(newPreviews);
        }
    };
    
    const handleStyleToggle = (style: string) => {
        setSelectedStyles(prev => {
            if (prev.includes(style)) {
                return prev.filter(s => s !== style);
            }
            if (prev.length < 3) {
                return [...prev, style];
            }
            return prev;
        });
    };

    const handleAnalyze = useCallback(async () => {
        if (images.length < 3) {
            setError('Upload alsjeblieft 3 tot 5 afbeeldingen.');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const base64Images = await Promise.all(images.map(toBase64));
            const imageParts = base64Images.map(img => ({
                inlineData: { data: img.data, mimeType: img.mimeType }
            }));
            const detectedStyles = await analyzeStyleProfile(imageParts);
            
            if (detectedStyles && detectedStyles.length > 0) {
                onOnboardingComplete(detectedStyles);
            } else {
                 // Fallback if AI fails
                onOnboardingComplete([STYLES[0], STYLES[1]]);
            }

        } catch (e) {
            console.error(e);
            setError('Er is iets misgegaan bij de analyse. Probeer het opnieuw.');
            setLoading(false);
        }
    }, [images, onOnboardingComplete]);

    const handleManualSubmit = () => {
        if (selectedStyles.length === 0) {
            setError('Selecteer ten minste één stijl.');
            return;
        }
        onOnboardingComplete(selectedStyles);
    };

    const renderIntroStep = () => (
        <>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Welkom!</h1>
            <p className="text-gray-600 dark:text-gray-300">
                Laten we jouw persoonlijke stijl ontdekken. Upload 3-5 foto's van je favoriete outfits.
            </p>
            <div className="p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                <input type="file" multiple accept="image/*" onChange={handleFileChange} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gray-100 file:text-gray-800 hover:file:bg-gray-200" />
                <div className="mt-4 grid grid-cols-3 gap-2">
                    {previews.map((src, index) => (
                        <img key={index} src={src} className="w-full h-24 object-cover rounded-md" alt={`Preview ${index + 1}`} />
                    ))}
                </div>
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button
                onClick={handleAnalyze}
                disabled={loading || images.length < 3}
                className="w-full bg-gray-900 text-white font-bold py-3 px-6 rounded-lg shadow-md hover:bg-gray-700 disabled:bg-gray-400 transition-colors flex items-center justify-center"
            >
                {loading ? (
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                ) : 'Analyseer Mijn Stijl'}
            </button>
            <button onClick={() => setStep('select_styles')} className="text-sm text-gray-500 hover:underline">
                Sla over en kies handmatig
            </button>
        </>
    );

    const renderSelectStylesStep = () => (
        <>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Kies je Stijlen</h1>
            <p className="text-gray-600 dark:text-gray-300">
                Selecteer 1 tot 3 stijlen die het beste bij je passen.
            </p>
            <div className="flex flex-wrap gap-2 justify-center py-4">
                {STYLES.map(style => (
                    <button key={style} onClick={() => handleStyleToggle(style)} className={`px-4 py-2 text-sm rounded-full font-semibold transition-all ${selectedStyles.includes(style) ? 'bg-gray-900 text-white ring-2 ring-offset-2 ring-gray-900 dark:ring-gray-300' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300'}`}>
                        {style}
                    </button>
                ))}
            </div>
             {error && <p className="text-red-500 text-sm">{error}</p>}
            <button
                onClick={handleManualSubmit}
                disabled={selectedStyles.length === 0}
                className="w-full bg-gray-900 text-white font-bold py-3 px-6 rounded-lg shadow-md hover:bg-gray-700 disabled:bg-gray-400 transition-colors"
            >
                Voltooien
            </button>
        </>
    );

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex flex-col justify-center items-center p-4 text-center">
            <div className="w-full max-w-md mx-auto bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg space-y-4">
                {step === 'intro' ? renderIntroStep() : renderSelectStylesStep()}
            </div>
        </div>
    );
};

export default Onboarding;