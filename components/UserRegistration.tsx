
import React, { useState } from 'react';
import { User, MapPin, Mail, BookOpen, ArrowRight } from 'lucide-react';
import { UserData, Language, getTranslation } from '../types';

interface UserRegistrationProps {
  onComplete: (data: UserData) => void;
  selectedLanguage: Language;
}

export const UserRegistration: React.FC<UserRegistrationProps> = ({ onComplete, selectedLanguage }) => {
  const [formData, setFormData] = useState<UserData>({
    name: '',
    place: '',
    email: ''
  });
  const t = getTranslation(selectedLanguage.code);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.place && formData.email) {
      onComplete(formData);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-amber-950 flex items-center justify-center p-4">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-64 h-64 bg-amber-400 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-200 rounded-full blur-3xl translate-x-1/4 translate-y-1/4"></div>
      </div>

      <div className="relative bg-white rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden flex flex-col">
        <div className="bg-amber-600 p-8 text-white text-center">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold scripture-font mb-2">{t.regTitle}</h2>
          <p className="text-amber-100 opacity-90">{t.regSubtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-4">
            <div className="relative">
              <label className="text-xs font-bold text-amber-800 uppercase tracking-widest mb-1 block">{t.regName}</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-400" />
                <input
                  required
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="John Doe"
                  className="w-full pl-12 pr-4 py-3 bg-amber-50 border border-amber-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div className="relative">
              <label className="text-xs font-bold text-amber-800 uppercase tracking-widest mb-1 block">{t.regPlace}</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-400" />
                <input
                  required
                  type="text"
                  value={formData.place}
                  onChange={(e) => setFormData({ ...formData, place: e.target.value })}
                  placeholder="New Delhi, India"
                  className="w-full pl-12 pr-4 py-3 bg-amber-50 border border-amber-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div className="relative">
              <label className="text-xs font-bold text-amber-800 uppercase tracking-widest mb-1 block">{t.regEmail}</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-400" />
                <input
                  required
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="john@example.com"
                  className="w-full pl-12 pr-4 py-3 bg-amber-50 border border-amber-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-amber-900/20 flex items-center justify-center gap-2 group transition-all"
          >
            {t.regSubmit}
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>
      </div>
    </div>
  );
};
