'use client';

import { useState } from 'react';
import Image from 'next/image';

interface GeneratedShot {
  type: string;
  description: string;
  url: string;
}

export default function Home() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [analyzing, setAnalyzing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [analysis, setAnalysis] = useState<string>('');
  const [shots, setShots] = useState<GeneratedShot[]>([]);
  const [error, setError] = useState<string>('');
  const [currentShot, setCurrentShot] = useState<number>(0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setAnalysis('');
      setShots([]);
      setError('');
    }
  };

  const handleGenerate = async () => {
    if (!imageFile) return;

    setAnalyzing(true);
    setGenerating(false);
    setError('');
    setShots([]);
    setCurrentShot(0);

    try {
      // Step 1: Analyze the image
      const formData = new FormData();
      formData.append('image', imageFile);

      const analyzeResponse = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      if (!analyzeResponse.ok) {
        throw new Error('Failed to analyze image');
      }

      const analyzeData = await analyzeResponse.json();
      setAnalysis(analyzeData.analysis);
      setAnalyzing(false);

      // Step 2: Generate the 9 shots
      setGenerating(true);

      const shotTypes = [
        'Extreme Long Shot (ELS)',
        'Long Shot (LS)',
        'Medium Long Shot (American/3-4)',
        'Medium Shot (MS)',
        'Medium Close-Up (MCU)',
        'Close-Up (CU)',
        'Extreme Close-Up (ECU)',
        'Low Angle Shot (Worm\'s Eye)',
        'High Angle Shot (Bird\'s Eye)'
      ];

      const generatedShots: GeneratedShot[] = [];

      for (let i = 0; i < shotTypes.length; i++) {
        setCurrentShot(i + 1);

        const generateResponse = await fetch('/api/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            analysis: analyzeData.analysis,
            shotType: shotTypes[i],
            shotIndex: i,
          }),
        });

        if (!generateResponse.ok) {
          throw new Error(`Failed to generate shot ${i + 1}`);
        }

        const generateData = await generateResponse.json();
        generatedShots.push({
          type: shotTypes[i],
          description: generateData.description,
          url: generateData.imageUrl,
        });

        setShots([...generatedShots]);
      }

      setGenerating(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setAnalyzing(false);
      setGenerating(false);
    }
  };

  const shotLabels = [
    'ELS',
    'LS',
    'MLS',
    'MS',
    'MCU',
    'CU',
    'ECU',
    'Low Angle',
    'High Angle'
  ];

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-5xl font-bold text-center mb-4 bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent">
          Cinematic Contact Sheet Generator
        </h1>
        <p className="text-center text-slate-400 mb-8">
          Upload a movie scene and generate a 3x3 grid of cinematic shots
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Upload Section */}
          <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6 border border-slate-700">
            <h2 className="text-2xl font-semibold mb-4">Upload Scene</h2>

            <div className="mb-4">
              <label className="block w-full">
                <div className="border-2 border-dashed border-slate-600 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 transition-colors">
                  {previewUrl ? (
                    <div className="relative w-full h-64">
                      <Image
                        src={previewUrl}
                        alt="Preview"
                        fill
                        className="object-contain rounded"
                      />
                    </div>
                  ) : (
                    <div>
                      <svg className="w-16 h-16 mx-auto mb-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <p className="text-slate-400">Click to upload or drag and drop</p>
                      <p className="text-sm text-slate-500 mt-2">PNG, JPG, GIF up to 10MB</p>
                    </div>
                  )}
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                </div>
              </label>
            </div>

            <button
              onClick={handleGenerate}
              disabled={!imageFile || analyzing || generating}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:from-slate-600 disabled:to-slate-700 text-white font-semibold py-3 px-6 rounded-lg transition-all disabled:cursor-not-allowed"
            >
              {analyzing ? 'Analyzing Scene...' : generating ? `Generating Shot ${currentShot}/9...` : 'Generate Contact Sheet'}
            </button>

            {error && (
              <div className="mt-4 p-4 bg-red-900/50 border border-red-700 rounded-lg text-red-200">
                {error}
              </div>
            )}
          </div>

          {/* Analysis Section */}
          {analysis && (
            <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6 border border-slate-700">
              <h2 className="text-2xl font-semibold mb-4">Scene Analysis</h2>
              <div className="bg-slate-900/50 rounded-lg p-4 text-slate-300 whitespace-pre-wrap max-h-96 overflow-y-auto">
                {analysis}
              </div>
            </div>
          )}
        </div>

        {/* Contact Sheet Grid */}
        {shots.length > 0 && (
          <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6 border border-slate-700">
            <h2 className="text-2xl font-semibold mb-6">3x3 Cinematic Contact Sheet</h2>

            <div className="grid grid-cols-3 gap-4">
              {shotLabels.map((label, index) => (
                <div key={index} className="bg-slate-900/50 rounded-lg overflow-hidden border border-slate-700">
                  <div className="aspect-square relative bg-slate-950">
                    {shots[index] ? (
                      <Image
                        src={shots[index].url}
                        alt={shots[index].type}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-slate-800/80">
                    <p className="font-semibold text-sm">{label}</p>
                    {shots[index] && (
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">{shots[index].type}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {shots.length === 9 && (
              <div className="mt-6 text-center">
                <button
                  onClick={() => {
                    // Download functionality
                    const link = document.createElement('a');
                    link.href = shots[0].url;
                    link.download = 'contact-sheet.png';
                    link.click();
                  }}
                  className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-6 rounded-lg transition-all"
                >
                  Download Contact Sheet
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
