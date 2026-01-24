
import React, { useState, useEffect } from 'react';
import { Quote, BookOpen, Volume2, Info, Languages, CheckCircle2, Share2, X, MessageCircle, Facebook, Mail, FileDown, Copy, Check, ClipboardList } from 'lucide-react';
import { AnalysisResult, getTranslation } from '../types';

interface AnalysisDisplayProps {
  data: AnalysisResult;
  onSpeak: (text: string) => void;
  isSpeaking: boolean;
  languageCode: string;
}

export const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ data, onSpeak, isSpeaking, languageCode }) => {
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'link' | 'summary' | 'full'>('idle');
  const t = getTranslation(languageCode);
  const textToSpeak = `${data.coreMessage}. Highlights include: ${data.theologicalInsights.join('. ')}. Practical guide: ${data.practicalGuide.join('. ')}`;

  // Create a robust URL with parameters for deep-linking
  const getShareUrl = () => {
    const baseUrl = window.location.origin + window.location.pathname;
    const params = new URLSearchParams();
    params.set('topic', data.topic);
    params.set('lang', languageCode);
    return `${baseUrl}?${params.toString()}`;
  };

  const shareTitle = `Jesus' Teachings on ${data.topic} - Disciples of Jesus`;
  const shareUrl = getShareUrl();
  
  const shortShareText = `Explore Jesus' Teachings on "${data.topic}" at Disciples of Jesus.`;
  const fullSummary = `📖 Study on "${data.topic}"\n\n"${data.coreMessage}"\n\nExplore this teaching: ${shareUrl}`;

  const getFullFormattedStudy = () => {
    return `
DISCIPLES OF JESUS - BIBLE ANALYSIS
Topic: ${data.topic}

CORE MESSAGE:
${data.coreMessage}

THEOLOGICAL INSIGHTS:
${data.theologicalInsights.map((i, idx) => `${idx + 1}. ${i}`).join('\n')}

WORD STUDY:
GREEK: ${data.wordStudy.greekTerm} (${data.wordStudy.greekMeaning})
HEBREW: ${data.wordStudy.hebrewTerm} (${data.wordStudy.hebrewMeaning})
Context: ${data.wordStudy.biblicalContext}

RED LETTER SCRIPTURES:
${data.verses.map(v => `${v.reference}: "${v.text}"\nContext: ${v.context}`).join('\n\n')}

PRACTICAL GUIDE:
${data.practicalGuide.map((p, idx) => `${idx + 1}. ${p}`).join('\n')}

---
Generated at Disciples of Jesus
${shareUrl}
    `.trim();
  };

  useEffect(() => {
    if (copyStatus !== 'idle') {
      const timer = setTimeout(() => setCopyStatus('idle'), 2000);
      return () => clearTimeout(timer);
    }
  }, [copyStatus]);

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shortShareText,
          url: shareUrl,
        });
        return true;
      } catch (err) {
        console.error("Native share failed:", err);
      }
    }
    return false;
  };

  const handleShareClick = async () => {
    const shared = await handleNativeShare();
    if (!shared) {
      setShowShareMenu(true);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyStatus('link');
    } catch (err) {
      console.error("Clipboard failed:", err);
    }
  };

  const copySummaryToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(fullSummary);
      setCopyStatus('summary');
    } catch (err) {
      console.error("Clipboard failed:", err);
    }
  };

  const copyFullToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(getFullFormattedStudy());
      setCopyStatus('full');
    } catch (err) {
      console.error("Clipboard failed:", err);
    }
  };

  const shareToWhatsApp = () => {
    const message = `🕊️ *Jesus' Teaching on ${data.topic}*\n\n"${data.coreMessage}"\n\nRead more depth & listen to the audio here:\n${shareUrl}`;
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const shareToFacebook = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
    window.open(url, '_blank');
  };

  const shareViaEmail = () => {
    const body = `${fullSummary}\n\nDeep Biblical Word Study included for both Greek and Hebrew references.\n\nGenerated at Disciples of Jesus`;
    const url = `mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(body)}`;
    window.location.href = url;
  };

  const saveAsFile = () => {
    const blob = new Blob([getFullFormattedStudy()], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Jesus_Teachings_${data.topic.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 pb-12 relative">
      {/* Share Modal */}
      {showShareMenu && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-amber-950/60 backdrop-blur-md" onClick={() => setShowShareMenu(false)}>
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-300" onClick={(e) => e.stopPropagation()}>
            <div className="p-8 border-b border-amber-100 flex items-center justify-between bg-amber-50/30">
              <div>
                <h3 className="text-2xl font-bold scripture-font text-amber-900">Share Study</h3>
                <p className="text-xs text-amber-600 font-bold uppercase tracking-widest mt-1">Spread the Word</p>
              </div>
              <button onClick={() => setShowShareMenu(false)} className="p-2 hover:bg-amber-100 rounded-full transition-colors">
                <X className="w-6 h-6 text-amber-400" />
              </button>
            </div>
            
            <div className="p-8">
              {/* WhatsApp Primary Button */}
              <button 
                onClick={shareToWhatsApp} 
                className="w-full flex items-center justify-center gap-3 py-5 px-6 rounded-2xl bg-[#25D366] hover:bg-[#128C7E] text-white font-bold transition-all shadow-lg shadow-emerald-900/10 mb-6 group active:scale-95"
              >
                <MessageCircle className="w-7 h-7 fill-white/20" />
                <span className="text-lg">Share on WhatsApp</span>
              </button>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <button onClick={shareToFacebook} className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-blue-50 hover:bg-blue-100 transition-colors group">
                  <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform">
                    <Facebook className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold text-amber-900">Facebook</span>
                </button>
                <button onClick={shareViaEmail} className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-amber-50 hover:bg-amber-100 transition-colors group">
                  <div className="w-12 h-12 bg-amber-600 rounded-full flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform">
                    <Mail className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold text-amber-900">Email</span>
                </button>
              </div>

              <div className="space-y-3">
                <button 
                  onClick={copyFullToClipboard} 
                  className={`w-full flex items-center justify-between gap-2 p-4 rounded-2xl border-2 transition-all font-bold text-sm ${
                    copyStatus === 'full' ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-amber-900 text-white border-amber-900 hover:bg-amber-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <ClipboardList className={`w-5 h-5 ${copyStatus === 'full' ? 'text-emerald-500' : 'text-amber-200'}`} />
                    <span>Copy Full Study</span>
                  </div>
                  {copyStatus === 'full' && <Check className="w-5 h-5" />}
                </button>

                <button 
                  onClick={copyToClipboard} 
                  className={`w-full flex items-center justify-between gap-2 p-4 rounded-2xl border-2 transition-all font-bold text-sm ${
                    copyStatus === 'link' ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-white border-amber-100 text-amber-900 hover:border-amber-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Copy className="w-5 h-5 text-amber-400" />
                    <span>Copy Study Link</span>
                  </div>
                  {copyStatus === 'link' && <Check className="w-5 h-5" />}
                </button>

                <button 
                  onClick={saveAsFile} 
                  className="w-full flex items-center justify-center gap-3 p-4 rounded-2xl bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors font-bold text-sm"
                >
                  <FileDown className="w-5 h-5" />
                  <span>Download .txt File</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Core Message Card */}
      <div className="bg-white rounded-3xl p-8 shadow-xl shadow-amber-900/5 border border-amber-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 flex gap-2">
          <button 
            onClick={copyFullToClipboard}
            className={`p-3 rounded-full shadow-sm transition-all ${
              copyStatus === 'full' ? 'bg-emerald-500 text-white' : 'bg-amber-50 text-amber-600 hover:bg-amber-100'
            }`}
            title="Copy Full Study"
          >
            {copyStatus === 'full' ? <Check className="w-6 h-6" /> : <ClipboardList className="w-6 h-6" />}
          </button>
          <button 
            onClick={handleShareClick}
            className="p-3 rounded-full bg-amber-50 text-amber-600 hover:bg-amber-100 shadow-sm transition-all"
            title="Share analysis"
          >
            <Share2 className="w-6 h-6" />
          </button>
          <button 
            onClick={() => onSpeak(textToSpeak)}
            disabled={isSpeaking}
            className={`p-3 rounded-full transition-all ${isSpeaking ? 'bg-amber-100 text-amber-400' : 'bg-amber-50 text-amber-600 hover:bg-amber-100 shadow-sm'}`}
            title="Listen to analysis"
          >
            <Volume2 className={`w-6 h-6 ${isSpeaking ? 'animate-pulse' : ''}`} />
          </button>
        </div>
        
        <h2 className="text-3xl font-bold scripture-font text-amber-900 mb-4 flex items-center gap-2 pr-24">
          <BookOpen className="w-8 h-8 text-amber-600" />
          {t.teachingsOn} {data.topic}
        </h2>
        <div className="prose prose-amber max-w-none">
          <p className="text-xl leading-relaxed text-amber-900/80 scripture-font italic border-l-4 border-amber-300 pl-6 mb-8">
            "{data.coreMessage}"
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {data.theologicalInsights.map((insight, idx) => (
            <div key={idx} className="bg-amber-50/50 p-6 rounded-2xl border border-amber-100 hover:bg-amber-50 transition-colors">
              <span className="text-amber-600 font-bold text-sm uppercase tracking-wider mb-2 block">{t.insight} {idx + 1}</span>
              <p className="text-amber-900 font-medium leading-relaxed">{insight}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Word Study Section */}
      <div className="bg-white rounded-3xl p-8 border border-amber-100 shadow-sm relative overflow-hidden">
        <div className="flex items-center gap-3 mb-6">
          <Languages className="w-7 h-7 text-amber-600" />
          <h3 className="text-2xl font-bold scripture-font text-amber-900">{t.wordStudyTitle}</h3>
        </div>
        
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="bg-amber-900/5 rounded-2xl p-6 border border-amber-900/10">
            <span className="text-amber-600 font-bold text-xs uppercase tracking-widest block mb-2">{t.greekLabel}</span>
            <div className="flex flex-col gap-1">
              <span className="text-3xl font-bold scripture-font text-amber-900">{data.wordStudy.greekTerm}</span>
              <div className="flex items-center gap-2 mt-1">
                <span className="font-bold text-amber-600 text-xs uppercase">{t.meaningLabel}:</span>
                <span className="text-amber-800 text-sm font-medium">{data.wordStudy.greekMeaning}</span>
              </div>
            </div>
          </div>
          
          <div className="bg-amber-900/5 rounded-2xl p-6 border border-amber-900/10">
            <span className="text-amber-600 font-bold text-xs uppercase tracking-widest block mb-2">{t.hebrewLabel}</span>
            <div className="flex flex-col gap-1">
              <span className="text-3xl font-bold scripture-font text-amber-900">{data.wordStudy.hebrewTerm}</span>
              <div className="flex items-center gap-2 mt-1">
                <span className="font-bold text-amber-600 text-xs uppercase">{t.meaningLabel}:</span>
                <span className="text-amber-800 text-sm font-medium">{data.wordStudy.hebrewMeaning}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-amber-50 rounded-2xl p-6 border border-amber-100">
          <p className="text-amber-900/70 leading-relaxed italic">
            <span className="font-bold text-amber-900 not-italic block mb-2">{t.biblicalContextLabel}:</span>
            {data.wordStudy.biblicalContext}
          </p>
        </div>
      </div>

      {/* Red Letter Scriptures */}
      <div>
        <h3 className="text-2xl font-bold scripture-font text-amber-900 mb-6 flex items-center gap-2">
          <Quote className="w-6 h-6 text-amber-500" />
          {t.redLetter}
        </h3>
        <div className="space-y-6">
          {data.verses.map((verse, idx) => (
            <div key={idx} className="bg-white rounded-2xl p-8 border-l-8 border-red-600 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <span className="font-bold text-amber-800 bg-amber-100 px-3 py-1 rounded-lg text-sm">{verse.reference}</span>
              </div>
              <p className="text-2xl scripture-font text-red-700 leading-snug mb-4">
                "{verse.text}"
              </p>
              <div className="flex items-start gap-2 text-amber-800/60 text-sm">
                <Info className="w-4 h-4 mt-0.5 shrink-0" />
                <p><span className="font-semibold">{t.context}:</span> {verse.context}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Practical Guide Section */}
      <div className="bg-emerald-900 rounded-3xl p-8 text-emerald-50 shadow-xl shadow-emerald-900/20">
        <div className="flex items-center gap-3 mb-8">
          <CheckCircle2 className="w-8 h-8 text-emerald-400" />
          <h3 className="text-2xl font-bold scripture-font">{t.practicalGuideTitle}</h3>
        </div>
        <div className="grid gap-4">
          {data.practicalGuide.map((step, idx) => (
            <div key={idx} className="flex gap-4 p-4 rounded-xl bg-white/10 border border-white/10 hover:bg-white/15 transition-colors items-start">
              <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center shrink-0 font-bold text-emerald-950 shadow-sm">
                {idx + 1}
              </div>
              <p className="font-medium text-emerald-50 text-lg leading-relaxed pt-0.5">{step}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
