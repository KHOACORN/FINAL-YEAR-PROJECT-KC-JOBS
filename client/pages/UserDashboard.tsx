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
  FileText,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingUp,
  Eye,
  Send,
  Trash2,
  ExternalLink,
  Loader2,
  Upload,
  GraduationCap,
  MessageCircle,
  User,
  ShieldCheck,
  Calendar,
} from 'lucide-react';
import CandidateJobSuggestions from '@/components/CandidateJobSuggestions';

interface DashboardStats {
  totalApplications: number;
  pendingApplications: number;
  viewCount: number;
  savedJobsCount: number;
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

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('token');

      const [statsRes, applicationsRes, savedJobsRes, recommendedRes, contactMessagesRes] =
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
        ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData.data);
      }

      if (applicationsRes.ok) {
        const appData = await applicationsRes.json();
        setApplications(appData.data || []);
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

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Dashboard</h1>
              <p className="text-muted-foreground mt-1">
                Quản lý ứng tuyển và công việc đã lưu
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" asChild>
                <Link to="/cv-management">
                  <Upload className="h-4 w-4 mr-2" />
                  Quản lý CV
                </Link>
              </Button>
              <Button asChild>
                <Link to="/course-recommendations">
                  <GraduationCap className="h-4 w-4 mr-2" />
                  Khóa học đề xuất
                </Link>
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8"
          >
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Tổng ứng tuyển
                    </p>
                    <p className="text-2xl font-bold mt-1">
                      {stats.totalApplications}
                    </p>
                  </div>
                  <Briefcase className="h-8 w-8 text-primary opacity-50" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Đang chờ xét duyệt
                    </p>
                    <p className="text-2xl font-bold mt-1">
                      {stats.pendingApplications}
                    </p>
                  </div>
                  <Clock className="h-8 w-8 text-yellow-500 opacity-50" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Lượt xem hồ sơ
                    </p>
                    <p className="text-2xl font-bold mt-1">
                      {stats.viewCount}
                    </p>
                  </div>
                  <Eye className="h-8 w-8 text-blue-500 opacity-50" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Công việc đã lưu
                    </p>
                    <p className="text-2xl font-bold mt-1">
                      {stats.savedJobsCount}
                    </p>
                  </div>
                  <BookmarkCheck className="h-8 w-8 text-green-500 opacity-50" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Tabs */}
        <Tabs defaultValue="applications" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="applications">
              Ứng tuyển ({applications.length})
            </TabsTrigger>
            <TabsTrigger value="saved">
              Đã lưu ({savedJobs.length})
            </TabsTrigger>
            <TabsTrigger value="recommendations">
              Gợi ý ({recommendedJobs.length})
            </TabsTrigger>
            <TabsTrigger value="contact-response">
              Phản hồi ({contactMessages.length})
            </TabsTrigger>
            <TabsTrigger value="contact">
              Liên hệ
            </TabsTrigger>
          </TabsList>

          {/* Applications Tab */}
          <TabsContent value="applications" className="mt-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="space-y-4"
            >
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
                applications.map((app, idx) => {
                  const statusConfig_data =
                    statusConfig[
                      app.status as keyof typeof statusConfig
                    ] || statusConfig.PENDING;
                  const StatusIcon = statusConfig_data.icon;

                  return (
                    <motion.div
                      key={app.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <Card
                        className="cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => setSelectedApplication(app)}
                      >
                        <CardContent className="pt-6">
                          <div className="flex items-start justify-between">
                            <div className="flex gap-4 flex-1">
                              {app.job.company.logoUrl && (
                                <img
                                  src={app.job.company.logoUrl}
                                  alt={app.job.company.name}
                                  className="h-12 w-12 rounded object-cover"
                                />
                              )}
                              <div className="flex-1">
                                <h3 className="font-semibold text-lg">
                                  {app.job.title}
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                  {app.job.company.name}
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                  Ứng tuyển:{' '}
                                  {new Date(app.createdAt).toLocaleDateString(
                                    'vi-VN'
                                  )}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge className={statusConfig_data.color}>
                                <StatusIcon className="h-3 w-3 mr-1" />
                                {statusConfig_data.label}
                              </Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })
              )}
            </motion.div>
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
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="flex gap-4 flex-1">
                            {job.company.logoUrl && (
                              <img
                                src={job.company.logoUrl}
                                alt={job.company.name}
                                className="h-12 w-12 rounded object-cover"
                              />
                            )}
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg">
                                {job.title}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {job.company.name} • {job.location}
                              </p>
                              <div className="flex gap-2 mt-2">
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
                              <ExternalLink className="h-4 w-4" />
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
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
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
                            
                            {message.response && (
                              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-100">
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
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </motion.div>
          </TabsContent>

          {/* Contact Form Tab */}
          <TabsContent value="contact" className="mt-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="max-w-2xl mx-auto"
            >
              <Card>
                <CardHeader>
                  <CardTitle>Liên hệ với Admin</CardTitle>
                  <CardDescription>
                    Gửi tin nhắn cho quản trị viên nếu bạn cần hỗ trợ
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form 
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const formData = new FormData(e.target as HTMLFormElement);
                      const data = {
                        name: formData.get('name') as string,
                        email: formData.get('email') as string,
                        subject: formData.get('subject') as string,
                        message: formData.get('message') as string,
                      };
                      
                      try {
                        const token = localStorage.getItem('token');
                        const response = await fetch('/api/contact', {
                          method: 'POST',
                          headers: { 
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`
                          },
                          body: JSON.stringify(data),
                        });
                        
                        if (response.ok) {
                          toast.success('Tin nhắn đã được gửi thành công!');
                          (e.target as HTMLFormElement).reset();
                        } else {
                          toast.error('Có lỗi xảy ra khi gửi tin nhắn');
                        }
                      } catch (error) {
                        toast.error('Có lỗi xảy ra khi gửi tin nhắn');
                        console.error(error);
                      }
                    }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="name" className="block text-sm font-medium mb-1">
                          Họ và tên
                        </label>
                        <Input 
                          id="name" 
                          name="name" 
                          placeholder="Nguyễn Văn A" 
                          required 
                        />
                      </div>
                      <div>
                        <label htmlFor="email" className="block text-sm font-medium mb-1">
                          Email
                        </label>
                        <Input 
                          id="email" 
                          name="email" 
                          type="email" 
                          placeholder="email@example.com" 
                          required 
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="subject" className="block text-sm font-medium mb-1">
                        Tiêu đề
                      </label>
                      <Input 
                        id="subject" 
                        name="subject" 
                        placeholder="Tiêu đề tin nhắn" 
                        required 
                      />
                    </div>
                    <div>
                      <label htmlFor="message" className="block text-sm font-medium mb-1">
                        Nội dung
                      </label>
                      <Textarea 
                        id="message" 
                        name="message" 
                        placeholder="Nội dung tin nhắn..." 
                        rows={5} 
                        required 
                      />
                    </div>
                    <Button type="submit" className="w-full">
                      <Send className="h-4 w-4 mr-2" />
                      Gửi tin nhắn
                    </Button>
                  </form>
                </CardContent>
              </Card>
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
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Ngày phỏng vấn
                      </p>
                      <p className="mt-1">
                        {new Date(
                          selectedApplication.interviewDate
                        ).toLocaleDateString('vi-VN')}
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

                  <div className="flex gap-2 pt-4">
                    <Button
                      variant="outline"
                      onClick={() => window.open(
                        `/jobs/${selectedApplication.job.id}`,
                        '_blank'
                      )}
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Xem công việc
                    </Button>
                    {selectedApplication.status === 'PENDING' && (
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