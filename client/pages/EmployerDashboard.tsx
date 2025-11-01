import { useAuth } from "@/components/AuthProvider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Building2, 
  Briefcase, 
  Users, 
  FileText, 
  TrendingUp, 
  Eye,
  MessageSquare,
  Plus,
  Settings,
  BarChart3,
  Loader2,
  Send,
  Clock,
  Calendar,
  User,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import EmployerCandidateSuggestions from "@/components/EmployerCandidateSuggestions";

interface Job {
  id: string;
  title: string;
  type: string;
  isActive: boolean;
  createdAt: string;
  _count?: {
    applications: number;
  };
}

interface Application {
  id: string;
  status: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    avatarUrl?: string;
  };
  job: {
    id: string;
    title: string;
    company?: {
      name: string;
    };
  };
  cv?: {
    id: string;
    fileName: string;
    filePath: string;
  };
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

export default function EmployerDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [stats, setStats] = useState({
    totalJobs: 0,
    activeJobs: 0,
    totalApplications: 0,
    pendingApplications: 0,
  });

  useEffect(() => {
    fetchEmployerData();
  }, []);

  const fetchEmployerData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      // Fetch jobs, applications và contact messages song song
      const [jobsRes, applicationsRes, contactMessagesRes] = await Promise.all([
        fetch('/api/jobs', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch('/api/applications', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch('/api/contact/user', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (jobsRes.ok) {
        const jobsData = await jobsRes.json();
        const employerJobs = jobsData.jobs || [];
        setJobs(employerJobs);
        
        // Tính stats từ jobs
        setStats(prev => ({
          ...prev,
          totalJobs: employerJobs.length,
          activeJobs: employerJobs.filter((j: Job) => j.isActive).length,
        }));
      }

      if (applicationsRes.ok) {
        const appData = await applicationsRes.json();
        const apps = appData.data || [];
        setApplications(apps);
        
        // Tính stats từ applications
        setStats(prev => ({
          ...prev,
          totalApplications: apps.length,
          pendingApplications: apps.filter((a: Application) => a.status === 'PENDING').length,
        }));
      }

      if (contactMessagesRes.ok) {
        const messagesData = await contactMessagesRes.json();
        setContactMessages(messagesData.data || []);
      }
    } catch (error) {
      console.error('Error fetching employer data:', error);
      toast.error('Không thể tải dữ liệu dashboard');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "Tổng tin tuyển dụng",
      value: stats.totalJobs,
      icon: Briefcase,
      description: `${stats.activeJobs} tin đang hoạt động`,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      title: "Ứng viên ứng tuyển",
      value: stats.totalApplications,
      icon: Users,
      description: `${stats.pendingApplications} hồ sơ chờ xét duyệt`,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
    {
      title: "Lượt xem công ty",
      value: "1,234",
      icon: Eye,
      description: "+15% so với tháng trước",
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
    {
      title: "Tỷ lệ phản hồi",
      value: "87%",
      icon: TrendingUp,
      description: "Thời gian phản hồi: 2.3 ngày",
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
    },
  ];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diff === 0) return 'Hôm nay';
    if (diff === 1) return '1 ngày trước';
    if (diff < 7) return `${diff} ngày trước`;
    if (diff < 30) return `${Math.floor(diff / 7)} tuần trước`;
    return `${Math.floor(diff / 30)} tháng trước`;
  };

  if (loading) {
    return (
      <div className="container py-8 flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Đang tải...</span>
      </div>
    );
  }

  return (
    <div className="container px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8">
        <div className="flex-1">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold leading-tight">
            Chào mừng trở lại, {user?.name}! 👋
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            Quản lý tuyển dụng và kết nối với ứng viên tài năng
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Button variant="outline" asChild className="w-full sm:w-auto min-h-[44px]">
            <Link to="/companies">
              <Building2 className="h-4 w-4 mr-2 flex-shrink-0" />
              <span className="truncate">Quản lý công ty</span>
            </Link>
          </Button>
          <Button asChild className="w-full sm:w-auto min-h-[44px]">
            <Link to="/post-job">
              <Plus className="h-4 w-4 mr-2 flex-shrink-0" />
              <span className="truncate">Đăng tin tuyển dụng</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid - Mobile Optimized */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4 sm:p-6">
                <CardTitle className="text-xs sm:text-sm font-medium line-clamp-2">
                  {stat.title}
                </CardTitle>
                <div className={`h-8 w-8 sm:h-10 sm:w-10 rounded-full ${stat.bgColor} flex items-center justify-center flex-shrink-0`}>
                  <stat.icon className={`h-4 w-4 sm:h-5 sm:w-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
                <div className="text-xl sm:text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main Content */}
      <Tabs defaultValue="jobs" className="space-y-4 sm:space-y-6">
        <TabsList className="w-full grid grid-cols-5 h-auto">
          <TabsTrigger value="jobs" className="text-xs sm:text-sm py-2 sm:py-2.5">
            Tin tuyển dụng
          </TabsTrigger>
          <TabsTrigger value="applications" className="text-xs sm:text-sm py-2 sm:py-2.5">
            Hồ sơ ứng viên
          </TabsTrigger>
          <TabsTrigger value="analytics" className="text-xs sm:text-sm py-2 sm:py-2.5">
            Thống kê
          </TabsTrigger>
          <TabsTrigger value="contact-response" className="text-xs sm:text-sm py-2 sm:py-2.5">
            Phản hồi ({contactMessages.length})
          </TabsTrigger>
          <TabsTrigger value="contact" className="text-xs sm:text-sm py-2 sm:py-2.5">
            Liên hệ
          </TabsTrigger>
        </TabsList>

        {/* Jobs Tab */}
        <TabsContent value="jobs" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <CardTitle className="text-base sm:text-lg">Tin tuyển dụng của bạn</CardTitle>
                    <CardDescription className="text-sm">
                      Quản lý và theo dõi các tin tuyển dụng
                    </CardDescription>
                  </div>
                  <Button asChild className="w-full sm:w-auto min-h-[44px]">
                    <Link to="/post-job">
                      <Plus className="h-4 w-4 mr-2" />
                      Đăng tin mới
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <div className="space-y-3 sm:space-y-4">
                  {jobs.length === 0 ? (
                    <div className="text-center py-8 sm:py-12 text-muted-foreground">
                      <Briefcase className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 opacity-50" />
                      <p className="text-sm sm:text-base">Bạn chưa đăng tin tuyển dụng nào</p>
                    </div>
                  ) : (
                    jobs.map((job) => (
                      <div
                        key={job.id}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 sm:p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                            <h3 className="font-semibold text-sm sm:text-base truncate">{job.title}</h3>
                            <Badge variant={job.isActive ? 'default' : 'secondary'} className="w-fit">
                              {job.isActive ? 'Đang hoạt động' : 'Tạm dừng'}
                            </Badge>
                          </div>
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs sm:text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3 flex-shrink-0" />
                              {job._count?.applications || 0} ứng viên
                            </span>
                            <span className="text-xs">Đăng {formatDate(job.createdAt)}</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" asChild className="flex-1 sm:flex-none min-h-[40px] sm:min-h-[36px]">
                            <Link to={`/jobs/${job.id}`}>
                              <Eye className="h-4 w-4 sm:mr-2" />
                              <span className="hidden sm:inline">Xem</span>
                            </Link>
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
            
            {/* Candidate Suggestions */}
            <div>
              <EmployerCandidateSuggestions />
            </div>
          </div>
        </TabsContent>

        {/* Applications Tab */}
        <TabsContent value="applications" className="space-y-4">
          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-base sm:text-lg">Hồ sơ ứng viên mới</CardTitle>
              <CardDescription className="text-sm">
                {stats.pendingApplications} hồ sơ đang chờ xét duyệt
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <div className="space-y-3 sm:space-y-4">
                {applications.length === 0 ? (
                  <div className="text-center py-8 sm:py-12 text-muted-foreground">
                    <Users className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 opacity-50" />
                    <p className="text-sm sm:text-base">Chưa có ứng viên nào ứng tuyển</p>
                  </div>
                ) : (
                  applications.map((app) => (
                    <div
                      key={app.id}
                      className="flex flex-col sm:flex-row gap-3 sm:gap-4 p-3 sm:p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0">
                        <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          {app.user.avatarUrl ? (
                            <img src={app.user.avatarUrl} alt={app.user.name} className="h-12 w-12 sm:h-14 sm:w-14 rounded-full object-cover" />
                          ) : (
                            <Users className="h-6 w-6 sm:h-7 sm:w-7 text-primary" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-1">
                            <h3 className="font-semibold text-sm sm:text-base truncate">{app.user.name}</h3>
                            <Badge variant="outline" className="w-fit text-xs">{app.status}</Badge>
                          </div>
                          <div className="flex flex-col gap-1 text-xs sm:text-sm text-muted-foreground">
                            <span className="truncate">Ứng tuyển: {app.job.title}</span>
                            {app.job.company && (
                              <span className="truncate">Công ty: {app.job.company.name}</span>
                            )}
                            <span>Ứng tuyển {formatDate(app.createdAt)}</span>
                          </div>

                        </div>
                      </div>
                      <div className="flex flex-wrap sm:flex-nowrap gap-2">
                        <Button variant="outline" size="sm" asChild className="flex-1 sm:flex-none min-h-[40px] sm:min-h-[36px]">
                          <Link to={`/candidates/${app.user.id}`}>
                            <Eye className="h-4 w-4 sm:mr-2" />
                            <span className="hidden sm:inline">Xem hồ sơ</span>
                            <span className="sm:hidden">Hồ sơ</span>
                          </Link>
                        </Button>
                        {app.cv && (
                          <Button variant="outline" size="sm" asChild className="flex-1 sm:flex-none min-h-[40px] sm:min-h-[36px]">
                            <a href={app.cv.filePath} target="_blank" rel="noopener noreferrer">
                              <FileText className="h-4 w-4 sm:mr-2" />
                              <span className="hidden sm:inline">Xem CV</span>
                              <span className="sm:hidden">CV</span>
                            </a>
                          </Button>
                        )}
                        <Button 
                          size="sm" 
                          className="flex-1 sm:flex-none min-h-[40px] sm:min-h-[36px]"
                          onClick={() => {
                            if (app.user.email) {
                              // Cải thiện cách lấy tên công ty
                              const companyName = app.job.company?.name || 'công ty';
                              const subject = `Thông báo từ ${companyName} về vị trí ${app.job.title}`;
                              const message = `Xin chào ${app.user.name},

Tôi là nhà tuyển dụng từ ${companyName}. Tôi đã xem hồ sơ của bạn cho vị trí ${app.job.title} và muốn trao đổi thêm.

Trân trọng,`;
                              const mailtoLink = `mailto:${app.user.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
                              window.open(mailtoLink, '_blank');
                            }
                          }}
                        >
                          <MessageSquare className="h-4 w-4 sm:mr-2" />
                          <span className="hidden sm:inline">Liên hệ</span>
                          <span className="sm:hidden">Chat</span>
                        </Button>

                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Thống kê ứng tuyển
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  Biểu đồ thống kê sẽ được hiển thị ở đây
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Xu hướng tuyển dụng
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  Biểu đồ xu hướng sẽ được hiển thị ở đây
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Contact Messages Tab */}
        <TabsContent value="contact-response" className="space-y-4">
          <Card className="border-0 shadow-none">
            <CardHeader className="px-0">
              <CardTitle className="flex items-center gap-2 text-xl">
                <MessageSquare className="h-5 w-5 text-primary" />
                Phản hồi từ Admin
              </CardTitle>
              <CardDescription>
                Xem lại các tin nhắn bạn đã gửi và phản hồi từ admin
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <div className="space-y-4">
                {contactMessages.length === 0 ? (
                  <Card className="border-2 border-dashed border-muted-foreground/20">
                    <CardContent className="pt-8 text-center pb-8">
                      <div className="mx-auto bg-muted rounded-full p-4 w-16 h-16 flex items-center justify-center mb-4">
                        <MessageSquare className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <h3 className="text-lg font-semibold mb-2">Chưa có tin nhắn nào</h3>
                      <p className="text-muted-foreground mb-4">
                        Bạn chưa gửi tin nhắn nào cho admin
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
                  contactMessages.map((message) => (
                    <Card key={message.id} className="border-l-4 border-l-blue-500 hover:shadow-md transition-all">
                      <CardContent className="pt-5">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="font-bold text-lg text-primary">{message.subject}</h3>
                            <p className="text-sm text-muted-foreground">{message.name} • {message.email}</p>
                          </div>
                          <Badge 
                            variant={message.status === 'replied' ? 'default' : 'secondary'}
                            className={message.status === 'replied' ? 'bg-green-500' : ''}
                          >
                            {message.status === 'replied' ? 'Đã phản hồi' : 'Chờ phản hồi'}
                          </Badge>
                        </div>
                        
                        <div className="bg-muted/50 p-4 rounded-lg mb-4">
                          <p className="text-sm text-muted-foreground">{message.message}</p>
                        </div>
                        
                        {message.response && (
                          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-100 mb-4">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="outline" className="bg-white text-blue-700 font-semibold">Phản hồi từ admin</Badge>
                              <span className="font-medium text-blue-700">:</span>
                            </div>
                            <p className="text-sm text-gray-800 dark:text-gray-800 font-medium mb-2">{message.response}</p>
                            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                              {message.respondedAt && (
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {new Date(message.respondedAt).toLocaleString('vi-VN')}
                                </span>
                              )}
                              {message.respondedBy && (
                                <span className="flex items-center gap-1">
                                  <User className="h-3 w-3" />
                                  {message.respondedBy}
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                        
                        <div className="flex flex-wrap items-center justify-between pt-3 border-t">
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
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Contact Tab */}
        <TabsContent value="contact" className="space-y-4">
          <div className="max-w-2xl mx-auto">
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
                      <label htmlFor="employer-name" className="block text-sm font-medium mb-1">
                        Họ và tên
                      </label>
                      <Input 
                        id="employer-name" 
                        name="name" 
                        placeholder="Nguyễn Văn A" 
                        defaultValue={user?.name || ''}
                        required 
                      />
                    </div>
                    <div>
                      <label htmlFor="employer-email" className="block text-sm font-medium mb-1">
                        Email
                      </label>
                      <Input 
                        id="employer-email" 
                        name="email" 
                        type="email" 
                        placeholder="email@example.com" 
                        defaultValue={user?.email || ''}
                        required 
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="employer-subject" className="block text-sm font-medium mb-1">
                      Tiêu đề
                    </label>
                    <Input 
                      id="employer-subject" 
                      name="subject" 
                      placeholder="Tiêu đề tin nhắn" 
                      required 
                    />
                  </div>
                  <div>
                    <label htmlFor="employer-message" className="block text-sm font-medium mb-1">
                      Nội dung
                    </label>
                    <Textarea 
                      id="employer-message" 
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
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
