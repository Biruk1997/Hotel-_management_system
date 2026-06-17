// LangContext.jsx — Global language state (English / Amharic toggle)

import { createContext, useContext, useState } from 'react';
import en from '../translations/en.js';
import am from '../translations/am.js';

const LangContext = createContext();

export const LangProvider = ({ children }) => {
  const [lang, setLang] = useState('en'); // Default language is English

  // Switch between English and Amharic
  const toggleLang = () => setLang(prev => prev === 'en' ? 'am' : 'en');

  // t = current translations object
  const t = lang === 'en' ? en : am;

  return (
    <LangContext.Provider value={{ lang, toggleLang, t }}>
      {children}
    </LangContext.Provider>
  );
};

// Custom hook — use this in any component
export const useLang = () => useContext(LangContext);