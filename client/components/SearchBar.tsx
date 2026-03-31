import { useState, useEffect, useRef } from 'react';
import { Search, X, Briefcase, Building2, Tag, Clock, TrendingUp, Keyboard, ChevronRight, Filter, BookOpen } from 'lucide-react';
import { jobsApi, companiesApi, coursesApi } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from 'react-i18next';

interface SearchResult {
  id: string;
  title: string;
  type: 'job' | 'company' | 'course';
  subtitle?: string;
  description?: string;
  logoUrl?: string;
  metadata?: {
    location?: string;
    salary?: string;
    industry?: string;
    category?: string;
    postedAt?: string;
    applicants?: number;
    level?: string;
    price?: number;
    rating?: number;
    instructor?: string;
  };
}

interface SearchStats {
  jobs: number;
  companies: number;
  courses: number;
}

interface RecentSearch {
  query: string;
  timestamp: number;
}

export default function SearchBar() {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searchStats, setSearchStats] = useState<SearchStats>({ jobs: 0, companies: 0, courses: 0 });
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [activeTab, setActiveTab] = useState<'all' | 'jobs' | 'companies' | 'courses'>('all');
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      try {
        const searches = JSON.parse(saved);
        setRecentSearches(searches.slice(0, 5)); // Only show last 5
      } catch (e) {
        console.error('Failed to load recent searches:', e);
      }
    }
  }, []);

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

  // Add keyboard shortcut listener (Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ctrl+K or Cmd+K to focus search
      if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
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
      // Search jobs, companies, and courses in parallel
      const [jobsResponse, companiesResponse, coursesResponse] = await Promise.all([
        // For jobs, use public endpoint without user filtering
        fetch(`/api/jobs?search=${encodeURIComponent(query)}&limit=5`).then(res => res.json()),
        companiesApi.getAll({ search: query }),
        coursesApi.getAll({ search: query })
      ]);

      console.log('[SearchBar] Jobs Response:', jobsResponse);
      console.log('[SearchBar] Companies Response:', companiesResponse);
      console.log('[SearchBar] Courses Response:', coursesResponse);

      // Transform results with more details
      const jobResults: SearchResult[] = (jobsResponse.jobs || []).slice(0, 5).map(job => ({
        id: job.id,
        title: job.title,
        type: 'job',
        subtitle: job.company?.name || 'Công ty chưa xác định',
        description: job.description?.substring(0, 120) + '...',
        logoUrl: job.company?.logoUrl || job.imageUrl,
        metadata: {
          location: job.location || 'Không xác định',
          salary: job.salaryRange || (job.salaryMin && job.salaryMax ? `${job.salaryMin} - ${job.salaryMax}` : 'Thỏa thuận'),
          postedAt: job.postedAt || job.createdAt,
          applicants: job.applicantsCount || 0,
          type: job.type,
          experienceLevel: job.experienceLevel
        }
      }));

      console.log('[SearchBar] Job Results:', jobResults);

      const companyResults: SearchResult[] = (companiesResponse.companies || []).slice(0, 5).map(company => ({
        id: company.id,
        title: company.name,
        type: 'company',
        subtitle: company.industry || 'Ngành nghề chưa xác định',
        description: company.description?.substring(0, 120) + '...',
        logoUrl: company.logoUrl,
        metadata: {
          industry: company.industry,
          location: company.location || 'Không xác định',
          size: company.size,
          website: company.website
        }
      }));

      console.log('[SearchBar] Company Results:', companyResults);

      const courseResults: SearchResult[] = (coursesResponse.courses || []).slice(0, 5).map(course => ({
        id: course.id,
        title: course.title,
        type: 'course',
        subtitle: course.instructor || 'Giảng viên',
        description: course.description?.substring(0, 100) + '...',
        logoUrl: course.image,
        metadata: {
          category: course.level,
          price: course.price,
          rating: course.rating,
          instructor: course.instructor
        }
      }));

      console.log('[SearchBar] Course Results:', courseResults);

      // Update stats
      setSearchStats({
        jobs: jobsResponse.jobs?.length || 0,
        companies: companiesResponse.companies?.length || 0,
        courses: (coursesResponse.courses?.length || 0)
      });

      // Combine all results
      const allResults = [...jobResults, ...companyResults, ...courseResults];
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
    // Save to recent searches
    saveToRecentSearches(query);
    
    setIsOpen(false);
    setQuery('');
    
    switch (result.type) {
      case 'job':
        navigate(`/jobs/${result.id}`);
        break;
      case 'company':
        navigate(`/companies/${result.id}`);
        break;
      case 'course':
        navigate(`/courses/${result.id}`);
        break;
    }
  };

  const saveToRecentSearches = (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    
    const newSearch: RecentSearch = {
      query: searchQuery,
      timestamp: Date.now()
    };
    
    setRecentSearches(prev => {
      // Remove duplicate if exists
      const filtered = prev.filter(s => s.query !== searchQuery);
      const updated = [newSearch, ...filtered].slice(0, 5);
      localStorage.setItem('recentSearches', JSON.stringify(updated));
      return updated;
    });
  };

  const removeRecentSearch = (searchQuery: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = recentSearches.filter(s => s.query !== searchQuery);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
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
      case 'course': return <BookOpen className="h-4 w-4" />;
      default: return <Search className="h-4 w-4" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'job': return t('search.type.job', 'Công việc');
      case 'company': return t('search.type.company', 'Công ty');
      case 'course': return t('search.type.course', 'Khóa học');
      default: return '';
    }
  };

  const getFilteredResults = () => {
    if (activeTab === 'all') return results;
    return results.filter(r => {
      if (activeTab === 'jobs') return r.type === 'job';
      if (activeTab === 'companies') return r.type === 'company';
      if (activeTab === 'courses') return r.type === 'course';
      return true;
    });
  };

  const formatRelativeTime = (dateString?: string) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    const now = Date.now();
    const diffInSeconds = Math.floor((now - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Vừa mới';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} phút trước`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} giờ trước`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} ngày trước`;
    return date.toLocaleDateString('vi-VN');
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
            onFocus={() => setIsOpen(true)}
            placeholder={t("search.placeholder", "Tìm kiếm công việc, công ty, kỹ năng... (Ctrl+K)")}
            className="w-full rounded-lg border border-input bg-background pl-10 pr-10 py-3 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-foreground dark:placeholder:text-slate-400"
          />
          {!query && (
            <Badge variant="secondary" className="absolute right-2 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-1 h-5 text-xs">
              <Keyboard className="h-3 w-3" />
              Ctrl K
            </Badge>
          )}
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
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 right-0 z-50 mt-2"
            style={{ maxHeight: 'calc(100vh - 200px)', position: 'relative' }}
          >
            <div className="rounded-xl border bg-popover shadow-2xl dark:border-slate-700 dark:bg-slate-800 overflow-hidden flex flex-col" style={{ maxHeight: 'inherit' }}>
              {/* Header with stats */}
              {query && results.length > 0 && (
                <div className="px-4 py-3 border-b border-border/50 dark:border-slate-700 bg-gradient-to-r from-primary/5 to-transparent">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary" className="gap-1">
                        <Briefcase className="h-3 w-3" />
                        {searchStats.jobs}
                      </Badge>
                      <Badge variant="secondary" className="gap-1">
                        <Building2 className="h-3 w-3" />
                        {searchStats.companies}
                      </Badge>
                      <Badge variant="secondary" className="gap-1">
                        <BookOpen className="h-3 w-3" />
                        {searchStats.courses}
                      </Badge>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      Tổng cộng {results.length} kết quả
                    </span>
                  </div>
                </div>
              )}

              {/* Filter Tabs */}
              {(query || recentSearches.length > 0) && (
                <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full flex flex-col" style={{ minHeight: 0, flex: 1 }}>
                  <div className="px-4 pt-3 flex-shrink-0">
                    <TabsList className="grid w-full grid-cols-4 bg-muted/50 dark:bg-slate-700/50">
                      <TabsTrigger value="all" className="text-xs sm:text-sm">Tất cả</TabsTrigger>
                      <TabsTrigger value="jobs" className="text-xs sm:text-sm">Công việc</TabsTrigger>
                      <TabsTrigger value="companies" className="text-xs sm:text-sm">Công ty</TabsTrigger>
                      <TabsTrigger value="courses" className="text-xs sm:text-sm">Khóa học</TabsTrigger>
                    </TabsList>
                  </div>

                  <TabsContent value={activeTab} className="mt-0 flex flex-col" style={{ minHeight: 0, flex: 1, margin: 0 }}>
                    <ScrollArea className="flex-1" style={{ maxHeight: 'calc(100vh - 350px)', minHeight: '300px' }}>
                      {isLoading ? (
                        <div className="p-8 text-center">
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            className="inline-block h-6 w-6 border-2 border-primary border-t-transparent rounded-full"
                          />
                          <p className="text-muted-foreground mt-3">
                            {t("search.loading", "Đang tìm kiếm...")}
                          </p>
                        </div>
                      ) : getFilteredResults().length > 0 ? (
                        <div className="py-2">
                          {getFilteredResults().map((result, index) => (
                            <motion.div
                              key={`${result.type}-${result.id}`}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.03 }}
                            >
                              <div
                                className={`px-4 py-3 cursor-pointer flex items-start gap-3 hover:bg-accent/50 transition-colors ${
                                  selectedIndex === index ? 'bg-accent' : ''
                                } dark:hover:bg-slate-700/50 dark:${selectedIndex === index ? 'bg-slate-700' : ''}`}
                                onClick={() => handleResultClick(result)}
                                onMouseEnter={() => setSelectedIndex(index)}
                              >
                                {/* Logo/Icon */}
                                <div className="flex-shrink-0 mt-0.5">
                                  {result.logoUrl ? (
                                    <img 
                                      src={result.logoUrl} 
                                      alt={result.title}
                                      className="h-8 w-8 rounded-md object-cover border border-border"
                                    />
                                  ) : (
                                    <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center">
                                      {getTypeIcon(result.type)}
                                    </div>
                                  )}
                                </div>
                                
                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <p className="text-sm font-semibold truncate text-foreground">
                                      {highlightMatch(result.title, query)}
                                    </p>
                                    <Badge variant="outline" className="text-xs shrink-0">
                                      {t(`search.type.${result.type}`, getTypeLabel(result.type))}
                                    </Badge>
                                  </div>
                                  
                                  {result.subtitle && (
                                    <p className="text-xs text-muted-foreground truncate">
                                      {highlightMatch(result.subtitle, query)}
                                    </p>
                                  )}
                                  
                                  {result.description && (
                                    <p className="text-xs text-muted-foreground/70 line-clamp-1 mt-1">
                                      {result.description}
                                    </p>
                                  )}
                                  
                                  {/* Metadata */}
                                  {result.metadata && (
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2">
                                      {result.metadata.location && (
                                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                                          📍 {result.metadata.location}
                                        </span>
                                      )}
                                      {result.metadata.salary && (
                                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                                          💰 {result.metadata.salary}
                                        </span>
                                      )}
                                      {result.metadata.postedAt && (
                                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                                          <Clock className="h-3 w-3" />
                                          {formatRelativeTime(result.metadata.postedAt)}
                                        </span>
                                      )}
                                      {result.metadata.applicants !== undefined && (
                                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                                          👥 {result.metadata.applicants} ứng viên
                                        </span>
                                      )}
                                    </div>
                                  )}
                                </div>
                                
                                {/* Arrow indicator */}
                                <ChevronRight className="h-4 w-4 text-muted-foreground/50 shrink-0" />
                              </div>
                              {index < getFilteredResults().length - 1 && (
                                <div className="border-t border-border/50 mx-4 dark:border-slate-700" />
                              )}
                            </motion.div>
                          ))}
                          
                          {/* View all results */}
                          {getFilteredResults().length < (activeTab === 'jobs' ? searchStats.jobs : 
                             activeTab === 'companies' ? searchStats.companies : searchStats.courses) && (
                            <>
                              <div className="border-t border-border/50 mx-4 mt-2" />
                              <div 
                                className="px-4 py-3 text-center text-sm text-primary hover:bg-primary/5 cursor-pointer transition-colors flex items-center justify-center gap-2"
                                onClick={() => {
                                  navigate(`/jobs?q=${encodeURIComponent(query)}`);
                                  setIsOpen(false);
                                  setQuery('');
                                }}
                              >
                                <TrendingUp className="h-4 w-4" />
                                Xem tất cả {activeTab === 'jobs' ? searchStats.jobs : 
                                  activeTab === 'companies' ? searchStats.companies : searchStats.courses} kết quả
                              </div>
                            </>
                          )}
                        </div>
                      ) : query ? (
                        <div className="p-8 text-center">
                          <Search className="mx-auto h-12 w-12 text-muted-foreground/30 mb-3" />
                          <p className="text-muted-foreground mb-4">
                            {t("search.no_results", "Không tìm thấy kết quả cho \"{{query}}\"", { query })}
                          </p>
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => {
                              navigate(`/jobs?q=${encodeURIComponent(query)}`);
                              setIsOpen(false);
                              setQuery('');
                            }}
                          >
                            Tìm kiếm trong tất cả công việc
                          </Button>
                        </div>
                      ) : null}
                    </ScrollArea>
                  </TabsContent>
                </Tabs>
              )}

              {/* Show recent searches when no query */}
              {!query && recentSearches.length > 0 && (
                <ScrollArea className="max-h-[calc(100vh-250px)] min-h-[200px]">
                  <div className="py-3">
                    <div className="px-4 pb-3 mb-3 border-b border-border/50">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          Tìm kiếm gần đây
                        </div>
                      </div>
                    </div>
                    <div>
                      {recentSearches.map((search, index) => (
                        <motion.div
                          key={`${search.query}-${search.timestamp}`}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                        >
                          <div
                            className="px-4 py-2.5 cursor-pointer flex items-center justify-between hover:bg-accent/50 transition-colors group"
                            onClick={() => {
                              setQuery(search.query);
                              inputRef.current?.focus();
                            }}
                          >
                            <div className="flex items-center gap-3">
                              <Search className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm text-foreground">{search.query}</span>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={(e) => removeRecentSearch(search.query, e)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </ScrollArea>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}