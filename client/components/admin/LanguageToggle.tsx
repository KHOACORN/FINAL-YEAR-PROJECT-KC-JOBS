import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Languages } from 'lucide-react';

interface LanguageToggleProps {
  collapsed?: boolean;
}

export default function LanguageToggle({ collapsed = false }: LanguageToggleProps) {
  const { i18n } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState(i18n.language);

  // Update language when i18n changes
  useEffect(() => {
    setCurrentLanguage(i18n.language);
  }, [i18n.language]);

  const toggleLanguage = () => {
    const newLanguage = currentLanguage === 'en' ? 'vi' : 'en';
    i18n.changeLanguage(newLanguage);
    localStorage.setItem('i18nextLng', newLanguage);
    setCurrentLanguage(newLanguage);
  };

  if (collapsed) {
    return (
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleLanguage}
        className="relative"
        title={currentLanguage === 'en' ? 'Switch to Vietnamese' : 'Chuyển sang tiếng Anh'}
      >
        <Languages className="h-5 w-5" />
        <motion.span
          key={currentLanguage}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary text-[8px] flex items-center justify-center text-primary-foreground"
        >
          {currentLanguage === 'en' ? 'VI' : 'EN'}
        </motion.span>
      </Button>
    );
  }

  return (
    <Button
      variant="ghost"
      className="w-full justify-start gap-3"
      onClick={toggleLanguage}
    >
      <Languages className="h-5 w-5 flex-shrink-0" />
      <div className="flex items-center gap-2">
        <span>{currentLanguage === 'en' ? 'Tiếng Việt' : 'English'}</span>
        <motion.span
          key={currentLanguage}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-xs px-1.5 py-0.5 rounded bg-primary/10 text-primary"
        >
          {currentLanguage === 'en' ? 'VI' : 'EN'}
        </motion.span>
      </div>
    </Button>
  );
}