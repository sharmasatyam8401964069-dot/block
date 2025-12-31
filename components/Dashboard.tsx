
import React from 'react';
import { AppView } from '../types';

interface DashboardProps {
  onNavigate: (view: AppView) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const features = [
    {
      view: AppView.STORY_CRAFT,
      title: 'Story Crafter',
      desc: 'Generate deep narratives with Gemini 3 Pro.',
      color: 'from-blue-500 to-indigo-600',
      icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253'
    },
    {
      view: AppView.IMAGE_GEN,
      title: 'Image Vision',
      desc: 'High-fidelity imagery with Gemini 2.5 Flash.',
      color: 'from-purple-500 to-pink-600',
      icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'
    },
    {
      view: AppView.VIDEO_GEN,
      title: 'Motion Engine',
      desc: 'Transform ideas into cinema with Veo 3.1.',
      color: 'from-orange-500 to-red-600',
      icon: 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z'
    },
    {
      view: AppView.LIVE_CHAT,
      title: 'Live Assistant',
      desc: 'Real-time low-latency voice interaction.',
      color: 'from-emerald-500 to-teal-600',
      icon: 'M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z'
    }
  ];

  return (
    <div className="space-y-12 py-6">
      <header>
        <h1 className="text-4xl md:text-5xl font-outfit font-bold mb-4">
          Welcome to the <span className="gradient-text">Future of Creation</span>
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl leading-relaxed">
          Unleash your imagination using the latest Gemini models. 
          Generate stories, visuals, and interactive experiences in seconds.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((f) => (
          <button
            key={f.view}
            onClick={() => onNavigate(f.view)}
            className="group glass p-6 rounded-3xl text-left hover:border-white/20 transition-all hover:-translate-y-1"
          >
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-6 shadow-lg shadow-black/20`}>
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={f.icon} />
              </svg>
            </div>
            <h3 className="text-xl font-bold mb-2 group-hover:text-blue-400 transition-colors">{f.title}</h3>
            <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
          </button>
        ))}
      </div>

      <section className="glass rounded-3xl p-8 overflow-hidden relative">
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
          <div className="flex-1 space-y-6">
            <div className="inline-block px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-semibold">
              New Feature
            </div>
            <h2 className="text-3xl font-bold font-outfit">Veo 3.1 Motion Synthesis</h2>
            <p className="text-gray-400 text-lg">
              Cinematic video generation is now integrated. Create stunning 1080p clips 
              with the world's most advanced video model.
            </p>
            <button 
              onClick={() => onNavigate(AppView.VIDEO_GEN)}
              className="px-8 py-3 bg-white text-gray-950 rounded-xl font-bold hover:bg-gray-200 transition-all"
            >
              Try Motion Engine
            </button>
          </div>
          <div className="w-full md:w-1/2 aspect-video rounded-2xl overflow-hidden shadow-2xl">
            <img src="https://picsum.photos/seed/motion/800/450" alt="Veo Preview" className="w-full h-full object-cover" />
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 blur-[100px] -mr-32 -mt-32"></div>
      </section>
    </div>
  );
};

export default Dashboard;
