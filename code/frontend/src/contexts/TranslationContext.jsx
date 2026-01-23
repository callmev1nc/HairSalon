import { createContext, useContext } from 'react';
import translations from '../translations';

export const TranslationContext = createContext();

export const TranslationProvider = ({ children, language }) => {
  const t = (key) => {
    return translations[language]?.[key] || translations['en'][key] || key;
  };

  return (
    <TranslationContext.Provider value={{ t, language }}>
      {children}
    </TranslationContext.Provider>
  );
};

export const useTranslation = () => useContext(TranslationContext);
