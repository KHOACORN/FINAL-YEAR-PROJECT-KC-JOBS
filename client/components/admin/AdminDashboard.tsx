import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Users, 
  Briefcase, 
  Building2, 
  FileText, 
  TrendingUp, 
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { adminDashboardApi, adminUtils } from '@/lib/adminApi';
import { StatCard } from './StatCard';
import { QuickActionButton } from './QuickActionButton';
import { DashboardWidget } from './DashboardWidget';

interface DashboardStats {
  totalUsers: number;
  totalJobs: number;
  totalCompanies: number;
  totalApplications: number;
  activeJobs: number;
  inactiveJobs: number;
  pendingApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
  newUsersToday: number;
  newUsersThisWeek: number;
}

interface RecentData {
  users: any[];
  jobs: any[];
}

export default function AdminDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentData, setRecentData] = useState<RecentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await adminDashboardApi.getStats();
      setStats({
        ...response.stats,
        inactiveJobs: response.stats.inactiveJobs || 0,
        approvedApplications: response.stats.approvedApplications || 0,
        rejectedApplications: response.stats.rejectedApplications || 0,
        newUsersToday: response.stats.newUsersToday || 0,
        newUsersThisWeek: response.stats.newUsersThisWeek || 0,
      });
      setRecentData(response.recent);
      setError(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch dashboard data';
      setError(errorMessage);
      
      // If 401 Unauthorized, redirect to admin login
      if (errorMessage.includes('401') || errorMessage.includes('token') || errorMessage.includes('Unauthorized')) {
        navigate('/admin/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: t('admin.dashboard.stats.total_users'),
      value: stats?.totalUsers || 0,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      change: `+${stats?.newUsersToday || 0} hôm nay`,
      changeType: 'positive' as const
    },
    {
      title: t('admin.dashboard.stats.total_jobs'),
      value: stats?.totalJobs || 0,
      icon: Briefcase,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      change: `${stats?.activeJobs || 0} đang hoạt động`,
      changeType: 'positive' as const
    },
    {
      title: t('admin.dashboard.stats.companies'),
      value: stats?.totalCompanies || 0,
      icon: Building2,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      change: '+3%',
      changeType: 'positive' as const
    },
    {
      title: t('admin.dashboard.stats.applications'),
      value: stats?.totalApplications || 0,
      icon: FileText,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
      change: `${stats?.pendingApplications || 0} chờ duyệt`,
      changeType: 'positive' as const
    },
    {
      title: t('admin.dashboard.stats.job_status'),
      value: `${stats?.activeJobs || 0}/${stats?.inactiveJobs || 0}`,
      icon: TrendingUp,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100',
      change: 'Active/Inactive',
      changeType: 'positive' as const
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">{t('admin.dashboard.error.title')}</h3>
              <p className="text-muted-foreground mb-4">{error}</p>
              <Button onClick={fetchDashboardData}>{t('admin.dashboard.error.retry')}</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">
            {t('admin.dashboard.title')}
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base mt-2">
            {t('admin.dashboard.subtitle')}
          </p>
        </div>
        <Button 
          onClick={fetchDashboardData} 
          variant="outline" 
          className="w-full sm:w-auto group hover:shadow-md transition-all duration-300"
        >
          <TrendingUp className="h-4 w-4 mr-2 group-hover:rotate-12 transition-transform" />
          {t('admin.dashboard.refresh')}
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((stat, index) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            color={stat.color}
            bgColor={stat.bgColor}
            change={stat.change}
            changeType={stat.changeType}
            index={index}
          />
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 gap-6">
        {/* Recent Users */}
        <DashboardWidget 
          title={t('admin.dashboard.recent_users')} 
          index={3}
        >
          <div className="space-y-4">
            {recentData?.users?.slice(0, 5).map((user) => (
              <div key={user.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-accent transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar className="h-10 w-10 flex-shrink-0 ring-2 ring-primary/20">
                    <AvatarImage src={user.avatarUrl} alt={user.name} />
                    <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                      {user.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge className={`text-xs ${adminUtils.getRoleColor(user.role)}`}>
                    {user.role}
                  </Badge>
                  <span className="text-xs text-muted-foreground hidden sm:inline">
                    {adminUtils.formatDate(user.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </DashboardWidget>

        {/* Recent Jobs */}
        <DashboardWidget 
          title={t('admin.dashboard.recent_jobs')} 
          index={4}
        >
          <div className="space-y-4">
            {recentData?.jobs?.slice(0, 5).map((job) => (
              <div key={job.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-accent transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar className="h-10 w-10 flex-shrink-0 ring-2 ring-primary/20">
                    <AvatarImage src={job.company?.logoUrl} alt={job.company?.name} />
                    <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                      {job.company?.name?.charAt(0).toUpperCase() || 'C'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{job.title}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {job.company?.name} • {job.location}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge className={`text-xs ${adminUtils.getStatusColor(job.isActive ? 'ACTIVE' : 'INACTIVE')}`}>
                    {job.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                  <span className="text-xs text-muted-foreground hidden sm:inline">
                    {adminUtils.formatDate(job.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </DashboardWidget>

        {/* Application Statistics */}
        <DashboardWidget
          title="Thống kê ứng tuyển"
          index={5}
        >
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-green-600">{stats?.approvedApplications || 0}</p>
              <p className="text-xs text-green-700 dark:text-green-400">Đã duyệt</p>
            </div>
            <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <Clock className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-yellow-600">{stats?.pendingApplications || 0}</p>
              <p className="text-xs text-yellow-700 dark:text-yellow-400">Chờ xét duyệt</p>
            </div>
            <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <XCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-red-600">{stats?.rejectedApplications || 0}</p>
              <p className="text-xs text-red-700 dark:text-red-400">Từ chối</p>
            </div>
          </div>
        </DashboardWidget>
      </div>

      {/* Job Market Insights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="shadow-sm hover:shadow-md transition-shadow duration-300 border-0 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-indigo-600" />
              Tổng quan thị trường việc làm
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Tổng số việc làm</p>
                <p className="text-3xl font-bold text-indigo-600">{stats?.totalJobs || 0}</p>
                <Badge variant="outline" className="text-xs">
                  {stats?.activeJobs || 0} đang hoạt động
                </Badge>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Việc làm mới hôm nay</p>
                <p className="text-3xl font-bold text-green-600">+{stats?.newUsersToday || 0}</p>
                <Badge variant="outline" className="text-xs bg-green-100 text-green-700">
                  Tăng trưởng
                </Badge>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Lệ duyệt thành công</p>
                <p className="text-3xl font-bold text-purple-600">
                  {stats?.totalApplications ? Math.round(((stats.approvedApplications || 0) / stats.totalApplications) * 100) : 0}%
                </p>
                <Badge variant="outline" className="text-xs">
                  Tỷ lệ chuyển đổi
                </Badge>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Người dùng mới</p>
                <p className="text-3xl font-bold text-orange-600">+{stats?.newUsersThisWeek || 0}</p>
                <Badge variant="outline" className="text-xs">
                  Tuần này
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="shadow-sm hover:shadow-md transition-shadow duration-300 border-0 bg-gradient-to-br from-card to-secondary/5">
          <CardHeader>
            <CardTitle>{t('admin.dashboard.quick_actions')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <QuickActionButton 
                icon={Users} 
                label={t('admin.dashboard.actions.manage_users')} 
                onClick={() => navigate('/admin/users')} 
              />
              <QuickActionButton 
                icon={Briefcase} 
                label={t('admin.dashboard.actions.manage_jobs')} 
                onClick={() => navigate('/admin/jobs')} 
              />
              <QuickActionButton 
                icon={Building2} 
                label={t('admin.dashboard.actions.manage_companies')} 
                onClick={() => navigate('/admin/companies')} 
              />
              <QuickActionButton 
                icon={FileText} 
                label={t('admin.dashboard.actions.review_applications')} 
                onClick={() => navigate('/admin/applications')} 
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
