
import React, { useState, useRef } from 'react';
import { Search, Sparkles, MapPin, ExternalLink, Mic, MicOff } from 'lucide-react';
import { getTranslation } from '../types';

interface SearchHeroProps {
  onSearch: (topic: string) => void;
  isLoading: boolean;
  languageCode: string;
}

export const SearchHero: React.FC<SearchHeroProps> = ({ onSearch, isLoading, languageCode }) => {
  const [topic, setTopic] = useState('');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const t = getTranslation(languageCode);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim()) {
      onSearch(topic);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    // Language mapping for browser SpeechRecognition
    const langMap: Record<string, string> = {
      hi: 'hi-IN',
      ta: 'ta-IN',
      te: 'te-IN',
      ml: 'ml-IN',
      kn: 'kn-IN',
      bn: 'bn-IN',
      mr: 'mr-IN',
      ur: 'ur-PK',
      en: 'en-US'
    };

    recognition.lang = langMap[languageCode] || 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setTopic(transcript);
      // Automatically search if a clear transcript is received
      if (transcript.trim()) {
        onSearch(transcript);
      }
    };

    try {
      recognition.start();
    } catch (e) {
      console.error(e);
      setIsListening(false);
    }
  };

  const suggestions = t.suggestions || ["Forgiveness", "Kingdom of Heaven", "The Holy Spirit", "Love for Enemies", "Faith"];

  return (
    <div className="relative overflow-hidden bg-amber-900 py-16 md:py-24">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-64 h-64 bg-amber-400 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-200 rounded-full blur-3xl translate-x-1/4 translate-y-1/4"></div>
      </div>

      <div className="relative max-w-4xl mx-auto px-4 text-center">
        <h1 className="text-4xl md:text-6xl font-bold scripture-font text-amber-50 mb-6 leading-tight">
          {t.heroTitle} <span className="text-amber-400 italic">Jesus Christ</span>
        </h1>
        <p className="text-lg md:text-xl text-amber-100/80 mb-10 max-w-2xl mx-auto">
          {t.heroSubtitle}
        </p>

        <form onSubmit={handleSubmit} className="relative max-w-2xl mx-auto mb-8">
          <div className="relative">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={t.placeholder}
              className="w-full pl-6 pr-44 py-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-white placeholder-amber-200/50 focus:outline-none focus:ring-2 focus:ring-amber-400 text-lg transition-all shadow-2xl"
              disabled={isLoading}
            />
            
            <div className={`absolute ${languageCode === 'ur' ? 'left-2' : 'right-2'} top-2 bottom-2 flex items-center gap-2`}>
              <button
                type="button"
                onClick={toggleListening}
                className={`p-2 rounded-xl transition-all flex items-center justify-center ${
                  isListening 
                    ? 'bg-red-500 text-white animate-pulse' 
                    : 'bg-white/10 text-amber-200 hover:bg-white/20'
                }`}
                title="Search with voice"
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>

              <button
                type="submit"
                disabled={isLoading || (!topic && !isListening)}
                className="px-6 bg-amber-500 hover:bg-amber-400 disabled:bg-amber-800 text-amber-950 font-bold rounded-xl flex items-center space-x-2 transition-colors shadow-lg min-w-[120px] h-full justify-center"
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-amber-950 border-t-transparent"></div>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    <span>{t.analyze}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        <div className="flex flex-wrap justify-center gap-3">
          {suggestions.map((s: string) => (
            <button
              key={s}
              onClick={() => { setTopic(s); onSearch(s); }}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 text-amber-200 border border-white/10 rounded-full text-sm transition-all flex items-center space-x-2"
            >
              <Sparkles className="w-3 h-3" />
              <span>{s}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
