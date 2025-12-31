
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';

const StoryCrafter: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [useSearch, setUseSearch] = useState(true);
  const [loading, setLoading] = useState(false);
  const [story, setStory] = useState('');
  const [sources, setSources] = useState<any[]>([]);

  const handleCraft = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setStory('');
    setSources([]);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `Research the following topic and write a compelling, factual narrative about it: ${topic}`,
        config: {
          tools: useSearch ? [{ googleSearch: {} }] : []
        }
      });

      setStory(response.text || 'No story generated.');
      
      if (useSearch && response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
        setSources(response.candidates[0].groundingMetadata.groundingChunks);
      }
    } catch (error) {
      console.error('Crafting failed:', error);
      alert('Failed to craft story.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h2 className="text-3xl font-bold font-outfit">Story Crafter</h2>
        <p className="text-gray-400 mt-1">Intelligent narrative synthesis with Gemini 3 Pro</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="glass p-6 rounded-3xl space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Topic or Seed</label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="The future of sustainable architecture in Tokyo..."
                className="w-full bg-gray-900/50 border border-gray-800 rounded-xl p-4 h-32 text-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all resize-none"
              />
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-900/50 rounded-xl border border-gray-800">
              <span className="text-sm font-medium">Search Grounding</span>
              <button 
                onClick={() => setUseSearch(!useSearch)}
                className={`w-12 h-6 rounded-full transition-colors relative ${useSearch ? 'bg-blue-600' : 'bg-gray-700'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${useSearch ? 'left-7' : 'left-1'}`} />
              </button>
            </div>

            <button
              onClick={handleCraft}
              disabled={loading || !topic}
              className={`w-full py-4 rounded-xl font-bold transition-all ${
                loading ? 'bg-gray-800 text-gray-500' : 'bg-purple-600 hover:bg-purple-500 text-white'
              }`}
            >
              {loading ? 'Crafting...' : 'Start Synthesis'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-3 space-y-6 pb-20">
          {story ? (
            <div className="glass p-8 rounded-3xl space-y-8 prose prose-invert max-w-none">
              <div className="whitespace-pre-wrap leading-relaxed text-gray-200 text-lg font-light">
                {story}
              </div>
              
              {sources.length > 0 && (
                <div className="pt-8 border-t border-gray-800">
                  <h4 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Research Sources</h4>
                  <div className="flex flex-wrap gap-3">
                    {sources.map((source, i) => source.web && (
                      <a 
                        key={i} 
                        href={source.web.uri} 
                        target="_blank" 
                        className="px-4 py-2 bg-gray-900 border border-gray-800 rounded-lg text-xs font-medium text-blue-400 hover:border-blue-500/50 transition-colors"
                      >
                        {source.web.title || new URL(source.web.uri).hostname}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-[500px] glass rounded-3xl flex flex-col items-center justify-center text-gray-500">
              {loading ? (
                <div className="flex flex-col items-center gap-4">
                  <div className="flex gap-1">
                    {[0, 1, 2].map(i => (
                      <div key={i} className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                  <p>Synthesizing your narrative...</p>
                </div>
              ) : (
                <>
                  <svg className="w-16 h-16 mb-4 opacity-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  <p>Enter a topic to begin crafting</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StoryCrafter;
