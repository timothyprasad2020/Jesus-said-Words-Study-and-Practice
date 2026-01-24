
import React from 'react';
import { PlayCircle, ExternalLink, Youtube, Podcast, Globe, SearchX } from 'lucide-react';
import { Sermon, getTranslation } from '../types';

interface SermonListProps {
  sermons: Sermon[];
  sources: any[];
  languageCode: string;
}

export const SermonList: React.FC<SermonListProps> = ({ sermons, sources, languageCode }) => {
  const t = getTranslation(languageCode);

  const getIcon = (platform: string) => {
    const p = platform?.toLowerCase();
    if (p?.includes('youtube')) return <Youtube className="w-5 h-5 text-red-600" />;
    if (p?.includes('podcast')) return <Podcast className="w-5 h-5 text-purple-600" />;
    return <Globe className="w-5 h-5 text-blue-600" />;
  };

  if (sermons.length === 0) {
    return (
      <div className="mt-12 bg-white rounded-3xl p-12 border border-amber-100 text-center">
        <SearchX className="w-12 h-12 text-amber-200 mx-auto mb-4" />
        <h3 className="text-xl font-bold scripture-font text-amber-900 mb-2">{t.noSermons}</h3>
        <p className="text-amber-800/60 text-sm">{t.noSermonsDesc}</p>
      </div>
    );
  }

  return (
    <div className="mt-12">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-2xl font-bold scripture-font text-amber-900 flex items-center gap-2">
          <PlayCircle className="w-8 h-8 text-amber-600" />
          {t.curatedSermons}
        </h3>
      </div>

      <div className="space-y-6">
        {sermons.map((sermon, idx) => (
          <a
            key={idx}
            href={sermon.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group block bg-white border border-amber-100 rounded-2xl p-6 hover:border-amber-400 hover:shadow-xl hover:shadow-amber-900/5 transition-all"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-50 rounded-lg group-hover:bg-amber-100 transition-colors">
                  {getIcon(sermon.platform)}
                </div>
                <span className="text-xs font-bold text-amber-600 uppercase tracking-widest">{sermon.platform || 'Resource'}</span>
              </div>
              <ExternalLink className="w-4 h-4 text-amber-300 group-hover:text-amber-500 transition-colors" />
            </div>
            <h4 className="text-xl font-bold text-amber-900 mb-2 group-hover:text-amber-700 transition-colors line-clamp-2">
              {sermon.title}
            </h4>
            <p className="text-amber-800/80 text-sm font-medium mb-4 flex items-center gap-1">
              {t.by} <span className="text-amber-900">{sermon.speaker || 'Bible Teacher'}</span>
            </p>
            <p className="text-amber-800/70 text-sm line-clamp-3 leading-relaxed">
              {sermon.description}
            </p>
          </a>
        ))}
      </div>

      {sources.length > 0 && (
        <div className="mt-12 p-6 bg-amber-50 rounded-2xl border border-amber-100">
          <div className="flex items-center gap-2 mb-4">
            <Globe className="w-4 h-4 text-amber-600" />
            <h4 className="text-sm font-bold text-amber-900 uppercase tracking-widest">{t.searchCitations}</h4>
          </div>
          <div className="flex flex-wrap gap-4">
            {sources.map((source, idx) => (
              <a 
                key={idx}
                href={source.web?.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-amber-700 bg-white border border-amber-200 px-3 py-2 rounded-lg flex items-center gap-2 hover:bg-amber-100 transition-colors max-w-[250px] truncate"
              >
                <span className="truncate">{source.web?.title || 'External Source'}</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
