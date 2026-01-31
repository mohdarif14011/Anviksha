'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

import en from '@/locales/en.json';
import hi from '@/locales/hi.json';
import ta from '@/locales/ta.json';
import te from '@/locales/te.json';
import ml from '@/locales/ml.json';
import ur from '@/locales/ur.json';

const translations: Record<string, any> = {
  en,
  hi,
  ta,
  te,
  ml,
  ur,
};

type I18nContextType = {
  language: string;
  setLanguage: (language: string) => void;
  t: (key: string, values?: Record<string, string | number>) => string;
};

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState('en');

  const t = useCallback((key: string, values?: Record<string, string | number>) => {
    const keys = key.split('.');
    let result = translations[language];
    for (const k of keys) {
      result = result?.[k];
    }
    
    let template = result;

    if (template === undefined) {
        // Fallback to English
        let fallback = translations['en'];
        for (const fk of keys) {
            fallback = fallback?.[fk];
        }
        template = fallback;
    }

    if (template === undefined) {
        return key;
    }

    if (values) {
        return template.replace(/{(\w+)}/g, (placeholderWithBraces: string, placeholder: string) => {
            return values[placeholder] !== undefined ? String(values[placeholder]) : placeholderWithBraces;
        });
    }

    return template;
  }, [language]);

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};
