import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Search, Edit, Trash2, Plus, Shield, ShieldCheck, User, Mail, Calendar, Ban, CheckCircle, MoreVertical, X } from 'lucide-react';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTouchFriendly, useResponsiveText } from '@/hooks/use-touch-friendly';
import { adminUsersApi, adminUtils } from '@/lib/adminApi';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// Type definitions
interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'EMPLOYER' | 'CANDIDATE' | 'GUEST';
  avatarUrl?: string;
  phone?: string;
  address?: string;
  bio?: string;
  createdAt: string;
  updatedAt?: string;
  company?: {
    id: string;
    name: string;
  };
  _count?: {
    applications?: number;
    cvs?: number;
  };
}

export default function AdminUsers() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const touch = useTouchFriendly();
  const textStyles = useResponsiveText();
  
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ADMIN' | 'EMPLOYER' | 'CANDIDATE' | ''>('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchUsers();
  }, [currentPage, roleFilter, statusFilter]);

  // Add effect to refresh users when navigating back from create page
  useEffect(() => {
    const handleBeforeUnload = () => {
      // This will trigger when component mounts/unmounts
      fetchUsers();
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

  const fetchUsers = async () => {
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
      
      if (roleFilter) {
        params.role = roleFilter;
      }
      
      const response = await adminUsersApi.getAll(params);
      
      setUsers(response.users || []);
      setTotalPages(response.pagination?.totalPages || 1);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch users';
      console.error('Failed to fetch users:', err);
      setError(errorMessage);
      toast.error('Failed to fetch users');
      
      if (errorMessage.includes('401') || errorMessage.includes('token') || errorMessage.includes('Unauthorized')) {
        navigate('/admin/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    fetchUsers();
  };

  const handleUpdateRole = async (userId: string, newRole: 'ADMIN' | 'EMPLOYER' | 'CANDIDATE') => {
    try {
      await adminUsersApi.update(userId, { role: newRole });
      toast.success('User role updated successfully');
      fetchUsers();
    } catch (error) {
      toast.error('Failed to update user role');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    try {
      await adminUsersApi.delete(userId);
      toast.success('User deleted successfully');
      fetchUsers();
    } catch (error) {
      toast.error('Failed to delete user');
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return <ShieldCheck className="h-4 w-4" />;
      case 'EMPLOYER':
        return <Shield className="h-4 w-4" />;
      default:
        return <User className="h-4 w-4" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-red-500/20 text-red-500 border-red-500/30';
      case 'EMPLOYER':
        return 'bg-blue-500/20 text-blue-500 border-blue-500/30';
      default:
        return 'bg-green-500/20 text-green-500 border-green-500/30';
    }
  };

  // Mobile User Card Component
  const UserMobileCard = ({ user }: { user: User }) => (
    <MobileCardWrapper>
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Avatar className="h-12 w-12">
              <AvatarImage src={user.avatarUrl} alt={user.name} />
              <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold truncate">{user.name}</h3>
              <Badge className={cn("mt-1", getRoleColor(user.role))}>
                <span className="flex items-center gap-1 text-xs">
                  {getRoleIcon(user.role)}
                  {user.role}
                </span>
              </Badge>
            </div>
          </div>
          
          {/* Actions Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className={cn(touch.button, "h-10 w-10")}>
                <MoreVertical className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem disabled>
                <Edit className="h-4 w-4 mr-2" />
                {t('admin.users.actions.edit')}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleDeleteUser(user.id)}
                disabled={user.role === 'ADMIN'}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {t('admin.users.actions.delete')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Info */}
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Mail className="h-3.5 w-3.5 flex-shrink-0" />
            <span className="truncate">{user.email}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-3.5 w-3.5 flex-shrink-0" />
            <span>{adminUtils.formatDate(user.createdAt)}</span>
          </div>
        </div>

        {/* Additional Info */}
        <div className="flex flex-wrap gap-2">
          {user._count?.applications && (
            <Badge variant="outline" className="text-xs">
              {user._count.applications} applications
            </Badge>
          )}
          {user.company && (
            <Badge variant="outline" className="text-xs">
              {user.company.name}
            </Badge>
          )}
        </div>

        {/* Role Selector */}
        <div className="pt-2 border-t">
          <label className="text-xs font-medium text-muted-foreground mb-2 block">
            {t('admin.users.change_role')}
          </label>
          <Select
            value={user.role}
            onValueChange={(value) => handleUpdateRole(user.id, value as 'ADMIN' | 'EMPLOYER' | 'CANDIDATE')}
          >
            <SelectTrigger className={cn(touch.input, "w-full")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ADMIN">{t('admin.users.roles.admin')}</SelectItem>
              <SelectItem value="EMPLOYER">{t('admin.users.roles.employer')}</SelectItem>
              <SelectItem value="CANDIDATE">{t('admin.users.roles.candidate')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </MobileCardWrapper>
  );

  // Desktop User Row Component
  const UserDesktopRow = ({ user, index }: { user: User; index: number }) => (
    <motion.div
      key={user.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="flex items-center justify-between p-4 border border-slate-200/50 rounded-lg hover:bg-accent/50 transition-colors dark:border-slate-700 dark:hover:bg-accent/30"
    >
      <div className="flex items-center gap-4 flex-1">
        {/* Avatar */}
        <Avatar className="h-12 w-12">
          <AvatarImage src={user.avatarUrl} alt={user.name} />
          <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>

        {/* User Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold truncate">{user.name}</h3>
          <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Mail className="h-3 w-3" />
              {user.email}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {adminUtils.formatDate(user.createdAt)}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <Badge className={getRoleColor(user.role)}>
              <span className="flex items-center gap-1">
                {getRoleIcon(user.role)}
                {user.role}
              </span>
            </Badge>
            {user._count?.applications && (
              <Badge variant="outline">
                {user._count.applications} applications
              </Badge>
            )}
            {user.company && (
              <Badge variant="outline">
                {user.company.name}
              </Badge>
            )}
          </div>
        </div>
      </div>
      
      {/* Actions */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <Select
          value={user.role}
          onValueChange={(value) => handleUpdateRole(user.id, value as 'ADMIN' | 'EMPLOYER' | 'CANDIDATE')}
        >
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ADMIN">Admin</SelectItem>
            <SelectItem value="EMPLOYER">Employer</SelectItem>
            <SelectItem value="CANDIDATE">Candidate</SelectItem>
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          size="sm"
          title="Edit user"
        >
          <Edit className="h-4 w-4" />
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => handleDeleteUser(user.id)}
          className="text-red-500 hover:text-red-600"
          title="Delete user"
          disabled={user.role === 'ADMIN'}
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
          <p className="mt-4 text-muted-foreground">{t('admin.users.loading')}</p>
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
              <h3 className="text-lg font-semibold mb-2">{t('admin.users.error.title')}</h3>
              <p className="text-muted-foreground mb-4 text-sm">{error}</p>
              <Button onClick={fetchUsers} className={touch.button}>
                {t('admin.users.error.retry')}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className={cn(textStyles.h1)}>{t('admin.users.title')}</h1>
          <p className={cn(textStyles.small, "text-muted-foreground mt-1")}>
            {t('admin.users.subtitle')}
          </p>
        </div>
        <Button 
          className={cn(touch.button, "bg-gradient-to-r from-primary to-accent w-full sm:w-auto")}
          onClick={() => navigate('/admin/users/new')}
        >
          <Plus className="h-4 w-4 mr-2" />
          {t('admin.users.add_new')}
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border border-slate-200/50 dark:border-slate-700">
            <CardContent className="pt-4 sm:pt-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">{t('admin.users.stats.total')}</p>
                  <p className="text-xl sm:text-2xl font-bold">{users.length}</p>
                </div>
                <div className="p-2 sm:p-3 bg-blue-500/20 rounded-lg w-fit">
                  <User className="h-5 w-5 sm:h-6 sm:w-6 text-blue-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border border-slate-200/50 dark:border-slate-700">
            <CardContent className="pt-4 sm:pt-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">{t('admin.users.stats.admins')}</p>
                  <p className="text-xl sm:text-2xl font-bold">
                    {users.filter(u => u.role === 'ADMIN').length}
                  </p>
                </div>
                <div className="p-2 sm:p-3 bg-red-500/20 rounded-lg w-fit">
                  <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6 text-red-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border border-slate-200/50 dark:border-slate-700">
            <CardContent className="pt-4 sm:pt-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">{t('admin.users.stats.employers')}</p>
                  <p className="text-xl sm:text-2xl font-bold">
                    {users.filter(u => u.role === 'EMPLOYER').length}
                  </p>
                </div>
                <div className="p-2 sm:p-3 bg-purple-500/20 rounded-lg w-fit">
                  <Shield className="h-5 w-5 sm:h-6 sm:w-6 text-purple-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="border border-slate-200/50 dark:border-slate-700">
            <CardContent className="pt-4 sm:pt-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">{t('admin.users.stats.candidates')}</p>
                  <p className="text-xl sm:text-2xl font-bold">
                    {users.filter(u => u.role === 'CANDIDATE').length}
                  </p>
                </div>
                <div className="p-2 sm:p-3 bg-green-500/20 rounded-lg w-fit">
                  <User className="h-5 w-5 sm:h-6 sm:w-6 text-green-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Filters */}
      <Card className="border border-slate-200/50 dark:border-slate-700">
        <CardContent className="pt-4 sm:pt-6">
          <div className="flex flex-col gap-3 sm:gap-4">
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <div className="flex-1">
                <Input
                  placeholder={t('admin.users.search.placeholder')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className={touch.input}
                />
              </div>

              <div className="relative w-full sm:w-48">
                <Select 
                  value={roleFilter || undefined} 
                  onValueChange={(value) => setRoleFilter(value as any)}
                >
                  <SelectTrigger className={touch.input}>
                    <SelectValue placeholder="All Roles" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMIN">{t('admin.users.roles.admin')}</SelectItem>
                    <SelectItem value="EMPLOYER">{t('admin.users.roles.employer')}</SelectItem>
                    <SelectItem value="CANDIDATE">{t('admin.users.roles.candidate')}</SelectItem>
                  </SelectContent>
                </Select>
                {roleFilter && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-10 top-1/2 -translate-y-1/2 h-8 w-8"
                    onClick={() => setRoleFilter('')}
                    title="Clear filter"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            <Button
              onClick={handleSearch}
              variant="outline"
              className={cn(touch.button, "w-full sm:w-auto")}
            >
              <Search className="h-4 w-4 mr-2" />
              {t('admin.users.search.button')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Users List - Mobile Card View */}
      <MobileTable
        data={users}
        renderCard={(user) => <UserMobileCard key={user.id} user={user} />}
        emptyMessage="No users found"
      />

      {/* Users List - Desktop Table View */}
      <Card className="hidden lg:block border border-slate-200/50 dark:border-slate-700">
        <CardHeader>
          <CardTitle>
            {t('admin.users.list_title', { count: users.length })}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {users.length === 0 ? (
              <div className="text-center py-12">
                <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">{t('admin.users.no_users')}</p>
              </div>
            ) : (
              users.map((user, index) => (
                <UserDesktopRow key={user.id} user={user} index={index} />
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
                {t('admin.users.pagination.previous')}
              </Button>
              <span className="text-sm text-muted-foreground">
                {t('admin.users.pagination.page_info', { current: currentPage, total: totalPages })}
              </span>
              <Button
                variant="outline"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className={cn(touch.button, "w-full sm:w-auto")}
              >
                {t('admin.users.pagination.next')}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Mobile Pagination */}
      {totalPages > 1 && (
        <Card className="lg:hidden border border-slate-200/50 dark:border-slate-700">
          <CardContent className="pt-4">
            <div className="flex flex-col items-center gap-3">
              <span className="text-sm text-muted-foreground">
                {t('admin.users.pagination.page_info', { current: currentPage, total: totalPages })}
              </span>
              <div className="flex gap-2 w-full">
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className={cn(touch.button, "flex-1")}
                >
                  {t('admin.users.pagination.previous')}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className={cn(touch.button, "flex-1")}
                >
                  {t('admin.users.pagination.next')}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
