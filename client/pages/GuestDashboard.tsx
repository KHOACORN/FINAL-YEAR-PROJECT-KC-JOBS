import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/components/AuthProvider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { 
  Search, 
  Briefcase, 
  Building2, 
  GraduationCap, 
  FileText, 
  TrendingUp,
  Eye,
  UserCheck,
  ArrowRight,
  Sparkles,
  Clock,
  MapPin,
  DollarSign
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function GuestDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [stats, setStats] = useState({
    totalJobs: 0,
    totalCompanies: 0,
    totalCourses: 0,
  });
  const [featuredJobs, setFeaturedJobs] = useState<any[]>([]);

  useEffect(() => {
    // Fetch stats for guest view (read-only)
    const fetchStats = async () => {
      try {
        const [jobsRes, companiesRes, coursesRes] = await Promise.all([
          fetch('/api/jobs'),
          fetch('/api/companies'),
          fetch('/api/courses'),
        ]);

        const jobsData = await jobsRes.json();
        const companiesData = await companiesRes.json();
        const coursesData = await coursesRes.json();

        const jobsList = jobsData.jobs || jobsData || [];
        
        setStats({
          totalJobs: jobsList.length,
          totalCompanies: companiesData.companies?.length || companiesData.length || 0,
          totalCourses: coursesData.courses?.length || coursesData.length || 0,
        });

        // Get top 3 featured jobs
        setFeaturedJobs(jobsList.slice(0, 3));
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchStats();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 pb-12">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-pink-600/20 border-b border-white/10"
      >
        <div className="container mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="inline-flex items-center gap-2 mb-4 px-4 py-2 bg-white/10 rounded-full backdrop-blur-sm border border-white/20"
            >
              <Sparkles className="h-4 w-4 text-yellow-400" />
              <span className="text-sm font-medium text-white">{t('guest.mode_title')}</span>
            </motion.div>
            <motion.h1
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-4"
            >
              👋 {t('guest.welcome')}
            </motion.h1>
            <p className="text-lg text-slate-300 max-w-2xl mx-auto">
              {t('guest.description')}
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-4 justify-center items-center">
            <Button
              size="lg"
              onClick={() => navigate('/jobs')}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg"
            >
              <Search className="mr-2 h-5 w-5" />
              {t('guest.browse_jobs')}
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate('/companies')}
              className="border-white/20 text-white hover:bg-white/10 backdrop-blur-sm"
            >
              <Building2 className="mr-2 h-5 w-5" />
              {t('guest.explore_companies')}
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate('/courses')}
              className="border-white/20 text-white hover:bg-white/10 backdrop-blur-sm"
            >
              <GraduationCap className="mr-2 h-5 w-5" />
              {t('guest.view_courses')}
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Stats Section */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="container mx-auto px-4 py-8"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div variants={itemVariants}>
            <Card className="bg-gradient-to-br from-blue-950/50 to-blue-900/50 border-blue-500/30 backdrop-blur-sm hover:shadow-xl transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-blue-200">
                  {t('guest.total_jobs')}
                </CardTitle>
                <Briefcase className="h-5 w-5 text-blue-400" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-100">{stats.totalJobs}</div>
                <p className="text-xs text-blue-300 mt-2 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  {t('guest.available')}
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="bg-gradient-to-br from-purple-950/50 to-purple-900/50 border-purple-500/30 backdrop-blur-sm hover:shadow-xl transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-purple-200">
                  {t('guest.total_companies')}
                </CardTitle>
                <Building2 className="h-5 w-5 text-purple-400" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-100">{stats.totalCompanies}</div>
                <p className="text-xs text-purple-300 mt-2 flex items-center gap-1">
                  <UserCheck className="h-3 w-3" />
                  {t('guest.hiring')}
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="bg-gradient-to-br from-pink-950/50 to-pink-900/50 border-pink-500/30 backdrop-blur-sm hover:shadow-xl transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-pink-200">
                  {t('guest.total_courses')}
                </CardTitle>
                <GraduationCap className="h-5 w-5 text-pink-400" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-pink-100">{stats.totalCourses}</div>
                <p className="text-xs text-pink-300 mt-2 flex items-center gap-1">
                  <FileText className="h-3 w-3" />
                  {t('guest.available_now')}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Guest Limitations Notice */}
        <motion.div variants={itemVariants}>
          <Card className="bg-gradient-to-br from-amber-950/50 to-amber-900/50 border-amber-500/30 backdrop-blur-sm mb-8">
            <CardHeader>
              <CardTitle className="text-amber-200 flex items-center gap-2">
                <Eye className="h-5 w-5" />
                {t('guest.mode_title')}
              </CardTitle>
              <CardDescription className="text-amber-300">
                {t('guest.limitations_description')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-amber-200 mb-6">
                <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-500/10">
                  <span className="text-lg">❌</span>
                  <span>{t('guest.cannot_apply')}</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-500/10">
                  <span className="text-lg">❌</span>
                  <span>{t('guest.cannot_post')}</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-500/10">
                  <span className="text-lg">❌</span>
                  <span>{t('guest.cannot_message')}</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-500/10">
                  <span className="text-lg">❌</span>
                  <span>{t('guest.cannot_save')}</span>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={() => navigate('/auth/login?tab=signup')}
                  className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 flex-1"
                >
                  <UserCheck className="mr-2 h-4 w-4" />
                  {t('guest.signup_cta')}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate('/auth/login')}
                  className="border-white/20 text-white hover:bg-white/10 flex-1 backdrop-blur-sm"
                >
                  <UserCheck className="mr-2 h-4 w-4" />
                  {t('guest.login_cta')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Featured Jobs Section */}
        {featuredJobs.length > 0 && (
          <motion.div variants={itemVariants}>
            <Card className="bg-gradient-to-br from-slate-950/80 to-slate-900/80 border-white/10 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-blue-400" />
                    <span>{t('guest.featured_jobs')}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate('/jobs')}
                    className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
                  >
                    {t('guest.view_all')}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardTitle>
                <CardDescription className="text-slate-400">
                  {t('guest.latest_jobs')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {featuredJobs.map((job) => (
                    <motion.div
                      key={job.id}
                      whileHover={{ scale: 1.02 }}
                      className="bg-gradient-to-br from-slate-800/50 to-slate-700/50 rounded-lg p-4 border border-slate-600/30 cursor-pointer hover:border-blue-500/50 transition-all"
                      onClick={() => navigate(`/jobs/${job.id}`)}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-semibold text-white mb-1 line-clamp-1">{job.title}</h3>
                          <p className="text-sm text-slate-400 line-clamp-1">{job.company?.name}</p>
                        </div>
                        {job.company?.logoUrl && (
                          <img
                            src={job.company.logoUrl}
                            alt={job.company.name}
                            className="h-10 w-10 rounded object-cover ml-2"
                          />
                        )}
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <MapPin className="h-3 w-3" />
                          <span className="line-clamp-1">{job.location}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <DollarSign className="h-3 w-3" />
                          <span>
                            {job.salaryMin && job.salaryMax
                              ? `${(job.salaryMin / 1000000).toFixed(0)}-${(job.salaryMax / 1000000).toFixed(0)}M VND`
                              : 'Thỏa thuận'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <Clock className="h-3 w-3" />
                          <span className="line-clamp-1">{job.type}</span>
                        </div>
                      </div>
                      <Badge className="mt-3 bg-blue-500/20 text-blue-300 border-blue-500/30 text-xs">
                        {job.experienceLevel || 'Không yêu cầu'}
                      </Badge>
                    </motion.div>
                  ))}
                </div>
                
                {featuredJobs.length === 0 && (
                  <div className="text-center py-8 text-slate-400">
                    <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>{t('guest.login_to_see')}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
