
import React, { useState, useEffect } from 'react';
import { AppView } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ImageGenerator from './components/ImageGenerator';
import VideoGenerator from './components/VideoGenerator';
import LiveSession from './components/LiveSession';
import StoryCrafter from './components/StoryCrafter';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>(AppView.DASHBOARD);
  const [hasKey, setHasKey] = useState<boolean>(false);

  useEffect(() => {
    // Check if window.aistudio exists (injected environment)
    const checkKey = async () => {
      if ((window as any).aistudio?.hasSelectedApiKey) {
        const selected = await (window as any).aistudio.hasSelectedApiKey();
        setHasKey(selected);
      } else {
        // Fallback for dev environment where key might be in process.env already
        setHasKey(!!process.env.API_KEY);
      }
    };
    checkKey();
  }, []);

  const handleOpenKeySelector = async () => {
    if ((window as any).aistudio?.openSelectKey) {
      await (window as any).aistudio.openSelectKey();
      setHasKey(true); // Proceed as per instructions
    }
  };

  const renderView = () => {
    switch (activeView) {
      case AppView.IMAGE_GEN:
        return <ImageGenerator />;
      case AppView.VIDEO_GEN:
        return <VideoGenerator onKeyError={handleOpenKeySelector} />;
      case AppView.LIVE_CHAT:
        return <LiveSession />;
      case AppView.STORY_CRAFT:
        return <StoryCrafter />;
      case AppView.DASHBOARD:
      default:
        return <Dashboard onNavigate={setActiveView} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-950 text-gray-100 overflow-hidden">
      <Sidebar activeView={activeView} onViewChange={setActiveView} />
      
      <main className="flex-1 overflow-y-auto relative p-6 md:p-10">
        {!hasKey && activeView === AppView.VIDEO_GEN && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-gray-950/90 backdrop-blur-sm">
            <div className="glass p-8 rounded-2xl max-w-md text-center">
              <h2 className="text-2xl font-bold mb-4">API Key Required</h2>
              <p className="text-gray-400 mb-6">
                Video generation requires a paid API key. Please select a key from a billing-enabled project.
                <br />
                <a 
                  href="https://ai.google.dev/gemini-api/docs/billing" 
                  target="_blank" 
                  className="text-blue-400 underline mt-2 inline-block"
                >
                  Learn about billing
                </a>
              </p>
              <button
                onClick={handleOpenKeySelector}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold transition-colors"
              >
                Select API Key
              </button>
            </div>
          </div>
        )}
        
        <div className="max-w-7xl mx-auto h-full">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;
