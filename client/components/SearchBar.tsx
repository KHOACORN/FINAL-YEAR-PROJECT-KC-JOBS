import { useState, useEffect, useRef } from 'react';
import { Search, X, Briefcase, Building2, Tag } from 'lucide-react';
import { jobsApi, companiesApi, skillsApi } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useTranslation } from 'react-i18next';

interface SearchResult {
  id: string;
  title: string;
  type: 'job' | 'company' | 'skill';
  subtitle?: string;
  metadata?: {
    location?: string;
    salary?: string;
    industry?: string;
  };
}

export default function SearchBar() {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // Close search when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close search with Escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setQuery('');
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return;

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          setSelectedIndex(prev => 
            prev < results.length - 1 ? prev + 1 : prev
          );
          break;
        case 'ArrowUp':
          event.preventDefault();
          setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
          break;
        case 'Enter':
          event.preventDefault();
          if (selectedIndex >= 0 && results[selectedIndex]) {
            handleResultClick(results[selectedIndex]);
          } else if (query.trim()) {
            // Search all if no selection
            navigate(`/jobs?q=${encodeURIComponent(query)}`);
            setIsOpen(false);
            setQuery('');
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, selectedIndex, query, navigate]);

  // Search when query changes
  useEffect(() => {
    if (query.trim() === '') {
      setResults([]);
      setIsLoading(false);
      setSelectedIndex(-1);
      return;
    }

    const searchTimeout = setTimeout(() => {
      performSearch();
    }, 300);

    return () => clearTimeout(searchTimeout);
  }, [query]);

  const performSearch = async () => {
    if (query.trim() === '') return;
    
    setIsLoading(true);
    setSelectedIndex(-1);
    
    try {
      // Search jobs, companies, and skills in parallel
      const [jobsResponse, companiesResponse, skillsResponse] = await Promise.all([
        jobsApi.getAll({ search: query }),
        companiesApi.getAll({ search: query }),
        skillsApi.getAll({ search: query })
      ]);

      // Transform results
      const jobResults: SearchResult[] = jobsResponse.jobs.slice(0, 3).map(job => ({
        id: job.id,
        title: job.title,
        type: 'job',
        subtitle: job.company?.name,
        metadata: {
          location: job.location,
          salary: job.salaryRange
        }
      }));

      const companyResults: SearchResult[] = companiesResponse.companies.slice(0, 3).map(company => ({
        id: company.id,
        title: company.name,
        type: 'company',
        subtitle: company.industry,
        metadata: {
          industry: company.industry
        }
      }));

      const skillResults: SearchResult[] = skillsResponse.data.slice(0, 3).map(skill => ({
        id: skill.id,
        title: skill.name,
        type: 'skill',
        subtitle: skill.category
      }));

      // Combine and limit results
      const allResults = [...jobResults, ...companyResults, ...skillResults].slice(0, 8);
      setResults(allResults);
      setIsOpen(true);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResultClick = (result: SearchResult) => {
    setIsOpen(false);
    setQuery('');
    
    switch (result.type) {
      case 'job':
        navigate(`/jobs/${result.id}`);
        break;
      case 'company':
        navigate(`/companies/${result.id}`);
        break;
      case 'skill':
        navigate(`/jobs?skill=${result.id}`);
        break;
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/jobs?q=${encodeURIComponent(query)}`);
      setIsOpen(false);
      setQuery('');
    }
  };

  const clearSearch = () => {
    setQuery('');
    setResults([]);
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'job': return <Briefcase className="h-4 w-4" />;
      case 'company': return <Building2 className="h-4 w-4" />;
      case 'skill': return <Tag className="h-4 w-4" />;
      default: return <Search className="h-4 w-4" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'job': return 'Công việc';
      case 'company': return 'Công ty';
      case 'skill': return 'Kỹ năng';
      default: return '';
    }
  };

  const highlightMatch = (text: string, query: string) => {
    if (!query) return text;
    
    const regex = new RegExp(`(${query})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => 
      regex.test(part) ? (
        <span key={index} className="font-semibold text-primary bg-primary/10 dark:bg-primary/20">
          {part}
        </span>
      ) : part
    );
  };

  return (
    <div ref={searchRef} className="relative w-full">
      <div className="relative max-w-2xl mx-auto">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query && setIsOpen(true)}
            placeholder={t("search.placeholder", "Tìm kiếm công việc, công ty, kỹ năng...")}
            className="w-full rounded-lg border border-input bg-background pl-10 pr-10 py-3 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-foreground dark:placeholder:text-slate-400"
          />
          {query && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 h-6 w-6 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              onClick={clearSearch}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (query || results.length > 0) && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 right-0 z-50 mt-2 rounded-lg border bg-popover shadow-lg dark:border-slate-700 dark:bg-slate-800"
          >
            <ScrollArea className="max-h-96">
              {isLoading ? (
                <div className="p-4 text-center text-muted-foreground">
                  {t("search.loading", "Đang tìm kiếm...")}
                </div>
              ) : results.length > 0 ? (
                <div className="py-2">
                  {results.map((result, index) => (
                    <motion.div
                      key={`${result.type}-${result.id}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <div
                        className={`px-4 py-3 cursor-pointer flex items-start gap-3 hover:bg-accent ${
                          selectedIndex === index ? 'bg-accent' : ''
                        } dark:hover:bg-slate-700 dark:${selectedIndex === index ? 'bg-slate-700' : ''}`}
                        onClick={() => handleResultClick(result)}
                        onMouseEnter={() => setSelectedIndex(index)}
                      >
                        <div className="mt-0.5 text-muted-foreground">
                          {getTypeIcon(result.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium truncate">
                              {highlightMatch(result.title, query)}
                            </p>
                            <span className="text-xs bg-muted px-1.5 py-0.5 rounded text-muted-foreground">
                              {t(`search.type.${result.type}`, getTypeLabel(result.type))}
                            </span>
                          </div>
                          {result.subtitle && (
                            <p className="text-xs text-muted-foreground truncate mt-1">
                              {highlightMatch(result.subtitle, query)}
                            </p>
                          )}
                          {result.metadata && (
                            <div className="flex items-center gap-2 mt-1">
                              {result.metadata.location && (
                                <span className="text-xs text-muted-foreground">
                                  📍 {result.metadata.location}
                                </span>
                              )}
                              {result.metadata.salary && (
                                <span className="text-xs text-muted-foreground">
                                  💰 {result.metadata.salary}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      {index < results.length - 1 && (
                        <div className="border-t border-border/50 mx-4 dark:border-slate-700" />
                      )}
                    </motion.div>
                  ))}
                  <div className="border-t border-border/50 mx-4 mt-2" />
                  <div 
                    className="px-4 py-2 text-center text-xs text-muted-foreground hover:bg-accent cursor-pointer"
                    onClick={() => {
                      navigate(`/jobs?q=${encodeURIComponent(query)}`);
                      setIsOpen(false);
                      setQuery('');
                    }}
                  >
                    {t("search.view_all_results", "Xem tất cả kết quả cho \"{{query}}\"", { query })}
                  </div>
                </div>
              ) : query ? (
                <div className="p-8 text-center">
                  <Search className="mx-auto h-8 w-8 text-muted-foreground/50 mb-2 dark:text-slate-500" />
                  <p className="text-muted-foreground dark:text-slate-400">
                    {t("search.no_results", "Không tìm thấy kết quả cho \"{{query}}\"", { query })}
                  </p>
                  <Button
                    variant="link"
                    className="mt-2 h-auto p-0 text-primary"
                    onClick={() => {
                      navigate(`/jobs?q=${encodeURIComponent(query)}`);
                      setIsOpen(false);
                      setQuery('');
                    }}
                  >
                    {t("search.search_all_jobs", "Tìm kiếm trong tất cả công việc")}
                  </Button>
                </div>
              ) : null}
            </ScrollArea>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}