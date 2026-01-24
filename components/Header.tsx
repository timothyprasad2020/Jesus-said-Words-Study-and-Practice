
import React from 'react';
import { BookOpen, Search, Users, Globe } from 'lucide-react';
import { INDIAN_LANGUAGES, Language, getTranslation } from '../types';

interface HeaderProps {
  onNavClick: (section: 'teachings' | 'sermons') => void;
  selectedLanguage: Language;
  onLanguageChange: (language: Language) => void;
}

export const Header: React.FC<HeaderProps> = ({ onNavClick, selectedLanguage, onLanguageChange }) => {
  const t = getTranslation(selectedLanguage.code);

  return (
    <header className="bg-white border-b border-amber-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-amber-600 rounded-lg shadow-sm">
            <BookOpen className="text-white w-6 h-6" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-xl font-bold scripture-font text-amber-900">Disciples of Jesus</span>
            <a 
              href="https://www.disciplesofjesuschrist.in/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-[10px] uppercase tracking-tighter text-amber-600 font-bold flex items-center gap-1 hover:text-amber-700 transition-colors"
            >
              <Users className="w-2 h-2" /> India
            </a>
          </div>
        </div>
        
        <nav className="hidden lg:flex items-center space-x-8 text-amber-800 font-medium">
          <button 
            onClick={() => onNavClick('teachings')}
            className="hover:text-amber-600 transition-colors"
          >
            {t.teachings}
          </button>
          <button 
            onClick={() => onNavClick('sermons')}
            className="hover:text-amber-600 transition-colors"
          >
            {t.sermons}
          </button>
          <a href="#" className="hover:text-amber-600 transition-colors">{t.studyTools}</a>
        </nav>

        <div className="flex items-center space-x-2 md:space-x-4">
          <div className="relative group">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-sm font-bold cursor-pointer hover:bg-amber-100 transition-colors shadow-sm">
              <Globe className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="whitespace-nowrap">
                {selectedLanguage.nativeName} 
                <span className="ml-1 opacity-50 font-medium hidden xs:inline">({selectedLanguage.name})</span>
              </span>
            </div>
            
            <div className="absolute right-0 mt-2 w-56 bg-white border border-amber-100 rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-[60] py-2">
              {INDIAN_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => onLanguageChange(lang)}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-amber-50 transition-colors flex items-center justify-between ${selectedLanguage.code === lang.code ? 'text-amber-600 font-bold bg-amber-50/50' : 'text-amber-900'}`}
                >
                  <div className="flex flex-col">
                    <span className="font-semibold">{lang.nativeName}</span>
                    <span className="text-[10px] opacity-60 uppercase">{lang.name}</span>
                  </div>
                  {selectedLanguage.code === lang.code && (
                    <div className="w-2 h-2 bg-amber-600 rounded-full"></div>
                  )}
                </button>
              ))}
            </div>
          </div>

          <button className="p-2 text-amber-800 hover:bg-amber-50 rounded-full transition-colors hidden sm:block">
            <Search className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};