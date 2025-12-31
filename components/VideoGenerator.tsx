
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';

interface VideoGeneratorProps {
  onKeyError: () => void;
}

const VideoGenerator: React.FC<VideoGeneratorProps> = ({ onKeyError }) => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<string>('');

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setVideoUrl(null);
    setStatus('Initializing motion core...');
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: '16:9'
        }
      });

      setStatus('Synthesizing neural frames...');
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
        
        // Update messages based on duration
        const randomMessages = [
          'Calibrating temporal physics...',
          'Refining light scattering...',
          'Optimizing motion vectors...',
          'Almost there, final rendering pass...'
        ];
        setStatus(randomMessages[Math.floor(Math.random() * randomMessages.length)]);
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        const fetchResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        const blob = await fetchResponse.blob();
        setVideoUrl(URL.createObjectURL(blob));
      }
    } catch (error: any) {
      console.error('Video generation failed:', error);
      if (error.message?.includes('Requested entity was not found')) {
        onKeyError();
      } else {
        alert('Failed to generate video. Please try again later.');
      }
    } finally {
      setLoading(false);
      setStatus('');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h2 className="text-3xl font-bold font-outfit">Motion Engine</h2>
        <p className="text-gray-400 mt-1">Transform concepts into cinematic video with Veo 3.1</p>
      </header>

      <div className="max-w-3xl mx-auto space-y-8">
        <div className="glass p-8 rounded-3xl space-y-6">
          <div className="relative group">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A close up of a mythical phoenix rising from glowing embers, ultra detailed, slow motion..."
              className="w-full bg-gray-900/50 border border-gray-800 rounded-2xl p-6 h-40 text-lg text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all resize-none placeholder-gray-600"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !prompt}
            className={`w-full py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-3 ${
              loading 
                ? 'bg-orange-600/20 text-orange-400 cursor-not-allowed border border-orange-500/20' 
                : 'bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white shadow-xl shadow-orange-900/20'
            }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                {status || 'Generating...'}
              </>
            ) : (
              <>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Create Motion
              </>
            )}
          </button>
        </div>

        {videoUrl && (
          <div className="glass rounded-3xl overflow-hidden shadow-2xl animate-in slide-in-from-bottom-10 duration-700">
            <video 
              src={videoUrl} 
              controls 
              autoPlay 
              loop 
              className="w-full aspect-video"
            />
            <div className="p-6 border-t border-gray-800 flex items-center justify-between">
              <div>
                <h3 className="font-bold">Render Complete</h3>
                <p className="text-sm text-gray-500">1080p • 16:9 • Veo 3.1 Fast</p>
              </div>
              <button 
                onClick={() => {
                  const link = document.createElement('a');
                  link.href = videoUrl;
                  link.download = `veo-render-${Date.now()}.mp4`;
                  link.click();
                }}
                className="px-6 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm font-semibold transition-colors"
              >
                Download MP4
              </button>
            </div>
          </div>
        )}

        {loading && (
          <div className="space-y-4">
            <div className="w-full bg-gray-900 rounded-full h-2 overflow-hidden">
              <div className="bg-orange-500 h-full animate-pulse w-2/3"></div>
            </div>
            <p className="text-center text-sm text-gray-500 italic">
              "Great things take time. Your cinematic vision is being crafted."
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoGenerator;
