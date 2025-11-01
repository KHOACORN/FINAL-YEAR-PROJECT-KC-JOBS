import { useState, useRef, useEffect } from 'react';
import { MapPin, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';

interface LocationSearchBarProps {
  location: string;
  setLocation: (location: string) => void;
}

const popularLocations = [
  "Hà Nội",
  "Hồ Chí Minh",
  "Đà Nẵng",
  "Cần Thơ",
  "Hải Phòng",
  "Biên Hòa",
  "Nha Trang",
  "Bình Dương",
  "Phú Quốc",
  "Đà Lạt",
  "Vũng Tàu",
  "Quy Nhơn",
  "Huế",
  "Thanh Hóa",
  "Hải Dương",
  "Bắc Ninh",
  "Hà Tĩnh",
  "Vĩnh Phúc",
  "Long An",
  "Bà Rịa - Vũng Tàu"
];

export default function LocationSearchBar({ location, setLocation }: LocationSearchBarProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [filteredLocations, setFilteredLocations] = useState<string[]>(popularLocations);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return;

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          setSelectedIndex(prev => 
            prev < filteredLocations.length - 1 ? prev + 1 : prev
          );
          break;
        case 'ArrowUp':
          event.preventDefault();
          setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
          break;
        case 'Enter':
          event.preventDefault();
          if (selectedIndex >= 0 && filteredLocations[selectedIndex]) {
            handleLocationSelect(filteredLocations[selectedIndex]);
          }
          break;
        case 'Escape':
          event.preventDefault();
          setIsOpen(false);
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredLocations, selectedIndex]);

  // Filter locations when input changes
  useEffect(() => {
    if (location.trim() === '') {
      setFilteredLocations(popularLocations);
      setSelectedIndex(-1);
    } else {
      const filtered = popularLocations.filter(loc => 
        loc.toLowerCase().includes(location.toLowerCase())
      );
      setFilteredLocations(filtered);
      setSelectedIndex(-1);
    }
  }, [location]);

  const handleLocationSelect = (selectedLocation: string) => {
    setLocation(selectedLocation);
    setIsOpen(false);
    setSelectedIndex(-1);
  };

  const clearLocation = () => {
    setLocation('');
    inputRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex-1">
        <input
          ref={inputRef}
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          onFocus={() => setIsOpen(true)}
          placeholder={t("location.placeholder", "Tỉnh/Thành phố")}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-foreground dark:placeholder:text-slate-400"
        />
        {location && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 h-6 w-6 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            onClick={clearLocation}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 right-0 z-50 mt-2 rounded-lg border bg-popover shadow-lg dark:border-slate-700 dark:bg-slate-800 max-h-60 overflow-hidden"
          >
            <div className="max-h-60 overflow-y-auto">
              {filteredLocations.length > 0 ? (
                <div className="py-1">
                  {filteredLocations.map((loc, index) => (
                    <motion.div
                      key={loc}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.02 }}
                    >
                      <div
                        className={`px-4 py-2 cursor-pointer flex items-center gap-2 hover:bg-accent ${
                          selectedIndex === index ? 'bg-accent' : ''
                        } dark:hover:bg-slate-700 ${
                          selectedIndex === index ? 'dark:bg-slate-700' : ''
                        }`}
                        onClick={() => handleLocationSelect(loc)}
                        onMouseEnter={() => setSelectedIndex(index)}
                      >
                        <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <span className="text-sm truncate">{loc}</span>
                      </div>
                      {index < filteredLocations.length - 1 && (
                        <div className="border-t border-border/50 mx-4 dark:border-slate-700" />
                      )}
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-center text-muted-foreground text-sm">
                  {t("location.no_results", "Không tìm thấy địa điểm")}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}