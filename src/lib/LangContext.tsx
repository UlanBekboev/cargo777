"use client";
import { createContext, useContext, useState, ReactNode } from "react";
import { translations, Locale, TranslationKeys } from "./i18n";

interface LangContextType {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: TranslationKeys;
}

const LangContext = createContext<LangContextType>({} as LangContextType);

export function LangProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("ru");
  const t = translations[locale];
  return (
    <LangContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LangContext.Provider>
  );
}

export const useLang = () => useContext(LangContext);
