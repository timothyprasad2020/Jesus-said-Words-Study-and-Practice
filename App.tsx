
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Header } from './components/Header';
import { SearchHero } from './components/SearchHero';
import { AnalysisDisplay } from './components/AnalysisDisplay';
import { SermonList } from './components/SermonList';
import { UserRegistration } from './components/UserRegistration';
import { analyzeTeachings, findSermons, speakText, decodeAudioData } from './services/geminiService';
import { AnalysisResult, Sermon, LoadingState, INDIAN_LANGUAGES, Language, getTranslation, UserData } from './types';
import { AlertCircle, Loader2, BookOpen, PlayCircle } from 'lucide-react';

const App: React.FC = () => {
  const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [sources, setSources] = useState<any[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(INDIAN_LANGUAGES[0]);
  const [lastSearchQuery, setLastSearchQuery] = useState<string>('');
  const [userData, setUserData] = useState<UserData | null>(() => {
    const saved = localStorage.getItem('christos_user_data');
    return saved ? JSON.parse(saved) : null;
  });

  const teachingsRef = useRef<HTMLDivElement>(null);
  const sermonsRef = useRef<HTMLDivElement>(null);
  const t = getTranslation(selectedLanguage.code);

  const isRTL = selectedLanguage.code === 'ur';

  const scrollToSection = (section: 'teachings' | 'sermons') => {
    if (section === 'teachings') {
      teachingsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      sermonsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSearch = async (topic: string, lang: Language = selectedLanguage) => {
    if (!topic.trim()) return;
    
    try {
      // Clear previous results immediately to prevent language mismatch visuals
      setAnalysis(null);
      setSermons([]);
      setSources([]);
      
      setLoadingState(LoadingState.ANALYZING);
      setError(null);
      setLastSearchQuery(topic);
      
      const analysisData = await analyzeTeachings(topic, lang);
      setAnalysis(analysisData);
      
      setLoadingState(LoadingState.SEARCHING);
      const { sermons: sermonData, sources: sourceData } = await findSermons(topic, lang);
      setSermons(sermonData);
      setSources(sourceData);
      
      setLoadingState(LoadingState.IDLE);
    } catch (err: any) {
      console.error(err);
      const errorMsg = err.message?.includes('429') 
        ? 'Quota exceeded. Please wait a minute before trying again.' 
        : (err.message || 'An unexpected error occurred. Please try again.');
      setError(errorMsg);
      setLoadingState(LoadingState.ERROR);
    }
  };

  const handleRegistrationComplete = (data: UserData) => {
    setUserData(data);
    localStorage.setItem('christos_user_data', JSON.stringify(data));
  };

  // Handle deep linking from URL parameters (?topic=TopicName&lang=ur)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const topicParam = params.get('topic');
    const langParam = params.get('lang');

    if (langParam) {
      const foundLang = INDIAN_LANGUAGES.find(l => l.code === langParam);
      if (foundLang) setSelectedLanguage(foundLang);
    }

    if (topicParam && userData) {
      handleSearch(topicParam);
    } else if (topicParam) {
      setLastSearchQuery(topicParam);
    }
  }, []);

  // AUTOMATICALLY RE-SEARCH ON LANGUAGE CHANGE
  // This ensures all contents update to the respective language chosen
  useEffect(() => {
    if (lastSearchQuery && userData) {
      handleSearch(lastSearchQuery, selectedLanguage);
    }
  }, [selectedLanguage]);

  // If user registers and we have a pending deep-link query
  useEffect(() => {
    if (userData && lastSearchQuery && !analysis && loadingState === LoadingState.IDLE) {
      handleSearch(lastSearchQuery);
    }
  }, [userData]);

  const handleSpeak = useCallback(async (text: string) => {
    if (isSpeaking) return;
    try {
      setIsSpeaking(true);
      const audioBytes = await speakText(text, selectedLanguage);
      
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const buffer = await decodeAudioData(audioBytes, audioCtx, 24000, 1);
      
      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.connect(audioCtx.destination);
      source.onended = () => setIsSpeaking(false);
      source.start(0);
    } catch (err) {
      console.error("Audio playback error:", err);
      setIsSpeaking(false);
    }
  }, [isSpeaking, selectedLanguage]);

  if (!userData) {
    return (
      <UserRegistration 
        onComplete={handleRegistrationComplete} 
        selectedLanguage={selectedLanguage} 
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#fcfaf7]" dir={isRTL ? 'rtl' : 'ltr'}>
      <Header 
        onNavClick={scrollToSection} 
        selectedLanguage={selectedLanguage}
        onLanguageChange={setSelectedLanguage}
      />
      
      <main className="flex-grow pb-20">
        <SearchHero 
          onSearch={(topic) => handleSearch(topic)} 
          isLoading={loadingState === LoadingState.ANALYZING || loadingState === LoadingState.SEARCHING} 
          languageCode={selectedLanguage.code}
        />

        <div className="max-w-6xl mx-auto px-4 -mt-10 relative z-10">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl flex items-center gap-4 mb-8 shadow-sm">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <p className="font-medium">{error}</p>
            </div>
          )}

          {loadingState === LoadingState.SEARCHING && (
            <div className="bg-amber-50 p-8 rounded-3xl border border-amber-200 text-center space-y-4 mb-8 shadow-inner">
              <Loader2 className="w-10 h-10 text-amber-600 animate-spin mx-auto" />
              <p className="text-xl font-bold scripture-font text-amber-900">{t.searchComplete}</p>
              <p className="text-amber-800/60 max-w-md mx-auto">{t.searchDesc}</p>
            </div>
          )}

          {(analysis || sermons.length > 0 || loadingState === LoadingState.SEARCHING || loadingState === LoadingState.ANALYZING) && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-8">
              <div ref={teachingsRef} className="lg:col-span-7">
                {analysis ? (
                  <AnalysisDisplay 
                    data={analysis} 
                    onSpeak={handleSpeak} 
                    isSpeaking={isSpeaking} 
                    languageCode={selectedLanguage.code}
                  />
                ) : (
                  <div className="h-64 flex flex-col items-center justify-center bg-white rounded-3xl border border-dashed border-amber-200 gap-4">
                     {(loadingState === LoadingState.ANALYZING || loadingState === LoadingState.SEARCHING) && <Loader2 className="w-8 h-8 text-amber-600 animate-spin" />}
                     <p className="text-amber-900/30 scripture-font text-lg italic">{t.waitingAnalysis}</p>
                  </div>
                )}
              </div>
              
              <div ref={sermonsRef} className="lg:col-span-5">
                {sermons.length > 0 ? (
                  <SermonList 
                    sermons={sermons} 
                    sources={sources} 
                    languageCode={selectedLanguage.code}
                  />
                ) : (
                  (loadingState === LoadingState.SEARCHING || loadingState === LoadingState.ANALYZING) && (
                    <div className="mt-12 bg-white rounded-3xl p-12 border border-dashed border-amber-200 text-center animate-pulse">
                      <PlayCircle className="w-12 h-12 text-amber-100 mx-auto mb-4" />
                      <p className="text-amber-900/30 scripture-font text-lg italic">{t.searchingSermons}</p>
                    </div>
                  )
                )}
              </div>
            </div>
          )}
          
          {loadingState === LoadingState.IDLE && !analysis && !error && (
            <div className="py-20 text-center">
              <div className="max-w-md mx-auto space-y-6">
                <div className="w-24 h-24 bg-amber-100 rounded-full flex items-center justify-center mx-auto">
                  <BookOpen className="w-12 h-12 text-amber-600" />
                </div>
                <h2 className="text-2xl font-bold scripture-font text-amber-900 italic">{t.bibleQuote}</h2>
                <p className="text-amber-800/60">{t.getStarted}</p>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="bg-amber-900 text-amber-200 py-12 mt-auto">
        <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-3 gap-8">
          <div>
            <div className={`flex items-center space-x-2 ${isRTL ? 'space-x-reverse' : ''} mb-4`}>
              <BookOpen className="text-amber-400 w-5 h-5" />
              <span className="text-xl font-bold scripture-font text-white">Disciples of Jesus</span>
            </div>
            <p className="text-sm opacity-70">
              {t.footerDesc}
            </p>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">{t.footerLinks}</h4>
            <ul className="space-y-2 text-sm opacity-80">
              <li><a href="https://www.disciplesofjesuschrist.in/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-400 transition-colors">{t.linkHome}</a></li>
              <li><a href="https://www.disciplesofjesuschrist.in/about-us/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-400 transition-colors">{t.linkAbout}</a></li>
              <li><a href="https://www.disciplesofjesuschrist.in/ministries/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-400 transition-colors">{t.linkMinistries}</a></li>
              <li><a href="https://www.disciplesofjesuschrist.in/contact-us/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-400 transition-colors">{t.linkContact}</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">{t.footerFocus}</h4>
            <p className="text-sm opacity-60">
              {t.footerFocusDesc}
            </p>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-4 pt-12 border-t border-white/10 mt-12 text-center text-xs opacity-50">
          &copy; {new Date().getFullYear()} {t.copyright}
        </div>
      </footer>
    </div>
  );
};

export default App;
