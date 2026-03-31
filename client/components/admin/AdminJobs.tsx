import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Search, Edit, Trash2, Plus, Briefcase, Eye, ToggleLeft, ToggleRight, Ban, Building2, MapPin, DollarSign, Clock } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MobileTable, MobileCardWrapper } from '@/components/ui/mobile-table';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTouchFriendly, useResponsiveText } from '@/hooks/use-touch-friendly';
import { adminJobsApi, adminUtils } from '@/lib/adminApi';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface Job {
  id: string;
  title: string;
  type: string;
  location?: string;
  salaryMin?: number;
  salaryMax?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  imageUrl?: string; // Add job image URL
  company?: {
    id: string;
    name: string;
    logoUrl?: string;
  };
  _count?: {
    applications?: number;
  };
}

export default function AdminJobs() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const touch = useTouchFriendly();
  const textStyles = useResponsiveText();
  
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchJobs();
  }, [currentPage, typeFilter, statusFilter]);

  // Add effect to refresh jobs when navigating back from create page
  useEffect(() => {
    const handleBeforeUnload = () => {
      // This will trigger when component mounts/unmounts
      fetchJobs();
    };
    
    // Call it immediately when component mounts
    handleBeforeUnload();
    
    // Listen for beforeunload event
    window.addEventListener('beforeunload', handleBeforeUnload);
    
    // Cleanup
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params: any = {
        page: currentPage,
        limit: 10,
      };
      
      if (searchTerm && searchTerm.trim()) {
        params.search = searchTerm.trim();
      }
      
      if (typeFilter) {
        params.type = typeFilter;
      }
      
      if (statusFilter === 'active') {
        params.isActive = true;
      } else if (statusFilter === 'inactive') {
        params.isActive = false;
      }
      
      const response = await adminJobsApi.getAll(params);
      
      setJobs(response.jobs || []);
      setTotalPages(response.pagination?.totalPages || 1);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch jobs';
      console.error('Failed to fetch jobs:', err);
      setError(errorMessage);
      toast.error('Failed to fetch jobs');
      
      if (errorMessage.includes('401') || errorMessage.includes('token') || errorMessage.includes('Unauthorized')) {
        navigate('/admin/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    fetchJobs();
  };

  const handleToggleStatus = async (jobId: string, currentStatus: boolean) => {
    try {
      await adminJobsApi.update(jobId, { isActive: !currentStatus });
      toast.success(`Job ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
      fetchJobs();
    } catch (error) {
      toast.error('Failed to update job status');
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm('Are you sure you want to delete this job?')) return;
    
    try {
      await adminJobsApi.delete(jobId);
      toast.success('Job deleted successfully');
      fetchJobs();
    } catch (error) {
      toast.error('Failed to delete job');
    }
  };

  const getJobTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'FULL_TIME': 'bg-blue-500/20 text-blue-700 border-blue-500/30',
      'PART_TIME': 'bg-green-500/20 text-green-700 border-green-500/30',
      'CONTRACT': 'bg-purple-500/20 text-purple-700 border-purple-500/30',
      'INTERN': 'bg-orange-500/20 text-orange-700 border-orange-500/30',
      'REMOTE': 'bg-pink-500/20 text-pink-700 border-pink-500/30',
    };
    return colors[type] || 'bg-gray-500/20 text-gray-700 border-gray-500/30';
  };

  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return 'Negotiable';
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`;
    if (min) return `From $${min.toLocaleString()}`;
    if (max) return `Up to $${max.toLocaleString()}`;
    return 'Negotiable';
  };

  // Mobile Job Card Component
  const JobMobileCard = ({ job }: { job: Job }) => (
    <MobileCardWrapper>
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold flex-shrink-0 overflow-hidden">
              {job.imageUrl ? (
                <img 
                  src={job.imageUrl} 
                  alt={job.title} 
                  className="h-full w-full object-cover" 
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const parent = target.parentElement;
                    if (parent) {
                      const icon = document.createElement('div');
                      icon.className = 'flex items-center justify-center h-full w-full';
                      icon.innerHTML = '<svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>';
                      parent.appendChild(icon);
                    }
                  }}
                />
              ) : (
                <Briefcase className="h-6 w-6" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm truncate">{job.title}</h3>
              {job.company && (
                <p className="text-xs text-muted-foreground truncate mt-0.5">{job.company.name}</p>
              )}
              <div className="flex flex-wrap gap-1.5 mt-2">
                <Badge variant="outline" className={cn("text-xs", getJobTypeColor(job.type))}>
                  {job.type.replace('_', ' ')}
                </Badge>
                <Badge variant={job.isActive ? 'default' : 'secondary'} className="text-xs">
                  {job.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </div>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className={cn(touch.button, "h-9 w-9 flex-shrink-0")}>
                <Eye className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleToggleStatus(job.id, job.isActive)}>
                {job.isActive ? (
                  <>
                    <ToggleLeft className="h-4 w-4 mr-2" />
                    {t('admin.jobs.actions.deactivate')}
                  </>
                ) : (
                  <>
                    <ToggleRight className="h-4 w-4 mr-2" />
                    {t('admin.jobs.actions.activate')}
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Edit className="h-4 w-4 mr-2" />
                {t('admin.jobs.actions.edit')}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleDeleteJob(job.id)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {t('admin.jobs.actions.delete')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Info */}
        <div className="space-y-2 text-xs">
          {job.location && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="truncate">{job.location}</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-muted-foreground">
            <DollarSign className="h-3.5 w-3.5 flex-shrink-0" />
            <span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-3.5 w-3.5 flex-shrink-0" />
            <span>Posted {adminUtils.formatDate(job.createdAt)}</span>
          </div>
        </div>

        {/* Stats */}
        {job._count && (
          <div className="pt-2 border-t flex items-center justify-between text-xs">
            <span className="text-muted-foreground">
              {job._count.applications || 0} applications
            </span>
            <span className="text-muted-foreground">
              Updated {adminUtils.formatDate(job.updatedAt || job.createdAt)}
            </span>
          </div>
        )}
      </div>
    </MobileCardWrapper>
  );

  // Desktop Job Row Component
  const JobDesktopRow = ({ job, index }: { job: Job; index: number }) => (
    <motion.div
      key={job.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
    >
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div className="h-14 w-14 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold flex-shrink-0 overflow-hidden">
          {job.imageUrl ? (
            <img 
              src={job.imageUrl} 
              alt={job.title} 
              className="h-full w-full object-cover" 
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                const parent = target.parentElement;
                if (parent) {
                  const icon = document.createElement('div');
                  icon.className = 'flex items-center justify-center h-full w-full';
                  icon.innerHTML = '<svg class="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>';
                  parent.appendChild(icon);
                }
              }}
            />
          ) : (
            <Briefcase className="h-7 w-7" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold truncate">{job.title}</h3>
          <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
            {job.company && (
              <span className="flex items-center gap-1">
                <Building2 className="h-3 w-3" />
                {job.company.name}
              </span>
            )}
            {job.location && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {job.location}
              </span>
            )}
            <span className="flex items-center gap-1">
              <DollarSign className="h-3 w-3" />
              {formatSalary(job.salaryMin, job.salaryMax)}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="outline" className={getJobTypeColor(job.type)}>
              {job.type.replace('_', ' ')}
            </Badge>
            <Badge variant={job.isActive ? 'default' : 'secondary'}>
              {job.isActive ? 'Active' : 'Inactive'}
            </Badge>
            {job._count && (
              <Badge variant="outline">
                {job._count.applications || 0} applications
              </Badge>
            )}
            <span className="text-xs text-muted-foreground">
              {adminUtils.formatDate(job.createdAt)}
            </span>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-2 flex-shrink-0">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleToggleStatus(job.id, job.isActive)}
          title={job.isActive ? t('admin.jobs.actions.deactivate') : t('admin.jobs.actions.activate')}
        >
          {job.isActive ? (
            <ToggleRight className="h-4 w-4" />
          ) : (
            <ToggleLeft className="h-4 w-4" />
          )}
        </Button>

        <Button
          variant="outline"
          size="sm"
          title={t('admin.jobs.actions.edit')}
        >
          <Edit className="h-4 w-4" />
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => handleDeleteJob(job.id)}
          className="text-red-500 hover:text-red-600"
          title={t('admin.jobs.actions.delete')}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">{t('admin.jobs.loading')}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] px-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <Ban className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">{t('admin.jobs.error.title')}</h3>
              <p className="text-muted-foreground mb-4 text-sm">{error}</p>
              <Button onClick={fetchJobs} className={touch.button}>
                {t('admin.jobs.error.retry')}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className={cn(textStyles.h1)}>{t('admin.jobs.title')}</h1>
          <p className={cn(textStyles.small, "text-muted-foreground mt-1")}>
            {t('admin.jobs.subtitle')}
          </p>
        </div>
        <Button 
          className={cn(touch.button, "w-full sm:w-auto")}
          onClick={() => navigate('/admin/jobs/new')}
        >
          <Plus className="h-4 w-4 mr-2" />
          {t('admin.jobs.add_new')}
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className={touch.card}>
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">{t('admin.jobs.stats.total')}</p>
                <p className="text-xl sm:text-2xl font-bold">{jobs.length}</p>
              </div>
              <div className="p-2 sm:p-3 bg-blue-500/20 rounded-lg w-fit">
                <Briefcase className="h-5 w-5 sm:h-6 sm:w-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={touch.card}>
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">{t('admin.jobs.stats.active')}</p>
                <p className="text-xl sm:text-2xl font-bold">
                  {jobs.filter(j => j.isActive).length}
                </p>
              </div>
              <div className="p-2 sm:p-3 bg-green-500/20 rounded-lg w-fit">
                <ToggleRight className="h-5 w-5 sm:h-6 sm:w-6 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={touch.card}>
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">{t('admin.jobs.stats.inactive')}</p>
                <p className="text-xl sm:text-2xl font-bold">
                  {jobs.filter(j => !j.isActive).length}
                </p>
              </div>
              <div className="p-2 sm:p-3 bg-gray-500/20 rounded-lg w-fit">
                <ToggleLeft className="h-5 w-5 sm:h-6 sm:w-6 text-gray-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={touch.card}>
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">{t('admin.jobs.stats.applications')}</p>
                <p className="text-xl sm:text-2xl font-bold">
                  {jobs.reduce((sum, job) => sum + (job._count?.applications || 0), 0)}
                </p>
              </div>
              <div className="p-2 sm:p-3 bg-purple-500/20 rounded-lg w-fit">
                <Building2 className="h-5 w-5 sm:h-6 sm:w-6 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className={touch.card}>
        <CardContent className="pt-4 sm:pt-6">
          <div className="flex flex-col gap-3 sm:gap-4">
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <div className="flex-1">
                <Input
                  placeholder={t('admin.jobs.search.placeholder')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className={touch.input}
                />
              </div>

              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className={cn(touch.input, "w-full sm:w-48")}>
                  <SelectValue placeholder={t('admin.jobs.filters.type_placeholder')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value=" ">{t('admin.jobs.filters.all_types')}</SelectItem>
                  <SelectItem value="FULL_TIME">{t('admin.jobs.types.full_time')}</SelectItem>
                  <SelectItem value="PART_TIME">{t('admin.jobs.types.part_time')}</SelectItem>
                  <SelectItem value="CONTRACT">{t('admin.jobs.types.contract')}</SelectItem>
                  <SelectItem value="INTERN">{t('admin.jobs.types.intern')}</SelectItem>
                  <SelectItem value="REMOTE">{t('admin.jobs.types.remote')}</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className={cn(touch.input, "w-full sm:w-48")}>
                  <SelectValue placeholder={t('admin.jobs.filters.status_placeholder')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value=" ">{t('admin.jobs.filters.all_status')}</SelectItem>
                  <SelectItem value="active">{t('admin.jobs.filters.active')}</SelectItem>
                  <SelectItem value="inactive">{t('admin.jobs.filters.inactive')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={handleSearch}
              variant="outline"
              className={cn(touch.button, "w-full sm:w-auto")}
            >
              <Search className="h-4 w-4 mr-2" />
              {t('admin.jobs.search.button')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Jobs List - Mobile Card View */}
      <MobileTable
        data={jobs}
        renderCard={(job) => <JobMobileCard key={job.id} job={job} />}
        emptyMessage="No jobs found"
      />

      {/* Jobs List - Desktop Table View */}
      <Card className="hidden lg:block">
        <CardHeader>
          <CardTitle>{t('admin.jobs.list_title', { count: jobs.length })}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {jobs.length === 0 ? (
              <div className="text-center py-12">
                <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">{t('admin.jobs.no_jobs')}</p>
              </div>
            ) : (
              jobs.map((job, index) => (
                <JobDesktopRow key={job.id} job={job} index={index} />
              ))
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-2 mt-6">
              <Button
                variant="outline"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className={cn(touch.button, "w-full sm:w-auto")}
              >
                {t('admin.jobs.pagination.previous')}
              </Button>
              <span className="text-sm text-muted-foreground">
                {t('admin.jobs.pagination.page_info', { current: currentPage, total: totalPages })}
              </span>
              <Button
                variant="outline"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className={cn(touch.button, "w-full sm:w-auto")}
              >
                {t('admin.jobs.pagination.next')}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Mobile Pagination */}
      {totalPages > 1 && (
        <Card className="lg:hidden">
          <CardContent className="pt-4">
            <div className="flex flex-col items-center gap-3">
              <span className="text-sm text-muted-foreground">
                {t('admin.jobs.pagination.page_info', { current: currentPage, total: totalPages })}
              </span>
              <div className="flex gap-2 w-full">
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className={cn(touch.button, "flex-1")}
                >
                  {t('admin.jobs.pagination.previous')}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className={cn(touch.button, "flex-1")}
                >
                  {t('admin.jobs.pagination.next')}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
