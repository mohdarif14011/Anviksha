'use client';

import React, { createContext, useContext, useCallback, ReactNode } from 'react';
import en from '@/locales/en.json';

const translations: Record<string, any> = {
  en,
};

type I18nContextType = {
  t: (key: string, values?: Record<string, string | number>) => string;
};

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const t = useCallback((key: string, values?: Record<string, string | number>) => {
    const keys = key.split('.');
    let template = translations.en;
    for (const k of keys) {
      template = template?.[k];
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
  }, []);

  return (
    <I18nContext.Provider value={{ t }}>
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
