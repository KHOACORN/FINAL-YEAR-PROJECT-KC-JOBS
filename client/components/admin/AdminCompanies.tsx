import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Search, Edit, Trash2, Plus, Building2, Ban, MapPin, Users, Briefcase, Globe } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MobileTable, MobileCardWrapper } from '@/components/ui/mobile-table';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTouchFriendly, useResponsiveText } from '@/hooks/use-touch-friendly';
import { adminCompaniesApi, adminUtils } from '@/lib/adminApi';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface Company {
  id: string;
  name: string;
  website?: string;
  logoUrl?: string;
  description?: string;
  size?: string;
  founded?: number;
  location?: string;
  createdAt: string;
  updatedAt: string;
  industry?: {
    id: string;
    name: string;
  };
  _count?: {
    jobs: number;
  };
}

export default function AdminCompanies() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const touch = useTouchFriendly();
  const textStyles = useResponsiveText();
  
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchCompanies();
  }, [currentPage]);

  // Add effect to refresh companies when navigating back from create page
  useEffect(() => {
    const handleBeforeUnload = () => {
      // This will trigger when component mounts/unmounts
      fetchCompanies();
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

  const fetchCompanies = async () => {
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
      
      const response = await adminCompaniesApi.getAll(params);
      
      setCompanies(response.companies || []);
      setTotalPages(response.pagination?.totalPages || 1);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch companies';
      console.error('Failed to fetch companies:', err);
      setError(errorMessage);
      toast.error('Failed to fetch companies');
      
      if (errorMessage.includes('401') || errorMessage.includes('token') || errorMessage.includes('Unauthorized')) {
        navigate('/admin/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    fetchCompanies();
  };

  const handleDeleteCompany = async (companyId: string) => {
    if (!confirm('Are you sure you want to delete this company? This action cannot be undone.')) return;
    
    try {
      await adminCompaniesApi.delete(companyId);
      toast.success('Company deleted successfully');
      fetchCompanies();
    } catch (error) {
      toast.error('Failed to delete company');
    }
  };

  // Mobile Company Card Component
  const CompanyMobileCard = ({ company }: { company: Company }) => (
    <MobileCardWrapper>
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-semibold flex-shrink-0">
              {company.logoUrl ? (
                <img src={company.logoUrl} alt={company.name} className="h-12 w-12 rounded-lg object-cover" />
              ) : (
                <Building2 className="h-6 w-6" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm truncate">{company.name}</h3>
              {company.industry && (
                <p className="text-xs text-muted-foreground truncate mt-0.5">{company.industry.name}</p>
              )}
            </div>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className={cn(touch.button, "h-8 w-8 flex-shrink-0")}>
                <Edit className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Edit className="h-4 w-4 mr-2" />
                {t('admin.companies.actions.edit')}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleDeleteCompany(company.id)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {t('admin.companies.actions.delete')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Info */}
        <div className="space-y-2 text-xs">
          {company.location && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="truncate">{company.location}</span>
            </div>
          )}
          {company.size && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="truncate">{company.size}</span>
            </div>
          )}
          {company.website && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Globe className="h-3.5 w-3.5 flex-shrink-0" />
              <a href={company.website} target="_blank" rel="noopener noreferrer" className="truncate hover:underline text-xs">
                {company.website}
              </a>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="pt-2 border-t flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            {company.founded && (
              <Badge variant="outline" className="text-xs px-1.5 py-0.5">Founded {company.founded}</Badge>
            )}
            <span className="text-muted-foreground">
              {company._count?.jobs || 0} jobs
            </span>
          </div>
          <span className="text-muted-foreground text-xs">
            {adminUtils.formatDate(company.createdAt)}
          </span>
        </div>
      </div>
    </MobileCardWrapper>
  );

  // Desktop Company Row Component
  const CompanyDesktopRow = ({ company, index }: { company: Company; index: number }) => (
    <motion.div
      key={company.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
    >
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div className="h-14 w-14 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-semibold flex-shrink-0">
          {company.logoUrl ? (
            <img src={company.logoUrl} alt={company.name} className="h-14 w-14 rounded-lg object-cover" />
          ) : (
            <Building2 className="h-7 w-7" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold truncate">{company.name}</h3>
          <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
            {company.location && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {company.location}
              </span>
            )}
            {company.size && (
              <span className="flex items-center gap-1">
                <Users className="h-3 w-3" />
                {company.size}
              </span>
            )}
            {company.website && (
              <a href={company.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:underline">
                <Globe className="h-3 w-3" />
                Website
              </a>
            )}
          </div>
          <div className="flex items-center gap-2 mt-2">
            {company.industry && (
              <Badge variant="outline">{company.industry.name}</Badge>
            )}
            {company.founded && (
              <Badge variant="outline">Founded {company.founded}</Badge>
            )}
            <Badge variant="outline">
              {company._count?.jobs || 0} jobs
            </Badge>
            <span className="text-xs text-muted-foreground">
              {adminUtils.formatDate(company.createdAt)}
            </span>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-2 flex-shrink-0">
        <Button
          variant="outline"
          size="sm"
          title={t('admin.companies.actions.edit')}
        >
          <Edit className="h-4 w-4" />
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => handleDeleteCompany(company.id)}
          className="text-red-500 hover:text-red-600"
          title={t('admin.companies.actions.delete')}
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
          <p className="mt-4 text-muted-foreground">{t('admin.companies.loading')}</p>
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
              <h3 className="text-lg font-semibold mb-2">{t('admin.companies.error.title')}</h3>
              <p className="text-muted-foreground mb-4 text-sm">{error}</p>
              <Button onClick={fetchCompanies} className={touch.button}>
                {t('admin.companies.error.retry')}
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
          <h1 className={cn(textStyles.h1)}>{t('admin.companies.title')}</h1>
          <p className={cn(textStyles.small, "text-muted-foreground mt-1")}>
            {t('admin.companies.subtitle')}
          </p>
        </div>
        <Button 
          className={cn(touch.button, "w-full sm:w-auto")}
          onClick={() => navigate('/admin/companies/new')}
        >
          <Plus className="h-4 w-4 mr-2" />
          {t('admin.companies.add_new')}
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        <Card className={touch.card}>
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">{t('admin.companies.stats.total')}</p>
                <p className="text-xl sm:text-2xl font-bold">{companies.length}</p>
              </div>
              <div className="p-2 sm:p-3 bg-purple-500/20 rounded-lg w-fit">
                <Building2 className="h-5 w-5 sm:h-6 sm:w-6 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={touch.card}>
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">{t('admin.companies.stats.jobs')}</p>
                <p className="text-xl sm:text-2xl font-bold">
                  {companies.reduce((sum, c) => sum + (c._count?.jobs || 0), 0)}
                </p>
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
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">{t('admin.companies.stats.avg_jobs')}</p>
                <p className="text-xl sm:text-2xl font-bold">
                  {companies.length > 0 ? Math.round(companies.reduce((sum, c) => sum + (c._count?.jobs || 0), 0) / companies.length) : 0}
                </p>
              </div>
              <div className="p-2 sm:p-3 bg-green-500/20 rounded-lg w-fit">
                <Globe className="h-5 w-5 sm:h-6 sm:w-6 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className={touch.card}>
        <CardContent className="pt-4 sm:pt-6">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <Input
              placeholder={t('admin.companies.search.placeholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className={cn(touch.input, "flex-1")}
            />
            <Button
              onClick={handleSearch}
              variant="outline"
              className={cn(touch.button, "w-full sm:w-auto")}
            >
              <Search className="h-4 w-4 mr-2" />
              {t('admin.companies.search.button')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Companies List - Mobile Card View */}
      <MobileTable
        data={companies}
        renderCard={(company) => <CompanyMobileCard key={company.id} company={company} />}
        emptyMessage="No companies found"
      />

      {/* Companies List - Desktop Table View */}
      <Card className="hidden lg:block">
        <CardHeader>
          <CardTitle>{t('admin.companies.list_title', { count: companies.length })}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {companies.length === 0 ? (
              <div className="text-center py-12">
                <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">{t('admin.companies.no_companies')}</p>
              </div>
            ) : (
              companies.map((company, index) => (
                <CompanyDesktopRow key={company.id} company={company} index={index} />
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
                {t('admin.companies.pagination.previous')}
              </Button>
              <span className="text-sm text-muted-foreground">
                {t('admin.companies.pagination.page_info', { current: currentPage, total: totalPages })}
              </span>
              <Button
                variant="outline"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className={cn(touch.button, "w-full sm:w-auto")}
              >
                {t('admin.companies.pagination.next')}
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
                {t('admin.companies.pagination.page_info', { current: currentPage, total: totalPages })}
              </span>
              <div className="flex gap-2 w-full">
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className={cn(touch.button, "flex-1")}
                >
                  {t('admin.companies.pagination.previous')}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className={cn(touch.button, "flex-1")}
                >
                  {t('admin.companies.pagination.next')}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
