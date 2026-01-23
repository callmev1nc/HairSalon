import { useContext } from 'react';
import { TranslationContext } from '../contexts/TranslationContext';

export const useTranslation = () => {
  const { t, language } = useContext(TranslationContext);
  return { t, language };
};
