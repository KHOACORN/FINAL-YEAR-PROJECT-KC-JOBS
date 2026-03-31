import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslation } from "react-i18next";
import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Briefcase, 
  MapPin, 
  Clock, 
  Building, 
  Filter, 
  DollarSign,
  BookmarkPlus,
  Share2,
  Search,
  Loader2,
  CheckCircle2
} from "lucide-react";
import { motion } from "framer-motion";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Upload, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/AuthProvider";

// Type definitions
interface Job {
  id: string;
  title: string;
  company: {
    id: string;
    name: string;
    logoUrl: string | null;
  };
  location: string;
  type: string;
  salary: string;
  posted: string;
  logo: string;
  imageUrl: string | null;
  description: string;
  skills: string[];
}

// Helper function to format API job data
const formatJob = (apiJob: any): Job => {
  const formatSalary = () => {
    if (apiJob.salaryMin && apiJob.salaryMax) {
      const min = (apiJob.salaryMin / 1000000).toFixed(0);
      const max = (apiJob.salaryMax / 1000000).toFixed(0);
      return `${min}M - ${max}M VND`;
    }
    return 'Thỏa thuận';
  };

  const formatPosted = () => {
    const now = new Date();
    const created = new Date(apiJob.createdAt);
    const diffInDays = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Hôm nay';
    if (diffInDays === 1) return '1 ngày trước';
    if (diffInDays < 7) return `${diffInDays} ngày trước`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} tuần trước`;
    return `${Math.floor(diffInDays / 30)} tháng trước`;
  };

  const formatType = (type: string) => {
    return type.toLowerCase().replace('_', '-');
  };

  return {
    id: apiJob.id,
    title: apiJob.title,
    company: {
      id: apiJob.company.id,
      name: apiJob.company.name,
      logoUrl: apiJob.company.logoUrl
    },
    location: apiJob.location,
    type: formatType(apiJob.type),
    salary: formatSalary(),
    posted: formatPosted(),
    logo: apiJob.company.logoUrl || `https://api.dicebear.com/7.x/shapes/svg?seed=${apiJob.company.name}&backgroundColor=4f46e5`,
    imageUrl: apiJob.imageUrl || null,
    description: apiJob.description,
    skills: apiJob.skills.map((s: any) => s.name)
  };
};

export default function Jobs() {
  const { t } = useTranslation();
  const { user: authUser, token } = useAuth();
  const [searchParams] = useSearchParams();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    keyword: searchParams.get("q") || "",
    location: searchParams.get("l") || "",
    jobType: "all",
  });
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalJobs, setTotalJobs] = useState(0);
  const jobsPerPage = 20; // Show 20 jobs per page
  
  // Add state for saved jobs
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());



  const CompanyLogo = ({ job }: { job: Job }) => {
    // Load company image from localStorage using company ID as key
    const [companyImage, setCompanyImage] = useState<string | null>(null);
    
    useEffect(() => {
      const storedImage = localStorage.getItem(`companyImage_${job.company.id}`);
      if (storedImage) {
        setCompanyImage(storedImage);
      }
    }, [job.company.id]);

    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        if (file.size > 2 * 1024 * 1024) { // 2MB limit
          toast.error("Kích thước file không được vượt quá 2MB!");
          return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result as string;
          // Update state
          setCompanyImage(result);
          // Save to localStorage using company ID as key instead of name
          localStorage.setItem(`companyImage_${job.company.id}`, result);
          toast.success(`Ảnh công ty đã được cập nhật!`);
        };
        reader.readAsDataURL(file);
      }
    };

    const removeImage = () => {
      setCompanyImage(null);
      // Remove from localStorage using company ID as key
      localStorage.removeItem(`companyImage_${job.company.id}`);
      toast.success(`Ảnh công ty đã được xóa!`);
    };

    return (
      <div className="relative group">
        <Avatar className="h-14 w-14 rounded-xl shadow-md ring-2 ring-primary/10 border border-slate-200/50 dark:border-slate-700">
          <AvatarImage 
            src={job.imageUrl || companyImage || job.logo} 
            alt={job.company.name} 
            className="object-cover rounded-xl" 
          />
          <AvatarFallback className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl border border-slate-200/50 dark:border-slate-700">
            {job.company.name.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        
        {/* Upload button - appears on hover for admins or employers */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <label 
            className="cursor-pointer bg-black/50 rounded-full p-1"
            aria-label={`Upload image for ${job.company.name}`}
          >
            <Upload className="h-4 w-4 text-white" />
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
              aria-label={`Upload image for ${job.company.name}`}
            />
          </label>
        </div>
      </div>
    );
  };

  // Fetch jobs from API
  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const params = new URLSearchParams();
        
        // Map filters to API params
        if (filters.keyword) params.append('title', filters.keyword);
        if (filters.location) params.append('location', filters.location);
        if (filters.jobType && filters.jobType !== 'all') {
          // Convert full-time -> FULL_TIME
          const apiType = filters.jobType.toUpperCase().replace('-', '_');
          params.append('type', apiType);
        }
        
        // Add pagination params
        params.append('page', currentPage.toString());
        params.append('limit', jobsPerPage.toString());

        const response = await fetch(`/api/jobs?${params}`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch jobs');
        }

        const data = await response.json();
        
        // API returns { jobs: [...], pagination: {...} }
        const formattedJobs = data.jobs.map(formatJob);
        setJobs(formattedJobs);
        
        // Update pagination info
        if (data.pagination) {
          setTotalPages(data.pagination.totalPages);
          setTotalJobs(data.pagination.total);
        }
      } catch (err) {
        console.error('Error fetching jobs:', err);
        setError('Không thể tải danh sách công việc. Vui lòng thử lại sau.');
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [filters, currentPage]);

  // Load saved jobs on mount
  useEffect(() => {
    const fetchSavedJobs = async () => {
      if (!token) return;
      
      try {
        const response = await fetch('/api/user/saved-jobs', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        
        if (response.ok) {
          const data = await response.json();
          const savedJobIds = new Set<string>(data.data.map((job: any) => job.id));
          setSavedJobs(savedJobIds);
        }
      } catch (error) {
        console.error('Error fetching saved jobs:', error);
      }
    };
    
    fetchSavedJobs();
  }, [token]);
  
  // Function to save a job
  const handleSaveJob = async (jobId: string) => {
    if (!token) {
      toast.error('Vui lòng đăng nhập để lưu công việc');
      return;
    }
    
    try {
      const response = await fetch('/api/user/saved-jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ jobId }),
      });
      
      if (response.ok) {
        setSavedJobs(prev => new Set(prev).add(jobId));
        toast.success('Đã lưu công việc');
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Không thể lưu công việc');
      }
    } catch (error) {
      console.error('Error saving job:', error);
      toast.error('Không thể lưu công việc');
    }
  };
  
  // Function to unsave a job
  const handleUnsaveJob = async (jobId: string) => {
    if (!token) {
      toast.error('Vui lòng đăng nhập để bỏ lưu công việc');
      return;
    }
    
    try {
      const response = await fetch(`/api/user/saved-jobs/${jobId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        setSavedJobs(prev => {
          const newSet = new Set(prev);
          newSet.delete(jobId);
          return newSet;
        });
        toast.success('Đã bỏ lưu công việc');
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Không thể bỏ lưu công việc');
      }
    } catch (error) {
      console.error('Error unsaving job:', error);
      toast.error('Không thể bỏ lưu công việc');
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
          <motion.h1 
            className="text-3xl font-bold"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {t("jobs.title", "Tìm kiếm công việc")}
          </motion.h1>
        </div>
        
        {/* Bộ lọc */}
        <motion.div 
          className="bg-card rounded-lg p-4 mb-8 shadow-sm border border-slate-200/50 dark:border-slate-700"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Input 
                placeholder={t("jobs.search_placeholder", "Tìm kiếm theo chức danh, kỹ năng...")}
                value={filters.keyword}
                onChange={(e) => setFilters({...filters, keyword: e.target.value})}
                className="w-full pl-9"
              />
              <Search className="h-4 w-4 absolute left-3 top-3 text-muted-foreground" />
            </div>
            <div className="flex-1 relative">
              <Input 
                placeholder={t("jobs.location_placeholder", "Địa điểm")}
                value={filters.location}
                onChange={(e) => setFilters({...filters, location: e.target.value})}
                className="w-full pl-9"
              />
              <MapPin className="h-4 w-4 absolute left-3 top-3 text-muted-foreground" />
            </div>
            <div className="w-full md:w-48">
              <Select 
                value={filters.jobType} 
                onValueChange={(value) => setFilters({...filters, jobType: value})}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={t("jobs.job_type", "Loại công việc")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('jobs.job_type.all', 'Tất cả')}</SelectItem>
                  <SelectItem value="full-time">
                    <div className="flex items-center">
                      <span className="md:hidden">{t("jobs.job_type.full_time_short", "Toàn TG")}</span>
                      <span className="hidden md:inline">{t("jobs.job_type.full_time", "Toàn thời gian")}</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="part-time">
                    <div className="flex items-center">
                      <span className="md:hidden">{t("jobs.job_type.part_time_short", "Bán TG")}</span>
                      <span className="hidden md:inline">{t("jobs.job_type.part_time", "Bán thời gian")}</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="internship">
                    <div className="flex items-center">
                      <span className="md:hidden">{t("jobs.job_type.internship_short", "Thực tập")}</span>
                      <span className="hidden md:inline">{t("jobs.job_type.internship", "Thực tập sinh")}</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="remote">
                    <div className="flex items-center">
                      <span className="md:hidden">{t("jobs.job_type.remote_short", "Từ xa")}</span>
                      <span className="hidden md:inline">{t("jobs.job_type.remote", "Làm từ xa")}</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="md:w-auto w-full">
                  <Filter className="h-4 w-4 mr-2" />
                  <span className="md:inline hidden">{t("jobs.advanced_filter", "Bộ lọc nâng cao")}</span>
                  <span className="md:hidden inline">{t("jobs.advanced_filter", "Bộ lọc")}</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <SheetHeader>
                  <SheetTitle>{t('jobs.advanced_filter', 'Bộ lọc nâng cao')}</SheetTitle>
                  <SheetDescription>
                    {t('jobs.advanced_filter_desc', 'Tùy chỉnh tìm kiếm của bạn với các bộ lọc chi tiết')}
                  </SheetDescription>
                </SheetHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">{t('jobs.filter.salary', 'Mức lương')}</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <Button variant="outline" size="sm" className="text-xs">{t('jobs.filter.salary_ranges.under_15m', 'Dưới 15M')}</Button>
                      <Button variant="outline" size="sm" className="text-xs">{t('jobs.filter.salary_ranges.15m_25m', '15M - 25M')}</Button>
                      <Button variant="outline" size="sm" className="text-xs">{t('jobs.filter.salary_ranges.25m_40m', '25M - 40M')}</Button>
                      <Button variant="outline" size="sm" className="text-xs">{t('jobs.filter.salary_ranges.above_40m', 'Trên 40M')}</Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">{t('jobs.filter.experience', 'Kinh nghiệm')}</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <Button variant="outline" size="sm" className="text-xs whitespace-nowrap">{t('jobs.filter.experience_levels.fresh', 'Mới TN')}</Button>
                      <Button variant="outline" size="sm" className="text-xs whitespace-nowrap">{t('jobs.filter.experience_levels.1_3_years', '1-3 năm')}</Button>
                      <Button variant="outline" size="sm" className="text-xs whitespace-nowrap">{t('jobs.filter.experience_levels.3_5_years', '3-5 năm')}</Button>
                      <Button variant="outline" size="sm" className="text-xs whitespace-nowrap">{t('jobs.filter.experience_levels.5_plus_years', '5+ năm')}</Button>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2 mt-4">
                  <Button variant="outline">{t('jobs.filter.reset', 'Đặt lại')}</Button>
                  <Button>{t('jobs.filter.apply', 'Áp dụng')}</Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </motion.div>
        
        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">{t('jobs.loading', 'Đang tải...')}</span>
          </div>
        )}

        {/* Job count info */}
        {!loading && !error && totalJobs > 0 && (
          <div className="mb-4 text-sm text-muted-foreground">
            Tìm thấy <span className="font-semibold text-foreground">{totalJobs}</span> công việc
            {totalPages > 1 && (
              <span className="ml-2">• Trang <span className="font-semibold text-foreground">{currentPage}</span>/{totalPages}</span>
            )}
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-12">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 mb-4">
              <Briefcase className="h-6 w-6 text-destructive" />
            </div>
            <h3 className="text-lg font-medium text-destructive">{error}</h3>
            <Button className="mt-4" onClick={() => window.location.reload()}>
              {t('jobs.retry', 'Thử lại')}
            </Button>
          </div>
        )}
        
        {/* Danh sách công việc */}
        {!loading && !error && (
          <div className="grid grid-cols-1 gap-4">
            {jobs.length > 0 ? (
              jobs.map((job, index) => (
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 border border-slate-200/50 hover:border-slate-200/70 dark:border-slate-700 dark:hover:border-slate-600">
                    <CardHeader className="flex flex-row items-start gap-3 pb-2">
                      <CompanyLogo job={job} />
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg sm:text-xl hover:text-primary transition-colors truncate">
                          <Link to={`/jobs/${job.id}`}>{job.title}</Link>
                        </CardTitle>
                        <CardDescription className="flex items-center gap-1 text-sm truncate">
                          <Building className="h-3 w-3 flex-shrink-0" />
                          <span className="truncate">{job.company.name}</span>
                        </CardDescription>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge variant={job.type === 'full-time' ? 'default' : job.type === 'part-time' ? 'secondary' : 'outline'} className="ml-auto text-xs whitespace-nowrap">
                          {t(`jobs.job_type.${job.type.replace('-', '_')}`)}
                        </Badge>
                        <span className="text-xs sm:text-sm text-muted-foreground flex items-center whitespace-nowrap">
                          <Clock className="h-3 w-3 mr-1 flex-shrink-0" /> 
                          <span className="truncate">{job.posted}</span>
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent className="pb-2">
                      <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mb-3">
                        <div className="flex items-center gap-1 min-w-0">
                          <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                          <span className="truncate">{job.location}</span>
                        </div>
                        <div className="flex items-center gap-1 min-w-0">
                          <DollarSign className="h-3.5 w-3.5 flex-shrink-0" />
                          <span className="truncate">{job.salary}</span>
                        </div>
                      </div>
                      
                      {/* Job Description */}
                      <p className="text-sm line-clamp-2 mb-3 text-slate-700 dark:text-slate-300">
                        {job.description}
                      </p>
                      
                      {/* Required Skills */}
                      {job.skills && job.skills.length > 0 && (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 text-primary" />
                            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                              Kỹ năng yêu cầu:
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {job.skills.map((skill, i) => (
                              <Badge key={i} variant="secondary" className="bg-secondary/30 hover:bg-secondary/50 transition-colors text-xs">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="flex justify-between pt-2">
                      <Button variant="outline" size="sm" asChild className="hover:bg-primary hover:text-primary-foreground transition-colors text-sm">
                        <Link to={`/jobs/${job.id}`}>{t('jobs.view_detail', 'Xem chi tiết')}</Link>
                      </Button>
                      <div className="flex gap-1">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 hover:text-primary transition-colors"
                                onClick={() => {
                                  if (savedJobs.has(job.id)) {
                                    handleUnsaveJob(job.id);
                                  } else {
                                    handleSaveJob(job.id);
                                  }
                                }}
                              >
                                <BookmarkPlus className={`h-4 w-4 ${savedJobs.has(job.id) ? 'fill-primary text-primary' : ''}`} />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>{savedJobs.has(job.id) ? t('jobs.unsave_job', 'Bỏ lưu công việc') : t('jobs.save_job', 'Lưu công việc')}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-primary transition-colors">
                                <Share2 className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>{t('jobs.share', 'Chia sẻ')}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-12">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-muted mb-4">
                  <Briefcase className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium">{t("jobs.no_results", "Không tìm thấy công việc nào")}</h3>
                <p className="text-muted-foreground mt-2">
                  {t("jobs.try_different", "Hãy thử tìm kiếm với từ khóa khác hoặc điều chỉnh bộ lọc")}
                </p>
                <Button className="mt-4" onClick={() => setFilters({ keyword: "", location: "", jobType: "all" })}>
                  {t("jobs.clear_filters", "Xóa bộ lọc")}
                </Button>
              </div>
            )}
          </div>
        )}
        
        {/* Pagination Controls */}
        {!loading && !error && totalPages > 1 && (
          <div className="mt-8 flex justify-center items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              ← Trước
            </Button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                
                return (
                  <Button
                    key={pageNum}
                    variant={currentPage === pageNum ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(pageNum)}
                    className="w-10"
                  >
                    {pageNum}
                  </Button>
                );
              })}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              Sau →
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}