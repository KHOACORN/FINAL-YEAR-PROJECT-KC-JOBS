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
    <div className="min-h-screen bg-background pb-12">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-gradient-to-r from-primary/10 via-purple-500/10 to-pink-500/10 border-b border-border"
      >
        <div className="container mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="inline-flex items-center gap-2 mb-4 px-4 py-2 bg-muted/50 rounded-full backdrop-blur-sm border border-border"
            >
              <Sparkles className="h-4 w-4 text-accent" />
              <span className="text-sm font-medium text-foreground">{t('guest.mode_title')}</span>
            </motion.div>
            <motion.h1
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent mb-4"
            >
              👋 {t('guest.welcome')}
            </motion.h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t('guest.description')}
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-4 justify-center items-center">
            <Button
              size="lg"
              onClick={() => navigate('/jobs')}
              className="bg-primary hover:bg-primary/90 shadow-lg"
            >
              <Search className="mr-2 h-5 w-5" />
              {t('guest.browse_jobs')}
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate('/companies')}
              className="border-border hover:bg-muted/50 backdrop-blur-sm"
            >
              <Building2 className="mr-2 h-5 w-5" />
              {t('guest.explore_companies')}
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate('/courses')}
              className="border-border hover:bg-muted/50 backdrop-blur-sm"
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
            <Card className="bg-card border-border backdrop-blur-sm hover:shadow-xl transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {t('guest.total_jobs')}
                </CardTitle>
                <Briefcase className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">{stats.totalJobs}</div>
                <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  {t('guest.available')}
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="bg-card border-border backdrop-blur-sm hover:shadow-xl transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {t('guest.total_companies')}
                </CardTitle>
                <Building2 className="h-5 w-5 text-purple-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">{stats.totalCompanies}</div>
                <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                  <UserCheck className="h-3 w-3" />
                  {t('guest.hiring')}
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="bg-card border-border backdrop-blur-sm hover:shadow-xl transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {t('guest.total_courses')}
                </CardTitle>
                <GraduationCap className="h-5 w-5 text-pink-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">{stats.totalCourses}</div>
                <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                  <FileText className="h-3 w-3" />
                  {t('guest.available_now')}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Guest Limitations Notice */}
        <motion.div variants={itemVariants}>
          <Card className="bg-muted/50 border-border backdrop-blur-sm mb-8">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Eye className="h-5 w-5" />
                {t('guest.mode_title')}
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                {t('guest.limitations_description')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-foreground mb-6">
                <div className="flex items-center gap-2 p-2 rounded-lg bg-muted">
                  <span className="text-lg">❌</span>
                  <span>{t('guest.cannot_apply')}</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-muted">
                  <span className="text-lg">❌</span>
                  <span>{t('guest.cannot_post')}</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-muted">
                  <span className="text-lg">❌</span>
                  <span>{t('guest.cannot_message')}</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-muted">
                  <span className="text-lg">❌</span>
                  <span>{t('guest.cannot_save')}</span>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={() => navigate('/auth/login?tab=signup')}
                  className="bg-green-600 hover:bg-green-700 flex-1"
                >
                  <UserCheck className="mr-2 h-4 w-4" />
                  {t('guest.signup_cta')}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate('/auth/login')}
                  className="border-border hover:bg-muted/50 flex-1 backdrop-blur-sm"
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
            <Card className="bg-card border-border backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-foreground flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    <span>{t('guest.featured_jobs')}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate('/jobs')}
                    className="hover:bg-muted"
                  >
                    {t('guest.view_all')}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  {t('guest.latest_jobs')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {featuredJobs.map((job) => (
                    <motion.div
                      key={job.id}
                      whileHover={{ scale: 1.02 }}
                      className="bg-muted/50 rounded-lg p-4 border border-border cursor-pointer hover:border-primary/50 transition-all"
                      onClick={() => navigate(`/jobs/${job.id}`)}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground mb-1 line-clamp-1">{job.title}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-1">{job.company?.name}</p>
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
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          <span className="line-clamp-1">{job.location}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <DollarSign className="h-3 w-3" />
                          <span>
                            {job.salaryMin && job.salaryMax
                              ? `${(job.salaryMin / 1000000).toFixed(0)}-${(job.salaryMax / 1000000).toFixed(0)}M VND`
                              : 'Thỏa thuận'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span className="line-clamp-1">{job.type}</span>
                        </div>
                      </div>
                      <Badge className="mt-3 bg-primary/10 text-primary border-primary/30 text-xs">
                        {job.experienceLevel || 'Không yêu cầu'}
                      </Badge>
                    </motion.div>
                  ))}
                </div>
                
                {featuredJobs.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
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
