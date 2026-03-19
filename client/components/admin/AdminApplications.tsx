import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Search, Eye, Filter, FileText, Ban, User, Briefcase, Calendar, Mail, Phone } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MobileTable, MobileCardWrapper } from '@/components/ui/mobile-table';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTouchFriendly, useResponsiveText } from '@/hooks/use-touch-friendly';
import { adminApplicationsApi, adminUtils } from '@/lib/adminApi';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface Application {
  id: string;
  coverNote?: string;
  status: 'PENDING' | 'REVIEWING' | 'INTERVIEW' | 'OFFER' | 'REJECTED';
  feedback?: string;
  interviewDate?: string;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  };
  job: {
    id: string;
    title: string;
    company: {
      name: string;
      logoUrl?: string;
    };
  };
  cv?: {
    id: string;
    fileName: string;
  };
}

export default function AdminApplications() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const touch = useTouchFriendly();
  const textStyles = useResponsiveText();
  
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>(' ');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchApplications();
  }, [currentPage, statusFilter]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params: any = {
        page: currentPage,
        limit: 10,
      };
      
      // Only add status if it has a real value (not empty space)
      if (statusFilter && statusFilter.trim()) {
        params.status = statusFilter as any;
      }
      
      const response = await adminApplicationsApi.getAll(params);
      
      setApplications(response.applications || []);
      setTotalPages(response.pagination?.totalPages || 1);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch applications';
      console.error('Failed to fetch applications:', err);
      setError(errorMessage);
      toast.error('Failed to fetch applications');
      
      if (errorMessage.includes('401') || errorMessage.includes('token') || errorMessage.includes('Unauthorized')) {
        navigate('/admin/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    fetchApplications();
  };

  const handleUpdateStatus = async (applicationId: string, status: string) => {
    try {
      await adminApplicationsApi.update(applicationId, { status: status as any });
      toast.success('Application status updated');
      fetchApplications();
    } catch (error) {
      toast.error('Failed to update application status');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'PENDING': 'bg-yellow-500/20 text-yellow-700 border-yellow-500/30',
      'REVIEWING': 'bg-blue-500/20 text-blue-700 border-blue-500/30',
      'INTERVIEW': 'bg-purple-500/20 text-purple-700 border-purple-500/30',
      'OFFER': 'bg-green-500/20 text-green-700 border-green-500/30',
      'REJECTED': 'bg-red-500/20 text-red-700 border-red-500/30',
    };
    return colors[status] || 'bg-gray-500/20 text-gray-700 border-gray-500/30';
  };

  // Mobile Application Card Component
  const ApplicationMobileCard = ({ application }: { application: Application }) => (
    <MobileCardWrapper>
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold flex-shrink-0">
              {application.user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm truncate">{application.user?.name}</h3>
              <p className="text-xs text-muted-foreground truncate mt-0.5">{application.user?.email}</p>
            </div>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className={cn(touch.button, "h-9 w-9 flex-shrink-0")}>
                <Eye className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Eye className="h-4 w-4 mr-2" />
                {t('admin.applications.actions.view_details')}
              </DropdownMenuItem>
              <DropdownMenuItem>
                <FileText className="h-4 w-4 mr-2" />
                {t('admin.applications.actions.view_resume')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Job Info */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs">
            <Briefcase className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
            <span className="font-medium truncate">{application.job?.title}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="truncate">{application.job?.company?.name}</span>
          </div>
        </div>

        {/* Status & Date */}
        <div className="flex items-center justify-between gap-2">
          <Select
            value={application.status}
            onValueChange={(value) => handleUpdateStatus(application.id, value)}
          >
            <SelectTrigger className={cn(touch.input, "h-8 text-xs")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PENDING">{t('admin.applications.status.pending')}</SelectItem>
              <SelectItem value="REVIEWING">{t('admin.applications.status.reviewing')}</SelectItem>
              <SelectItem value="INTERVIEW">{t('admin.applications.status.interview')}</SelectItem>
              <SelectItem value="OFFER">{t('admin.applications.status.offer')}</SelectItem>
              <SelectItem value="REJECTED">{t('admin.applications.status.rejected')}</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {adminUtils.formatDate(application.createdAt)}
          </span>
        </div>
      </div>
    </MobileCardWrapper>
  );

  // Desktop Application Row Component
  const ApplicationDesktopRow = ({ application, index }: { application: Application; index: number }) => (
    <motion.div
      key={application.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
    >
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold flex-shrink-0">
          {application.user?.name?.charAt(0).toUpperCase() || 'U'}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold">{application.user?.name}</h3>
          <p className="text-sm text-muted-foreground truncate">
            Applied for: {application.job?.title}
          </p>
          <p className="text-sm text-muted-foreground truncate">
            Company: {application.job?.company?.name}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="outline" className={getStatusColor(application.status)}>
              {application.status}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {adminUtils.formatDate(application.createdAt)}
            </span>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-2 flex-shrink-0">
        <Select
          value={application.status}
          onValueChange={(value) => handleUpdateStatus(application.id, value)}
        >
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="REVIEWING">Reviewing</SelectItem>
            <SelectItem value="INTERVIEW">Interview</SelectItem>
            <SelectItem value="OFFER">Offer</SelectItem>
            <SelectItem value="REJECTED">Rejected</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" title="View details">
          <Eye className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">{t('admin.applications.loading')}</p>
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
              <h3 className="text-lg font-semibold mb-2">{t('admin.applications.error.title')}</h3>
              <p className="text-muted-foreground mb-4 text-sm">{error}</p>
              <Button onClick={fetchApplications} className={touch.button}>
                {t('admin.applications.error.retry')}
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
          <h1 className={cn(textStyles.h1)}>{t('admin.applications.title')}</h1>
          <p className={cn(textStyles.small, "text-muted-foreground mt-1")}>
            {t('admin.applications.subtitle')}
          </p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <Card className={touch.card}>
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">{t('admin.applications.stats.total')}</p>
                <p className="text-xl sm:text-2xl font-bold">{applications.length}</p>
              </div>
              <div className="p-2 sm:p-3 bg-blue-500/20 rounded-lg w-fit">
                <FileText className="h-5 w-5 sm:h-6 sm:w-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={touch.card}>
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">{t('admin.applications.stats.pending')}</p>
                <p className="text-xl sm:text-2xl font-bold">
                  {applications.filter(a => a.status === 'PENDING').length}
                </p>
              </div>
              <div className="p-2 sm:p-3 bg-yellow-500/20 rounded-lg w-fit">
                <Filter className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={touch.card}>
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">{t('admin.applications.stats.interview')}</p>
                <p className="text-xl sm:text-2xl font-bold">
                  {applications.filter(a => a.status === 'INTERVIEW').length}
                </p>
              </div>
              <div className="p-2 sm:p-3 bg-purple-500/20 rounded-lg w-fit">
                <Calendar className="h-5 w-5 sm:h-6 sm:w-6 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={touch.card}>
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">{t('admin.applications.stats.offer')}</p>
                <p className="text-xl sm:text-2xl font-bold">
                  {applications.filter(a => a.status === 'OFFER').length}
                </p>
              </div>
              <div className="p-2 sm:p-3 bg-green-500/20 rounded-lg w-fit">
                <User className="h-5 w-5 sm:h-6 sm:w-6 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={touch.card}>
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">{t('admin.applications.stats.rejected')}</p>
                <p className="text-xl sm:text-2xl font-bold">
                  {applications.filter(a => a.status === 'REJECTED').length}
                </p>
              </div>
              <div className="p-2 sm:p-3 bg-red-500/20 rounded-lg w-fit">
                <Ban className="h-5 w-5 sm:h-6 sm:w-6 text-red-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className={touch.card}>
        <CardContent className="pt-4 sm:pt-6">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <Input
              placeholder={t('admin.applications.search.placeholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className={cn(touch.input, "flex-1")}
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className={cn(touch.input, "w-full sm:w-48")}>
                <SelectValue placeholder={t('admin.applications.filters.status_placeholder')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value=" ">{t('admin.applications.filters.all_status')}</SelectItem>
                <SelectItem value="PENDING">{t('admin.applications.status.pending')}</SelectItem>
                <SelectItem value="REVIEWING">{t('admin.applications.status.reviewing')}</SelectItem>
                <SelectItem value="INTERVIEW">{t('admin.applications.status.interview')}</SelectItem>
                <SelectItem value="OFFER">{t('admin.applications.status.offer')}</SelectItem>
                <SelectItem value="REJECTED">{t('admin.applications.status.rejected')}</SelectItem>
              </SelectContent>
            </Select>
            <Button
              onClick={handleSearch}
              variant="outline"
              className={cn(touch.button, "w-full sm:w-auto")}
            >
              <Search className="h-4 w-4 mr-2" />
              {t('admin.applications.search.button')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Applications List - Mobile Card View */}
      <MobileTable
        data={applications}
        renderCard={(application) => <ApplicationMobileCard key={application.id} application={application} />}
        emptyMessage="No applications found"
      />

      {/* Applications List - Desktop Table View */}
      <Card className="hidden lg:block">
        <CardHeader>
          <CardTitle>{t('admin.applications.list_title', { count: applications.length })}</CardTitle>
        </CardHeader>
        <CardContent>
          {applications.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">{t('admin.applications.no_applications')}</p>
              <p className="text-sm text-muted-foreground mt-2">
                {statusFilter && statusFilter.trim() ? t('admin.applications.try_different_filter') : t('admin.applications.no_applications_yet')}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((application, index) => (
                <ApplicationDesktopRow key={application.id} application={application} index={index} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-2 mt-6">
              <Button
                variant="outline"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className={cn(touch.button, "w-full sm:w-auto")}
              >
                {t('admin.applications.pagination.previous')}
              </Button>
              <span className="text-sm text-muted-foreground">
                {t('admin.applications.pagination.page_info', { current: currentPage, total: totalPages })}
              </span>
              <Button
                variant="outline"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className={cn(touch.button, "w-full sm:w-auto")}
              >
                {t('admin.applications.pagination.next')}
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
                {t('admin.applications.pagination.page_info', { current: currentPage, total: totalPages })}
              </span>
              <div className="flex gap-2 w-full">
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className={cn(touch.button, "flex-1")}
                >
                  {t('admin.applications.pagination.previous')}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className={cn(touch.button, "flex-1")}
                >
                  {t('admin.applications.pagination.next')}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
