
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

const LiveSession: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [transcriptions, setTranscriptions] = useState<string[]>([]);
  const [status, setStatus] = useState('Idle');
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  const decodeAudioData = async (
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
  ): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const encode = (bytes: Uint8Array) => {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const createBlob = (data: Float32Array) => {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      int16[i] = data[i] * 32768;
    }
    return {
      data: encode(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000',
    };
  };

  const stopSession = useCallback(() => {
    if (sessionRef.current) {
      // In a real environment, you'd close the session properly if the API supported it
      sessionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setIsActive(false);
    setStatus('Stopped');
  }, []);

  const startSession = async () => {
    try {
      setIsActive(true);
      setStatus('Connecting...');
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = outputCtx;
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            setStatus('Active');
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            // Handle Transcription
            if (message.serverContent?.outputTranscription) {
              setTranscriptions(prev => [...prev, `Assistant: ${message.serverContent?.outputTranscription?.text}`]);
            }
            if (message.serverContent?.inputTranscription) {
               setTranscriptions(prev => [...prev, `You: ${message.serverContent?.inputTranscription?.text}`]);
            }

            // Handle Audio
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio) {
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
              const audioBuffer = await decodeAudioData(decode(base64Audio), outputCtx, 24000, 1);
              const sourceNode = outputCtx.createBufferSource();
              sourceNode.buffer = audioBuffer;
              sourceNode.connect(outputCtx.destination);
              sourceNode.addEventListener('ended', () => {
                sourcesRef.current.delete(sourceNode);
              });
              sourceNode.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(sourceNode);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => {
            console.error('Live error:', e);
            setStatus('Error');
            stopSession();
          },
          onclose: () => {
            setStatus('Closed');
            stopSession();
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
          },
          systemInstruction: 'You are a creative muse. Be inspiring, helpful, and concise.',
          inputAudioTranscription: {},
          outputAudioTranscription: {}
        }
      });

      sessionRef.current = sessionPromise;
    } catch (err) {
      console.error('Failed to start live session:', err);
      setIsActive(false);
      setStatus('Permission Denied');
    }
  };

  useEffect(() => {
    return () => stopSession();
  }, [stopSession]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <header className="text-center">
        <h2 className="text-4xl font-bold font-outfit mb-2">Live Assistant</h2>
        <p className="text-gray-400">Speak naturally with Gemini's low-latency audio core</p>
      </header>

      <div className="flex flex-col items-center gap-10 py-12">
        <div className="relative group">
          <div className={`absolute -inset-4 bg-blue-500/20 rounded-full blur-2xl transition-all duration-1000 ${isActive ? 'scale-125 opacity-100' : 'scale-75 opacity-0'}`} />
          <button
            onClick={isActive ? stopSession : startSession}
            className={`relative w-40 h-40 rounded-full flex flex-col items-center justify-center transition-all duration-500 shadow-2xl ${
              isActive 
                ? 'bg-red-600 border-red-500 scale-105' 
                : 'bg-blue-600 hover:bg-blue-500 border-blue-400'
            } border-4`}
          >
            {isActive ? (
              <>
                <div className="flex gap-1 mb-2">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="w-1.5 h-6 bg-white/80 rounded-full animate-pulse" style={{ animationDelay: `${i * 0.2}s` }} />
                  ))}
                </div>
                <span className="font-bold text-sm">STOP</span>
              </>
            ) : (
              <>
                <svg className="w-12 h-12 text-white mb-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                </svg>
                <span className="font-bold text-sm">START</span>
              </>
            )}
          </button>
        </div>

        <div className="text-center">
          <p className={`text-lg font-medium transition-colors ${isActive ? 'text-blue-400' : 'text-gray-500'}`}>
            Status: {status}
          </p>
          {!isActive && <p className="text-sm text-gray-500 mt-2">Click the microphone to start a conversation</p>}
        </div>

        {transcriptions.length > 0 && (
          <div className="w-full glass rounded-3xl p-6 h-64 overflow-y-auto space-y-4 text-sm scroll-smooth">
            {transcriptions.map((t, i) => (
              <div key={i} className={`p-3 rounded-xl max-w-[80%] ${t.startsWith('You:') ? 'ml-auto bg-blue-600/20 text-blue-100' : 'bg-white/5 text-gray-300'}`}>
                {t}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-gray-500 text-center">
        <div className="p-4 glass rounded-2xl">
          <p className="font-bold text-gray-400 mb-1">Low Latency</p>
          <p>Optimized for real-time natural human speech rhythms.</p>
        </div>
        <div className="p-4 glass rounded-2xl">
          <p className="font-bold text-gray-400 mb-1">Multi-Turn</p>
          <p>Remembers context across the entire conversation.</p>
        </div>
        <div className="p-4 glass rounded-2xl">
          <p className="font-bold text-gray-400 mb-1">Neural Voice</p>
          <p>Powered by Zephyr prebuilt neural TTS engine.</p>
        </div>
      </div>
    </div>
  );
};

export default LiveSession;
