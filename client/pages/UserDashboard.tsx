import { useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Link } from 'react-router-dom';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  Briefcase,
  Clock,
  Eye,
  BookmarkCheck,
  Upload,
  GraduationCap,
  Loader2,
  AlertCircle,
  CheckCircle2,
  MessageSquare,
  Send,
  Sparkles,
  MessageCircle,
  ExternalLink as External,
  Trash2,
  User,
  ShieldCheck,
  Calendar,
  Mail,
  Phone,
  BarChart3,
  TrendingUp,
  Users,
} from 'lucide-react';
import CandidateJobSuggestions from '@/components/CandidateJobSuggestions';
import CustomLineChart from '@/components/CustomLineChart';
import CustomPieChart from '@/components/PieChart';

interface DashboardStats {
  totalApplications: number;
  pendingApplications: number;
  viewCount: number;
  savedJobsCount: number;
}

// Add interface for analytics data
interface AnalyticsData {
  applicationStats: Array<{ label: string; value: number; color: string }>;
  jobTypeStats: Array<{ name: string; value: number; color: string }>;
  statusDistribution: Array<{ name: string; value: number; color: string }>;
}

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt: string;
  response?: string;
  respondedAt?: string;
  respondedBy?: string;
}

interface ApplicationData {
  id: string;
  status: string;
  coverNote?: string;
  interviewDate?: string;
  feedback?: string;  // Thêm trường feedback từ NTD
  createdAt: string;
  job: {
    id: string;
    title: string;
    company: {
      name: string;
      logoUrl?: string;
    };
  };
}

interface SystemMessage {
  id: string;
  content: string;
  createdAt: string;
  user: {
    name: string;
    role: string;
  };
}

interface SavedJobData {
  id: string;
  title: string;
  location: string;
  type: string;
  salaryMin?: number;
  salaryMax?: number;
  company: {
    id: string;
    name: string;
    logoUrl?: string;
  };
  createdAt: string;
}

interface RecommendedJobData {
  id: string;
  title: string;
  location: string;
  type: string;
  description: string;
  salaryMin?: number;
  salaryMax?: number;
  experienceLevel: string;
  company: {
    id: string;
    name: string;
    logoUrl?: string;
  };
}

const statusConfig = {
  PENDING: {
    label: 'Đang chờ',
    color: 'bg-yellow-500/10 text-yellow-700',
    icon: Clock,
  },
  REVIEWING: {
    label: 'Đang xem xét',
    color: 'bg-blue-500/10 text-blue-700',
    icon: Eye,
  },
  INTERVIEW: {
    label: 'Phỏng vấn',
    color: 'bg-purple-500/10 text-purple-700',
    icon: Briefcase,
  },
  OFFER: {
    label: 'Nhận lời mời',
    color: 'bg-green-500/10 text-green-700',
    icon: CheckCircle2,
  },
  REJECTED: {
    label: 'Bị từ chối',
    color: 'bg-red-500/10 text-red-700',
    icon: AlertCircle,
  },
};

export default function UserDashboard() {
  const { user: authUser } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [applications, setApplications] = useState<ApplicationData[]>([]);
  const [savedJobs, setSavedJobs] = useState<SavedJobData[]>([]);
  const [recommendedJobs, setRecommendedJobs] = useState<RecommendedJobData[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] =
    useState<ApplicationData | null>(null);
  
  // Add state for analytics data
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({
    applicationStats: [
      { label: "Java", value: 12, color: "#3b82f6" },
      { label: "Python", value: 8, color: "#10b981" },
      { label: "JavaScript", value: 15, color: "#f59e0b" },
      { label: "C#", value: 6, color: "#8b5cf6" },
      { label: "Other", value: 9, color: "#ef4444" },
    ],
    jobTypeStats: [
      { name: "Full-time", value: 25, color: "#3b82f6" },
      { name: "Part-time", value: 8, color: "#10b981" },
      { name: "Remote", value: 15, color: "#f59e0b" },
      { name: "Contract", value: 7, color: "#8b5cf6" },
    ],
    statusDistribution: [
      { name: "Đang chờ", value: 12, color: "#f59e0b" },
      { name: "Đang xem xét", value: 8, color: "#3b82f6" },
      { name: "Phỏng vấn", value: 5, color: "#8b5cf6" },
      { name: "Nhận lời mời", value: 3, color: "#10b981" },
      { name: "Bị từ chối", value: 7, color: "#ef4444" },
    ]
  });
  
  // Thêm state cho form liên hệ
  const [contactForm, setContactForm] = useState({
    name: authUser?.name || '',
    email: authUser?.email || '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [systemMessages, setSystemMessages] = useState<SystemMessage[]>([]);

  useEffect(() => {
    fetchDashboardData();
    
    // Handle tab navigation based on URL
    const path = window.location.pathname;
    const hash = window.location.hash;
    
    if (path === '/applications' || hash === '#applications') {
      // This would be handled by the Tabs component
    }
    // Other tab handling logic can be added here if needed
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('token');

      const [statsRes, applicationsRes, savedJobsRes, recommendedRes, contactMessagesRes, messagesRes] =
        await Promise.all([
          fetch('/api/user/dashboard/stats', {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch('/api/user/applications', {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch('/api/user/saved-jobs', {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch('/api/user/recommendations', {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch('/api/contact/user', {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch('/api/chat/messages?limit=50', {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData.data);
      }

      if (applicationsRes.ok) {
        const appData = await applicationsRes.json();
        setApplications(appData.applications || []);
      }

      if (savedJobsRes.ok) {
        const jobData = await savedJobsRes.json();
        setSavedJobs(jobData.data || []);
      }

      if (recommendedRes.ok) {
        const recData = await recommendedRes.json();
        setRecommendedJobs(recData.data || []);
      }

      if (contactMessagesRes.ok) {
        const messagesData = await contactMessagesRes.json();
        setContactMessages(messagesData.data || []);
      }

      if (messagesRes.ok) {
        const messagesData = await messagesRes.json();
        console.log('[UserDashboard] Fetched system messages:', messagesData.messages?.length || 0);
        console.log('[UserDashboard] Messages:', messagesData.messages);
        // Get all messages for the authenticated user (backend already filters by userId)
        setSystemMessages(messagesData.messages || []);
      } else {
        console.error('[UserDashboard] Failed to fetch messages');
      }
    } catch (error) {
      toast.error('Không thể tải dữ liệu dashboard');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const unsaveJob = async (jobId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/user/saved-jobs/${jobId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) throw new Error('Failed to unsave job');

      setSavedJobs(savedJobs.filter((job) => job.id !== jobId));
      toast.success('Đã bỏ lưu công việc');
    } catch (error) {
      toast.error('Lỗi bỏ lưu công việc');
      console.error(error);
    }
  };

  const withdrawApplication = async (applicationId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `/api/user/applications/${applicationId}/withdraw`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) throw new Error('Failed to withdraw application');

      fetchDashboardData();
      setSelectedApplication(null);
      toast.success('Đã rút lại đơn ứng tuyển');
    } catch (error) {
      toast.error('Lỗi rút lại đơn ứng tuyển');
      console.error(error);
    }
  };

  // Hàm xử lý gửi form liên hệ
  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(contactForm),
      });
      
      if (response.ok) {
        toast.success('Tin nhắn đã được gửi thành công!');
        setContactForm({
          name: authUser?.name || '',
          email: authUser?.email || '',
          subject: '',
          message: ''
        });
      } else {
        toast.error('Có lỗi xảy ra khi gửi tin nhắn. Vui lòng thử lại.');
      }
    } catch (error) {
      console.error('Error sending contact message:', error);
      toast.error('Có lỗi xảy ra. Vui lòng thử lại sau.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container px-4 sm:px-6 lg:px-8 py-4 sm:py-8 -mt-6 sm:-mt-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-8"
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl font-bold leading-tight">
                <span className="inline-block px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl animate-fade-in">
                  Xin chào, {authUser?.name}! <span className="animate-pulse">👋</span>
                </span>
              </h1>
              <p className="text-base text-muted-foreground mt-3 font-medium">
                Quản lý ứng tuyển và công việc đã lưu
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <Button variant="outline" asChild className="w-full sm:w-auto min-h-[44px]">
                <Link to="/cv-management">
                  <Upload className="h-4 w-4 mr-2" />
                  <span className="truncate">Quản lý CV</span>
                </Link>
              </Button>
              <Button asChild className="w-full sm:w-auto min-h-[44px] bg-gradient-to-r from-indigo-600 to-purple-700 hover:from-indigo-700 hover:to-purple-800">
                <Link to="/course-special">
                  <GraduationCap className="h-4 w-4 mr-2" />
                  <span className="truncate">Khóa học</span>
                </Link>
              </Button>
            </div>
          </div>
          
          {/* Stats Summary */}
          {stats && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6"
            >
              <Card className="hover:shadow-lg transition-all duration-300 border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Tổng ứng tuyển
                      </p>
                      <p className="text-xl font-bold mt-1">
                        {stats.totalApplications}
                      </p>
                    </div>
                    <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                      <Briefcase className="h-4 w-4 text-blue-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-all duration-300 border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Hồ sơ xem
                      </p>
                      <p className="text-xl font-bold mt-1">
                        {stats.viewCount}
                      </p>
                    </div>
                    <div className="h-8 w-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                      <Eye className="h-4 w-4 text-green-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-all duration-300 border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Công việc lưu
                      </p>
                      <p className="text-xl font-bold mt-1">
                        {stats.savedJobsCount}
                      </p>
                    </div>
                    <div className="h-8 w-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                      <BookmarkCheck className="h-4 w-4 text-amber-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-all duration-300 border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Tỷ lệ phản hồi
                      </p>
                      <p className="text-xl font-bold mt-1">
                        {stats.totalApplications > 0 ? Math.round((stats.totalApplications - stats.pendingApplications) / stats.totalApplications * 100) : 0}%
                      </p>
                    </div>
                    <div className="h-8 w-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                      <TrendingUp className="h-4 w-4 text-purple-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </motion.div>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="space-y-4 w-full">
          <TabsList className="flex justify-between p-1 bg-muted/30 rounded-lg w-full">
            <TabsTrigger 
              value="overview" 
              className="px-2 py-2 text-xs font-medium rounded data-[state=active]:bg-background data-[state=active]:shadow-sm flex-1 mx-0.5 first:ml-0 last:mr-0"
            >
              <span className="whitespace-nowrap">Tổng quan</span>
            </TabsTrigger>
            <TabsTrigger 
              value="applications" 
              className="px-2 py-2 text-xs font-medium rounded data-[state=active]:bg-background data-[state=active]:shadow-sm flex-1 mx-0.5 first:ml-0 last:mr-0"
            >
              <span className="whitespace-nowrap">Ứng tuyển</span>
            </TabsTrigger>
            <TabsTrigger 
              value="saved" 
              className="px-2 py-2 text-xs font-medium rounded data-[state=active]:bg-background data-[state=active]:shadow-sm flex-1 mx-0.5 first:ml-0 last:mr-0"
            >
              <span className="whitespace-nowrap">Đã lưu</span>
            </TabsTrigger>
            <TabsTrigger 
              value="recommendations" 
              className="px-2 py-2 text-xs font-medium rounded data-[state=active]:bg-background data-[state=active]:shadow-sm flex-1 mx-0.5 first:ml-0 last:mr-0"
            >
              <span className="whitespace-nowrap">Gợi ý</span>
            </TabsTrigger>
            <TabsTrigger 
              value="notifications" 
              className="px-2 py-2 text-xs font-medium rounded data-[state=active]:bg-background data-[state=active]:shadow-sm flex-1 mx-0.5 first:ml-0 last:mr-0"
            >
              <span className="whitespace-nowrap">Thông báo</span>
            </TabsTrigger>
            <TabsTrigger 
              value="contact-response" 
              className="px-2 py-2 text-xs font-medium rounded data-[state=active]:bg-background data-[state=active]:shadow-sm flex-1 mx-0.5 first:ml-0 last:mr-0"
            >
              <span className="whitespace-nowrap">Phản hồi</span>
            </TabsTrigger>
            <TabsTrigger 
              value="contact" 
              className="px-2 py-2 text-xs font-medium rounded data-[state=active]:bg-background data-[state=active]:shadow-sm flex-1 mx-0.5 first:ml-0 last:mr-0"
              asChild
            >
              <Link to="/contact">
                <span className="whitespace-nowrap">Liên hệ</span>
              </Link>
            </TabsTrigger>
          </TabsList>

          {/* Overview/Analytics Tab */}
          <TabsContent value="overview" className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <CustomLineChart 
                  data={analyticsData.applicationStats.map(item => ({
                    name: item.label,
                    value: item.value,
                    color: item.color
                  }))}
                  title="Kỹ năng ứng tuyển"
                  description="Phân bố số lượng ứng tuyển theo kỹ năng"
                />
                <CustomPieChart 
                  data={analyticsData.jobTypeStats}
                  title="Loại hình công việc"
                  description="Tỷ lệ các loại hình công việc bạn đã ứng tuyển"
                />
              </div>
              
              {/* Status Distribution Chart */}
              <div className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5" />
                      Phân bố trạng thái ứng tuyển
                    </CardTitle>
                    <CardDescription>
                      Thống kê tình trạng các đơn ứng tuyển của bạn
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <CustomPieChart 
                      data={analyticsData.statusDistribution}
                      title=""
                      description=""
                    />
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          </TabsContent>

          {/* Applications Tab */}
          <TabsContent value="applications" className="mt-0">
            <div className="space-y-4">
              {applications.length === 0 ? (
                <Card>
                  <CardContent className="pt-12 text-center pb-12">
                    <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                    <p className="text-muted-foreground">
                      Bạn chưa ứng tuyển công việc nào
                    </p>
                  </CardContent>
                </Card>
              ) : (
                applications.map((app) => {
                  const statusConfig_data =
                    statusConfig[
                      app.status as keyof typeof statusConfig
                    ] || statusConfig.PENDING;
                  const StatusIcon = statusConfig_data.icon;

                  return (
                    <Card
                      key={app.id}
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => setSelectedApplication(app)}
                    >
                      <CardContent className="p-4">
                        <div className="flex flex-col gap-4">
                          <div className="flex gap-3">
                            {app.job.company.logoUrl && (
                              <img
                                src={app.job.company.logoUrl}
                                alt={app.job.company.name}
                                className="h-12 w-12 rounded object-cover"
                              />
                            )}
                            <div className="flex-1">
                              <h3 className="font-semibold text-base">
                                {app.job.title}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {app.job.company.name}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm text-muted-foreground">
                                Ứng tuyển: {new Date(app.createdAt).toLocaleDateString('vi-VN')}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge className={statusConfig_data.color}>
                                <StatusIcon className="h-3 w-3 mr-1" />
                                {statusConfig_data.label}
                              </Badge>
                            </div>
                            {app.interviewDate && (
                              <div className="flex items-center gap-2 mt-2 p-2 bg-purple-50 rounded border border-purple-200">
                                <Calendar className="h-4 w-4 text-purple-600" />
                                <span className="text-sm text-purple-700 font-medium">
                                  📅 Phỏng vấn: {new Date(app.interviewDate).toLocaleString('vi-VN')}
                                </span>
                              </div>
                            )}
                            {app.feedback && (
                              <div className="mt-2 p-3 bg-blue-50 rounded border border-blue-200">
                                <div className="flex items-center gap-2 mb-1">
                                  <MessageSquare className="h-4 w-4 text-blue-600" />
                                  <span className="text-xs font-semibold text-blue-700">Phản hồi từ NTD:</span>
                                </div>
                                <p className="text-sm text-blue-800 whitespace-pre-line">{app.feedback}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </TabsContent>

          {/* Saved Jobs Tab */}
          <TabsContent value="saved" className="mt-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="space-y-4"
            >
              {savedJobs.length === 0 ? (
                <Card>
                  <CardContent className="pt-12 text-center pb-12">
                    <BookmarkCheck className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                    <p className="text-muted-foreground">
                      Bạn chưa lưu công việc nào
                    </p>
                  </CardContent>
                </Card>
              ) : (
                savedJobs.map((job, idx) => (
                  <motion.div
                    key={job.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <Card>
                      <CardContent className="p-5">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div className="flex gap-4 flex-1">
                            {job.company.logoUrl && (
                              <img
                                src={job.company.logoUrl}
                                alt={job.company.name}
                                className="h-12 w-12 rounded object-cover"
                              />
                            )}
                            <div className="flex-1">
                              <h3 className="font-semibold text-base sm:text-lg">
                                {job.title}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {job.company.name} • {job.location}
                              </p>
                              <div className="flex flex-wrap gap-2 mt-2">
                                <Badge variant="outline">{job.type}</Badge>
                                {job.salaryMin && job.salaryMax && (
                                  <Badge variant="secondary">
                                    {(
                                      job.salaryMin / 1000000
                                    ).toFixed(0)}-
                                    {(
                                      job.salaryMax / 1000000
                                    ).toFixed(0)}M VND
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                window.open(`/jobs/${job.id}`, '_blank')
                              }
                            >
                              <External className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => unsaveJob(job.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </motion.div>
          </TabsContent>

          {/* Recommendations Tab */}
          <TabsContent value="recommendations" className="mt-6">
            <CandidateJobSuggestions />
          </TabsContent>

          {/* Contact Messages Tab */}
          <TabsContent value="contact-response" className="mt-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="space-y-4"
            >
              {contactMessages.length === 0 ? (
                <Card className="border-2 border-dashed border-muted-foreground/20">
                  <CardContent className="pt-12 text-center pb-12">
                    <div className="mx-auto bg-muted rounded-full p-4 w-16 h-16 flex items-center justify-center mb-4">
                      <MessageCircle className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Chưa có phản hồi nào</h3>
                    <p className="text-muted-foreground mb-4">
                      Bạn chưa nhận phản hồi nào từ admin
                    </p>
                    <Button asChild>
                      <Link to="#contact">
                        <Send className="h-4 w-4 mr-2" />
                        Gửi tin nhắn ngay
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                contactMessages.map((message, idx) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <Card className="border-l-4 border-l-blue-500 hover:shadow-lg transition-all duration-300">
                      <CardContent className="p-5">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-2 mb-3">
                              <h3 className="font-bold text-lg text-primary">
                                {message.subject}
                              </h3>
                              <Badge 
                                variant={message.status === 'replied' ? 'default' : 'secondary'}
                                className={message.status === 'replied' ? 'bg-green-500' : ''}
                              >
                                {message.status === 'replied' ? 'Đã phản hồi' : 'Chờ phản hồi'}
                              </Badge>
                            </div>
                            
                            <div className="bg-muted/50 p-4 rounded-lg mb-4">
                              <div className="flex items-start gap-2 mb-2">
                                <User className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                                <div>
                                  <p className="text-sm font-medium">{message.name}</p>
                                  <p className="text-xs text-muted-foreground">{message.email}</p>
                                </div>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {message.message}
                              </p>
                            </div>
                            
                            <div className="flex flex-wrap items-center justify-between mt-4 pt-4 border-t">
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                Gửi: {new Date(message.createdAt).toLocaleString('vi-VN')}
                              </p>
                              {!message.response && (
                                <Badge variant="outline" className="text-orange-600 border-orange-200">
                                  <Clock className="h-3 w-3 mr-1" />
                                  Chờ phản hồi
                                </Badge>
                              )}
                            </div>
                            
                            {message.response && (
                              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-100 mt-4">
                                <div className="flex items-center gap-2 mb-2">
                                  <Badge variant="outline" className="bg-white text-blue-700 font-semibold">Phản hồi từ admin</Badge>
                                </div>
                                <div className="flex items-start gap-2">
                                  <ShieldCheck className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                                  <div>
                                    <p className="text-sm text-gray-800 dark:text-gray-800 font-medium">{message.response}</p>
                                    {message.respondedAt && (
                                      <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        {new Date(message.respondedAt).toLocaleString('vi-VN')}
                                      </p>
                                    )}
                                    {message.respondedBy && (
                                      <p className="text-xs text-muted-foreground mt-1">
                                        bởi {message.respondedBy}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </motion.div>
          </TabsContent>

          {/* Notifications Tab - Thông báo từ Nhà tuyển dụng */}
          <TabsContent value="notifications" className="mt-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="space-y-4"
            >
              {systemMessages.length === 0 ? (
                <Card className="border-2 border-dashed border-muted-foreground/20">
                  <CardContent className="pt-12 text-center pb-12">
                    <div className="mx-auto bg-muted rounded-full p-4 w-16 h-16 flex items-center justify-center mb-4">
                      <MessageCircle className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Chưa có thông báo nào</h3>
                    <p className="text-muted-foreground mb-4">
                      Bạn sẽ nhận được thông báo khi nhà tuyển dụng cập nhật trạng thái hồ sơ ứng tuyển của bạn
                    </p>
                    <Button asChild variant="outline">
                      <Link to="#applications">
                        <Briefcase className="h-4 w-4 mr-2" />
                        Xem hồ sơ ứng tuyển
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                systemMessages.map((message, idx) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <Card className="border-l-4 border-l-purple-500 hover:shadow-lg transition-all duration-300">
                      <CardContent className="p-5">
                        <div className="flex flex-col gap-3">
                          <div className="flex items-start gap-3">
                            <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                              <MessageSquare className="h-5 w-5 text-purple-600" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="font-bold text-base text-primary">
                                  Thông báo từ nhà tuyển dụng
                                </h3>
                                <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-200">
                                  <Clock className="h-3 w-3 mr-1" />
                                  {new Date(message.createdAt).toLocaleString('vi-VN', { 
                                    hour: '2-digit', 
                                    minute: '2-digit',
                                    day: '2-digit',
                                    month: '2-digit'
                                  })}
                                </Badge>
                              </div>
                              
                              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 rounded-lg border border-purple-100">
                                <p className="text-sm text-gray-800 leading-relaxed">
                                  {message.content}
                                </p>
                              </div>
                              
                              <div className="flex items-center justify-between mt-3 pt-3 border-t">
                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  Gửi: {new Date(message.createdAt).toLocaleString('vi-VN')}
                                </p>
                                <Button variant="ghost" size="sm" asChild className="text-purple-600 hover:text-purple-700">
                                  <Link to="#applications">
                                    <External className="h-3 w-3 mr-1" />
                                    Xem hồ sơ
                                  </Link>
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </motion.div>
          </TabsContent>


        </Tabs>

        {/* Application Detail Dialog */}
        <Dialog
          open={!!selectedApplication}
          onOpenChange={() => setSelectedApplication(null)}
        >
          <DialogContent className="max-w-2xl">
            {selectedApplication && (
              <>
                <DialogHeader>
                  <DialogTitle>
                    {selectedApplication.job.title}
                  </DialogTitle>
                  <DialogDescription>
                    {selectedApplication.job.company.name}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Trạng thái</p>
                   <Badge
                      className={`${
                        statusConfig[
                          selectedApplication.status as keyof typeof statusConfig
                        ]?.color || statusConfig.PENDING.color
                      } mt-1`}
                    >
                      {
                        statusConfig[
                          selectedApplication.status as keyof typeof statusConfig
                        ]?.label || 'Đang chờ'
                      }
                    </Badge>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">
                      Ngày ứng tuyển
                    </p>
                    <p className="mt-1">
                      {new Date(
                        selectedApplication.createdAt
                      ).toLocaleDateString('vi-VN')}
                    </p>
                  </div>

                  {selectedApplication.interviewDate && (
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="h-5 w-5 text-purple-600" />
                        <h4 className="font-semibold text-purple-800">📅 Lịch hẹn phỏng vấn</h4>
                      </div>
                      <p className="text-purple-900 font-medium">
                        {new Date(
                          selectedApplication.interviewDate
                        ).toLocaleString('vi-VN')}
                      </p>
                      <p className="text-sm text-purple-700 mt-2">
                        Vui lòng chuẩn bị đầy đủ và đến đúng giờ. Nếu có bất kỳ thay đổi nào, nhà tuyển dụng sẽ thông báo sớm.
                      </p>
                    </div>
                  )}

                  {selectedApplication.coverNote && (
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Thư xin việc
                      </p>
                      <p className="mt-2 p-3 bg-muted rounded text-sm">
                        {selectedApplication.coverNote}
                      </p>
                    </div>
                  )}

                  {/* Thêm phần hiển thị phản hồi từ NTD */}
                  {selectedApplication.feedback && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <ShieldCheck className="h-5 w-5 text-blue-600" />
                        <h4 className="font-semibold text-blue-800">Phản hồi từ nhà tuyển dụng</h4>
                      </div>
                      <p className="text-blue-900 whitespace-pre-wrap">
                        {selectedApplication.feedback}
                      </p>
                    </div>
                  )}

                  <div className="flex gap-2 pt-4">
                    <Button
                      variant="outline"
                      onClick={() => {
                        // Kiểm tra định dạng ID trước khi mở link
                        if (selectedApplication?.job?.id) {
                          // Kiểm tra định dạng CUID (chuỗi ký tự, không phải số đơn giản)
                          const jobId = selectedApplication.job.id;
                          if (jobId.length > 10 && jobId.startsWith('c')) {
                            window.open(
                              `/jobs/${jobId}`,
                              '_blank'
                            );
                          } else {
                            toast.error('Định dạng ID công việc không hợp lệ');
                          }
                        } else {
                          toast.error('Không tìm thấy thông tin công việc');
                        }
                      }}
                      disabled={!selectedApplication?.job?.id}
                    >
                      <External className="h-4 w-4 mr-2" />
                      Xem công việc
                    </Button>
                    {selectedApplication?.status === 'PENDING' && (
                      <Button
                        variant="destructive"
                        onClick={() =>
                          withdrawApplication(selectedApplication.id)
                        }
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Rút lại đơn
                      </Button>
                    )}
                  </div>

                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}