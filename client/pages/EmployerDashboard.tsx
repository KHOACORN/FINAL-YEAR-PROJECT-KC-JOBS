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
  Mail,
  Phone,
  MessageCircle,
  Globe,
  MapPin,
  DollarSign,
  Award,
  Star,
  ExternalLink,
  Filter,
  Search,
  Bell,
  BellRing,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Trash2,
  ToggleLeft,
  ToggleRight
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import EmployerCandidateSuggestions from "@/components/EmployerCandidateSuggestions";
import CustomLineChart from "@/components/CustomLineChart";
import CustomPieChart from "@/components/PieChart";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface Job {
  id: string;
  title: string;
  type: string;
  isActive: boolean;
  createdAt: string;
  location: string;
  salaryMin?: number;
  salaryMax?: number;
  _count?: {
    applications: number;
  };
}

interface Application {
  id: string;
  status: string;
  feedback?: string | null;
  interviewDate?: string | null;
  createdAt: string;
  updatedAt: string;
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
      id: string;
      name: string;
      logoUrl?: string;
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

interface EmployerDashboardProps {
  initialTab?: string;
}

export default function EmployerDashboard({ initialTab }: EmployerDashboardProps) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [stats, setStats] = useState({
    totalJobs: 0,
    activeJobs: 0,
    totalApplications: 0,
    pendingApplications: 0,
    totalViews: 1234,
    responseRate: 87,
  });
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [isResponseDialogOpen, setIsResponseDialogOpen] = useState(false);
  const [responseMessage, setResponseMessage] = useState('');
  const [responseStatus, setResponseStatus] = useState<string>('REVIEWING');
  const [interviewDate, setInterviewDate] = useState<string>('');
  const [activeTab, setActiveTab] = useState(initialTab || "overview");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  
  // Xử lý tab ban đầu dựa trên URL, query parameters và navigation state
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const tabParam = searchParams.get('tab');
    
    // Kiểm tra navigation state (từ Header dropdown)
    const stateTab = (location.state as any)?.tab;
    
    // Ưu tiên: navigation state > query param > pathname > initialTab
    if (stateTab) {
      setActiveTab(stateTab);
      // Xóa state để không bị lưu khi refresh
      navigate(location.pathname, { replace: true, state: {} });
    } else if (tabParam) {
      setActiveTab(tabParam);
    } else if (location.pathname === '/applications') {
      setActiveTab('applications');
    } else if (location.pathname === '/analytics') {
      setActiveTab('analytics');
    }
  }, [location, navigate]);

  // Thêm state cho form liên hệ
  const [contactForm, setContactForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    subject: '',
    message: ''
  });

  // Thêm state cho dữ liệu thống kê
  const [analyticsData, setAnalyticsData] = useState({
    applicationStats: [
      { label: "Java", value: 24, color: "#3b82f6" },
      { label: "Python", value: 18, color: "#10b981" },
      { label: "JavaScript", value: 32, color: "#f59e0b" },
      { label: "C#", value: 15, color: "#8b5cf6" },
      { label: "Other", value: 11, color: "#ef4444" },
    ],
    jobTypeStats: [
      { name: "Full-time", value: 45, color: "#3b82f6" },
      { name: "Part-time", value: 15, color: "#10b981" },
      { name: "Remote", value: 25, color: "#f59e0b" },
      { name: "Contract", value: 15, color: "#8b5cf6" },
    ]
  });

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

      console.log('Jobs API Response:', jobsRes);
      console.log('Applications API Response:', applicationsRes);
      console.log('Contact Messages API Response:', contactMessagesRes);

      if (jobsRes.ok) {
        const jobsData = await jobsRes.json();
        console.log('Jobs Data:', jobsData);
        const employerJobs = jobsData.jobs || [];
        setJobs(employerJobs);
        
        // Tính stats từ jobs
        setStats(prev => ({
          ...prev,
          totalJobs: employerJobs.length,
          activeJobs: employerJobs.filter((j: Job) => j.isActive).length,
        }));
      } else {
        console.error('Failed to fetch jobs:', jobsRes.status, jobsRes.statusText);
      }

      if (applicationsRes.ok) {
        const appData = await applicationsRes.json();
        console.log('Applications Data:', appData);
        const apps = appData.applications || [];
        setApplications(apps);
        
        // Tính stats từ applications - Real-time chính xác
        const pendingCount = apps.filter((a: Application) => a.status === 'PENDING').length;
        console.log('[STATS] Total applications:', apps.length);
        console.log('[STATS] Pending applications:', pendingCount);
        
        setStats(prev => ({
          ...prev,
          totalApplications: apps.length,
          pendingApplications: pendingCount,
        }));
      } else {
        console.error('Failed to fetch applications:', applicationsRes.status, applicationsRes.statusText);
      }

      if (contactMessagesRes.ok) {
        const messagesData = await contactMessagesRes.json();
        console.log('Contact Messages Data:', messagesData);
        setContactMessages(messagesData.data || []);
      } else {
        console.error('Failed to fetch contact messages:', contactMessagesRes.status, contactMessagesRes.statusText);
      }
    } catch (error) {
      console.error('Error fetching employer data:', error);
      toast.error('Không thể tải dữ liệu dashboard');
    } finally {
      setLoading(false);
    }
  };
  
  // Thêm hàm để fetch dữ liệu thống kê
  const fetchAnalyticsData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Gọi API để lấy dữ liệu thống kê
      // Note: Chúng ta cần xác định đúng endpoint cho dữ liệu thống kê
      // Ví dụ tạm thời sử dụng endpoint ứng dụng với các tham số phù hợp
      const response = await fetch('/api/applications', {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (response.ok) {
        const data = await response.json();
        const applications = data.applications || [];
        
        // Tạo thống kê theo kỹ năng - cải thiện logic để chính xác hơn
        const skillStats = [
          { 
            label: "Java", 
            value: applications.filter((app: Application) => 
              app.job.title?.toLowerCase().includes('java') && 
              !app.job.title?.toLowerCase().includes('javascript')
            ).length, 
            color: "#3b82f6" 
          },
          { 
            label: "Python", 
            value: applications.filter((app: Application) => 
              app.job.title?.toLowerCase().includes('python')
            ).length, 
            color: "#10b981" 
          },
          { 
            label: "JavaScript", 
            value: applications.filter((app: Application) => 
              (app.job.title?.toLowerCase().includes('javascript') || 
              app.job.title?.toLowerCase().includes('js')) &&
              !app.job.title?.toLowerCase().includes('java')
            ).length, 
            color: "#f59e0b" 
          },
          { 
            label: "C#", 
            value: applications.filter((app: Application) => 
              (app.job.title?.toLowerCase().includes('c#') || 
              app.job.title?.toLowerCase().includes('csharp')) &&
              !app.job.title?.toLowerCase().includes('css')
            ).length, 
            color: "#8b5cf6" 
          },
          { 
            label: "Other", 
            value: applications.filter((app: Application) => 
              !app.job.title?.toLowerCase().includes('java') && 
              !app.job.title?.toLowerCase().includes('python') && 
              !app.job.title?.toLowerCase().includes('javascript') && 
              !app.job.title?.toLowerCase().includes('js') && 
              !app.job.title?.toLowerCase().includes('c#') && 
              !app.job.title?.toLowerCase().includes('csharp')
            ).length, 
            color: "#ef4444" 
          },
        ];
        
        // Tạo thống kê theo loại công việc - cải thiện logic
        const jobTypeStats = [
          { 
            name: "Full-time", 
            value: applications.filter((app: Application) => 
              app.job.title?.toLowerCase().includes('full') || 
              app.job.title?.toLowerCase().includes('toàn thời gian')
            ).length, 
            color: "#3b82f6" 
          },
          { 
            name: "Part-time", 
            value: applications.filter((app: Application) => 
              app.job.title?.toLowerCase().includes('part') || 
              app.job.title?.toLowerCase().includes('bán thời gian')
            ).length, 
            color: "#10b981" 
          },
          { 
            name: "Remote", 
            value: applications.filter((app: Application) => 
              app.job.title?.toLowerCase().includes('remote') || 
              app.job.title?.toLowerCase().includes('từ xa')
            ).length, 
            color: "#f59e0b" 
          },
          { 
            name: "Contract", 
            value: applications.filter((app: Application) => 
              app.job.title?.toLowerCase().includes('contract') || 
              app.job.title?.toLowerCase().includes('hợp đồng')
            ).length, 
            color: "#8b5cf6" 
          },
        ];
        
        // Kiểm tra nếu tất cả các giá trị đều bằng 0, sử dụng dữ liệu mặc định
        const hasSkillData = skillStats.some(stat => stat.value > 0);
        const hasJobTypeData = jobTypeStats.some(stat => stat.value > 0);
        
        // Log for debugging
        console.log('Applications data:', applications);
        console.log('Skill stats:', skillStats);
        console.log('Job type stats:', jobTypeStats);
        
        setAnalyticsData({
          applicationStats: hasSkillData ? skillStats : [
            { label: "Java", value: 24, color: "#3b82f6" },
            { label: "Python", value: 18, color: "#10b981" },
            { label: "JavaScript", value: 32, color: "#f59e0b" },
            { label: "C#", value: 15, color: "#8b5cf6" },
            { label: "Other", value: 11, color: "#ef4444" },
          ],
          jobTypeStats: hasJobTypeData ? jobTypeStats : [
            { name: "Full-time", value: 45, color: "#3b82f6" },
            { name: "Part-time", value: 15, color: "#10b981" },
            { name: "Remote", value: 25, color: "#f59e0b" },
            { name: "Contract", value: 15, color: "#8b5cf6" },
          ]
        });
      } else {
        // Nếu không thể fetch dữ liệu, sử dụng dữ liệu mặc định
        console.warn('Failed to fetch analytics data, using default values');
        setAnalyticsData({
          applicationStats: [
            { label: "Java", value: 24, color: "#3b82f6" },
            { label: "Python", value: 18, color: "#10b981" },
            { label: "JavaScript", value: 32, color: "#f59e0b" },
            { label: "C#", value: 15, color: "#8b5cf6" },
            { label: "Other", value: 11, color: "#ef4444" },
          ],
          jobTypeStats: [
            { name: "Full-time", value: 45, color: "#3b82f6" },
            { name: "Part-time", value: 15, color: "#10b981" },
            { name: "Remote", value: 25, color: "#f59e0b" },
            { name: "Contract", value: 15, color: "#8b5cf6" },
          ]
        });
      }
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      // Giữ nguyên dữ liệu mặc định nếu có lỗi
      setAnalyticsData({
        applicationStats: [
          { label: "Java", value: 24, color: "#3b82f6" },
          { label: "Python", value: 18, color: "#10b981" },
          { label: "JavaScript", value: 32, color: "#f59e0b" },
          { label: "C#", value: 15, color: "#8b5cf6" },
          { label: "Other", value: 11, color: "#ef4444" },
        ],
        jobTypeStats: [
          { name: "Full-time", value: 45, color: "#3b82f6" },
          { name: "Part-time", value: 15, color: "#10b981" },
          { name: "Remote", value: 25, color: "#f59e0b" },
          { name: "Contract", value: 15, color: "#8b5cf6" },
        ]
      });
    }
  };

  useEffect(() => {
    // Clear any cached data before fetching
    localStorage.removeItem('cached_jobs');
    localStorage.removeItem('cached_applications');
    fetchEmployerData();
    fetchAnalyticsData();
  }, [user?.id]); // Refetch when user changes

  // Fetch analytics data when analytics tab is selected
  useEffect(() => {
    if (activeTab === "analytics") {
      fetchAnalyticsData();
    }
  }, [activeTab]);

  const statCards = [
    {
      title: "Tổng tin tuyển dụng",
      value: stats.totalJobs,
      icon: Briefcase,
      description: `${stats.activeJobs} tin đang hoạt động`,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      iconBg: "bg-blue-200",
      trend: "+12%",
      trendColor: "text-green-600"
    },
    {
      title: "Ứng viên ứng tuyển",
      value: stats.totalApplications,
      icon: Users,
      description: `${stats.pendingApplications} hồ sơ chờ xét duyệt`,
      color: "text-green-600",
      bgColor: "bg-green-100",
      iconBg: "bg-green-200",
      trend: "+8%",
      trendColor: "text-green-600"
    },
    {
      title: "Lượt xem công ty",
      value: "1,234",
      icon: Eye,
      description: "+15% so với tháng trước",
      color: "text-purple-600",
      bgColor: "bg-purple-100",
      iconBg: "bg-purple-200",
      trend: "+15%",
      trendColor: "text-green-600"
    },
    {
      title: "Tỷ lệ phản hồi",
      value: "87%",
      icon: TrendingUp,
      description: "Thời gian phản hồi: 2.3 ngày",
      color: "text-amber-600",
      bgColor: "bg-amber-100",
      iconBg: "bg-amber-200",
      trend: "+5%",
      trendColor: "text-green-600"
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
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center"
        >
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <span className="ml-2 mt-2 text-muted-foreground">Đang tải...</span>
        </motion.div>
      </div>
    );
  }

  // Thêm hàm để xử lý phản hồi ứng viên
  const handleSendResponse = async () => {
    if (!selectedApplication) return;
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/applications/${selectedApplication.id}/response`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ 
          message: responseMessage,
          status: responseStatus,
          interviewDate: interviewDate || null
        }),
      });
      
      if (response.ok) {
        toast.success('Đã cập nhật trạng thái hồ sơ ứng tuyển. Thông báo đã được gửi đến ứng viên!');
        console.log('[EMPLOYER DASHBOARD] Application updated successfully, refreshing data...');
        setIsResponseDialogOpen(false);
        setResponseMessage("");
        setResponseStatus('REVIEWING');
        setInterviewDate('');
        // Refresh applications list và stats
        await fetchEmployerData();
        console.log('[EMPLOYER DASHBOARD] Data refreshed. New stats:', {
          totalApplications: stats.totalApplications,
          pendingApplications: stats.pendingApplications
        });
      } else {
        toast.error('Có lỗi xảy ra khi gửi phản hồi');
      }
    } catch (error) {
      toast.error('Có lỗi xảy ra khi gửi phản hồi');
      console.error(error);
    }
  };

  // Function to handle job deletion
  const deleteJob = async () => {
    if (!selectedJobId) return;
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/jobs/${selectedJobId}`, {
        method: 'DELETE',
       headers: { 
          Authorization: `Bearer ${token}`
        },
      });
      
      if (response.ok) {
        toast.success('Tin tuyển dụng đã được xóa thành công!');
        // Remove the job from the list
        setJobs(jobs.filter(job => job.id !== selectedJobId));
        setIsDeleteDialogOpen(false);
        setSelectedJobId(null);
        // Update stats
        setStats(prev => ({
          ...prev,
          totalJobs: prev.totalJobs - 1,
          activeJobs: jobs.find(j => j.id === selectedJobId)?.isActive ? prev.activeJobs - 1 : prev.activeJobs,
        }));
      } else {
        toast.error('Có lỗi xảy ra khi xóa tin tuyển dụng');
      }
    } catch (error) {
      toast.error('Có lỗi xảy ra khi xóa tin tuyển dụng');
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
          name: user?.name || '',
          email: user?.email || '',
          subject: '',
          message: ''
        });
        
        // Refresh contact messages
        fetchEmployerData();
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

  // Stats for charts (in a real implementation, this would come from API)
  const applicationStats = [
    { label: "Java", value: 24, color: "#3b82f6" },
    { label: "Python", value: 18, color: "#10b981" },
    { label: "JavaScript", value: 32, color: "#f59e0b" },
    { label: "C#", value: 15, color: "#8b5cf6" },
    { label: "Other", value: 11, color: "#ef4444" },
  ];

  const jobTypeStats = [
    { name: "Full-time", value: 45, color: "#3b82f6" },
    { name: "Part-time", value: 15, color: "#10b981" },
    { name: "Remote", value: 25, color: "#f59e0b" },
    { name: "Contract", value: 15, color: "#8b5cf6" },
  ];

  return (
    <div className="container px-4 sm:px-6 lg:px-8 py-4">
      {/* Thêm Dialog cho chức năng phản hồi */}
      <Dialog open={isResponseDialogOpen} onOpenChange={setIsResponseDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Phản hồi ứng viên</DialogTitle>
            <DialogDescription>
              Gửi phản hồi về đơn ứng tuyển của {selectedApplication?.user.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-muted/50 p-3 rounded-lg">
              <p className="text-sm font-medium">Vị trí ứng tuyển:</p>
              <p className="text-sm">{selectedApplication?.job.title}</p>
            </div>
            
            <div>
              <label htmlFor="status" className="block text-sm font-medium mb-2">
                Trạng thái hồ sơ
              </label>
              <select
                id="status"
                value={responseStatus}
                onChange={(e) => setResponseStatus(e.target.value)}
                className="w-full px-3 py-2 border rounded-md bg-background"
              >
                <option value="PENDING">Chờ xét duyệt</option>
                <option value="REVIEWING">Đang xem xét</option>
                <option value="INTERVIEW">Mời phỏng vấn</option>
                <option value="OFFER">Nhận lời mời</option>
                <option value="REJECTED">Từ chối</option>
              </select>
            </div>

            {(responseStatus === 'INTERVIEW' || responseStatus === 'OFFER') && (
              <div>
                <label htmlFor="interviewDate" className="block text-sm font-medium mb-2">
                  📅 Ngày hẹn phỏng vấn
                </label>
                <Input
                  id="interviewDate"
                  type="datetime-local"
                  value={interviewDate}
                  onChange={(e) => setInterviewDate(e.target.value)}
                  placeholder="Chọn ngày giờ phỏng vấn"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Ứng viên sẽ nhận được thông báo về lịch hẹn
                </p>
              </div>
            )}

            <div>
              <label htmlFor="response-message" className="block text-sm font-medium mb-2">
                Nội dung phản hồi
              </label>
              <Textarea
                id="response-message"
                value={responseMessage}
                onChange={(e) => setResponseMessage(e.target.value)}
                placeholder="Nhập nội dung phản hồi..."
                rows={4}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsResponseDialogOpen(false)}>
                Hủy
              </Button>
              <Button onClick={handleSendResponse} disabled={!responseMessage.trim()}>
                Gửi phản hồi
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog for job deletion confirmation */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Xác nhận xóa tin tuyển dụng</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa tin tuyển dụng này không? Hành động này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Hủy
            </Button>
            <Button 
              variant="destructive" 
              onClick={deleteJob}
              className="bg-red-600 hover:bg-red-700"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Xóa
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="text-2xl sm:text-3xl font-bold leading-tight"
            >
              <span className="inline-block px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl">
                Chào mừng trở lại, {user?.name}! <span className="animate-pulse">👋</span>
              </span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="text-sm text-muted-foreground mt-3 font-medium"
            >
              Quản lý tuyển dụng và kết nối với ứng viên tài năng
            </motion.p>
          </div>
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto"
          >
            <Button asChild className="w-full sm:w-auto min-h-[44px] bg-blue-600 hover:bg-blue-700 text-white transition-colors duration-200">
              <Link to="/post-job">
                <Plus className="h-4 w-4 mr-2 flex-shrink-0" />
                <span className="truncate">Đăng tin tuyển dụng</span>
              </Link>
            </Button>
          </motion.div>
        </div>
      </motion.div>

      {/* Stats Grid - Mobile Optimized */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            whileHover={{ y: -2 }}
            className="cursor-pointer"
            onClick={() => {
             
              if (stat.title === "Tổng tin tuyển dụng") {
                setActiveTab("jobs");
              } else if (stat.title === "Ứng viên ứng tuyển") {
                setActiveTab("applications");
              }
            }}
          >
            <Card className={`border ${stat.bgColor} rounded-xl transition-all duration-200`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4">
                <CardTitle className="text-sm font-medium text-gray-700">
                  {stat.title}
                </CardTitle>
                <div className={`h-10 w-10 rounded-lg ${stat.iconBg} flex items-center justify-center flex-shrink-0`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="flex items-baseline justify-between">
                  <div className="text-2xl font-bold text-gray-800">{stat.value}</div>
                  <div className={`text-xs font-medium ${stat.trendColor} bg-white px-2 py-1 rounded-full border`}>
                    {stat.trend}
                  </div>
                </div>
                <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Enhanced Overview Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mb-6"
      >
        <Card className="transition-all duration-200 rounded-xl border bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30">
          <CardHeader className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="text-lg text-gray-900 dark:text-white">Tổng quan hoạt động</CardTitle>
                <CardDescription className="text-sm text-gray-600 dark:text-gray-300">
                  Thống kê nhanh về hoạt động tuyển dụng của bạn
                </CardDescription>
              </div>
              <Button 
                variant="outline" 
                className="w-full sm:w-auto bg-white hover:bg-blue-50 dark:bg-gray-800 dark:hover:bg-gray-700 dark:border-gray-600 transition-colors duration-200"
                onClick={() => setActiveTab("analytics")}
              >
                <BarChart3 className="h-4 w-4 mr-2 text-gray-700 dark:text-gray-300" />
                <span className="text-gray-700 dark:text-gray-300">Xem báo cáo chi tiết</span>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, type: "spring", stiffness: 300 }}
                whileHover={{ y: -5, scale: 1.03 }}
                className="bg-white/80 dark:bg-gray-800/80 p-4 rounded-lg border dark:border-gray-700"
              >
                <div className="flex items-center gap-2 mb-2">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                  >
                    <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
                  </motion.div>
                  <span className="font-medium text-sm text-gray-700 dark:text-gray-300">Tỷ lệ phản hồi</span>
                </div>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7 }}
                  className="text-2xl font-bold text-green-700 dark:text-green-400"
                >
                  {stats.responseRate}%
                </motion.div>
                <div className="text-xs text-green-600 dark:text-green-500">+5% so với tháng trước</div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6, type: "spring", stiffness: 300 }}
                whileHover={{ y: -5, scale: 1.03 }}
                className="bg-white/80 dark:bg-gray-800/80 p-4 rounded-lg border dark:border-gray-700"
              >
                <div className="flex items-center gap-2 mb-2">
                  <motion.div
                    animate={{ rotate: [0, 15, 0, -15, 0] }}
                    transition={{ duration: 4, repeat: Infinity }}
                  >
                    <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                  </motion.div>
                  <span className="font-medium text-sm text-gray-700 dark:text-gray-300">Thời gian phản hồi</span>
                </div>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8 }}
                  className="text-2xl font-bold text-amber-700 dark:text-amber-400"
                >
                  2.3 ngày
                </motion.div>
                <div className="text-xs text-amber-600 dark:text-amber-500">Trung bình</div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.7, type: "spring", stiffness: 300 }}
                whileHover={{ y: -5, scale: 1.03 }}
                className="bg-white/80 dark:bg-gray-800/80 p-4 rounded-lg border dark:border-gray-700"
              >
                <div className="flex items-center gap-2 mb-2">
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <Eye className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  </motion.div>
                  <span className="font-medium text-sm text-gray-700 dark:text-gray-300">Lượt xem công ty</span>
                </div>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.9 }}
                  className="text-2xl font-bold text-purple-700 dark:text-purple-400"
                >
                  {stats.totalViews}
                </motion.div>
                <div className="text-xs text-purple-600 dark:text-purple-500">+15% so với tháng trước</div>
              </motion.div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Main Content - Mobile Optimized Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6 w-full">
        <TabsList className="flex justify-start p-1 bg-muted/30 rounded-lg w-full overflow-x-auto scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-1">
          <TabsTrigger 
            value="overview" 
            className="flex-shrink-0 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm whitespace-nowrap transition-all duration-200 min-h-[44px]"
          >
            Tổng quan
          </TabsTrigger>
          <TabsTrigger 
            value="jobs" 
            className="flex-shrink-0 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm whitespace-nowrap transition-all duration-200 min-h-[44px]"
          >
            Tin tuyển dụng
          </TabsTrigger>
          <TabsTrigger 
            value="applications" 
            className="flex-shrink-0 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm whitespace-nowrap transition-all duration-200 min-h-[44px]"
          >
            Hồ sơ ứng viên
          </TabsTrigger>
          <TabsTrigger 
            value="analytics" 
            className="flex-shrink-0 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm whitespace-nowrap transition-all duration-200 min-h-[44px]"
          >
            Thống kê
          </TabsTrigger>
          <TabsTrigger 
            value="candidates" 
            className="flex-shrink-0 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm whitespace-nowrap transition-all duration-200 min-h-[44px]"
          >
            Ứng viên phù hợp
          </TabsTrigger>
          <TabsTrigger 
            value="messages" 
            className="flex-shrink-0 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm whitespace-nowrap transition-all duration-200 min-h-[44px]"
          >
            Tin nhắn
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="mt-0 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Jobs */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card className="transition-all duration-200 rounded-xl border">
                  <CardHeader className="p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base sm:text-lg">Tin tuyển dụng gần đây</CardTitle>
                      <Button variant="ghost" size="sm" asChild>
                        <Link to="/jobs">Xem tất cả</Link>
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 sm:p-6">
                    <div className="space-y-4">
                      {jobs.slice(0, 3).map((job, index) => (
                        <motion.div
                          key={job.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          whileHover={{ x: 3 }}
                          className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 border rounded-lg transition-all duration-200"
                        >
                          <div className="flex-1">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                              <h3 className="font-semibold text-base truncate">{job.title}</h3>
                              <Badge 
                                variant={job.isActive ? 'default' : 'secondary'} 
                                className={`w-fit text-xs ${job.isActive ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} text-white`}
                              >
                                {job.isActive ? 'Đang hoạt động' : 'Tạm dừng'}
                              </Badge>
                            </div>
                            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <MapPin className="h-4 w-4" />
                                {job.location}
                              </span>
                              <span className="flex items-center gap-1">
                                <Users className="h-4 w-4" />
                                {job._count?.applications || 0} ứng viên
                              </span>
                            </div>
                          </div>
                          <Button variant="outline" size="sm" asChild className="w-full sm:w-auto whitespace-nowrap hover:bg-blue-50 transition-colors duration-200">
                            <Link to={`/jobs/${job.id}`} className="py-1">
                              <Eye className="h-4 w-4 mr-1 sm:mr-2" />
                              <span className="text-xs sm:text-sm">Xem chi tiết</span>
                            </Link>
                          </Button>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Recent Applications */}
            <div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="transition-all duration-200 rounded-xl border">
                  <CardHeader className="p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base sm:text-lg">Hồ sơ mới</CardTitle>
                      <Button variant="ghost" size="sm" asChild>
                        <Link to="/applications">Xem tất cả</Link>
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 sm:p-6">
                    <div className="space-y-4">
                      {applications.slice(0, 3).map((app, index) => (
                        <motion.div
                          key={app.id}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          whileHover={{ x: -3 }}
                          className="flex items-start gap-3 p-3 border rounded-lg transition-all duration-200"
                        >
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={app.user.avatarUrl} alt={app.user.name} />
                            <AvatarFallback className="bg-primary/10 text-primary">
                              {app.user.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-sm truncate">{app.user.name}</h3>
                            <p className="text-xs text-muted-foreground truncate">{app.job.title}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className={`text-xs py-0 px-1.5 ${app.status === 'PENDING' ? 'bg-amber-100 text-amber-800 hover:bg-amber-200' : app.status === 'ACCEPTED' ? 'bg-green-100 text-green-800 hover:bg-green-200' : 'bg-red-100 text-red-800 hover:bg-red-200'}`}>
                                {app.status}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {formatDate(app.createdAt)}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>

          {/* Candidate Suggestions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <EmployerCandidateSuggestions />
          </motion.div>
        </TabsContent>

        {/* Jobs Tab */}
        <TabsContent value="jobs" className="mt-0">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="transition-all duration-200 rounded-xl border">
              <CardHeader className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-lg">Tin tuyển dụng của bạn</CardTitle>
                    <CardDescription className="text-sm">
                      Quản lý và theo dõi các tin tuyển dụng
                    </CardDescription>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                    <div className="relative w-full sm:w-64">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Tìm kiếm tin tuyển dụng..."
                        className="pl-8 w-full"
                      />
                    </div>
                    <Button asChild className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white transition-colors duration-200">
                      <Link to="/post-job" className="py-2">
                        <Plus className="h-4 w-4 mr-2" />
                        Đăng tin mới
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <div className="space-y-3">
                  {jobs.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Briefcase className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p className="text-base">Bạn chưa đăng tin tuyển dụng nào</p>
                      <Button asChild className="mt-4 bg-blue-600 hover:bg-blue-700 text-white transition-colors duration-200">
                        <Link to="/post-job">Đăng tin tuyển dụng ngay</Link>
                      </Button>
                    </div>
                  ) : (
                    jobs.map((job, index) => (
                      <motion.div
                        key={job.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ y: -1 }}
                        className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 border rounded-lg transition-all duration-200"
                      >
                        <div className="flex-1">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                            <h3 className="font-semibold text-base truncate">{job.title}</h3>
                            <Badge 
                              variant={job.isActive ? 'default' : 'secondary'} 
                              className={`w-fit text-xs ${job.isActive ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} text-white`}
                            >
                              {job.isActive ? 'Đang hoạt động' : 'Tạm dừng'}
                            </Badge>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {job.location}
                            </span>
                            <span className="flex items-center gap-1">
                              <Users className="h-4 w-4" />
                              {job._count?.applications || 0} ứng viên
                            </span>
                            {job.salaryMin && (
                              <span className="flex items-center gap-1">
                                <DollarSign className="h-4 w-4" />
                                {job.salaryMin.toLocaleString()} - {job.salaryMax?.toLocaleString()} VNĐ
                              </span>
                            )}
                            <span className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              Đăng {formatDate(job.createdAt)}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 sm:items-center mt-2 sm:mt-0">
                          <Button variant="outline" size="sm" asChild className="w-full sm:w-auto hover:bg-blue-50 transition-colors duration-200">
                            <Link to={`/jobs/${job.id}`} className="py-1">
                              <Eye className="h-4 w-4 mr-1 sm:mr-2" />
                              <span className="text-xs sm:text-sm">Xem chi tiết</span>
                            </Link>
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full sm:w-auto py-1 hover:bg-blue-50 transition-colors duration-200"
                            onClick={() => {
                              // Store job data in localStorage for editing
                              localStorage.setItem(`editJob_${job.id}`, JSON.stringify(job));
                              // Navigate to PostJob page with edit mode
                              window.location.href = `/post-job?edit=${job.id}`;
                            }}
                          >
                            <Settings className="h-4 w-4 mr-1 sm:mr-2" />
                            <span className="text-xs sm:text-sm">Chỉnh sửa</span>
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full sm:w-auto py-1 hover:bg-red-50 text-red-600 transition-colors duration-200"
                            onClick={() => {
                              setSelectedJobId(job.id);
                              setIsDeleteDialogOpen(true);
                            }}
                          >
                            <Trash2 className="h-4 w-4 mr-1 sm:mr-2" />
                            <span className="text-xs sm:text-sm">Xóa</span>
                          </Button>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Applications Tab */}
        <TabsContent value="applications" className="mt-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="transition-all duration-200 rounded-xl border">
              <CardHeader className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-base sm:text-lg">Hồ sơ ứng viên mới</CardTitle>
                    <CardDescription className="text-sm">
                      {stats.pendingApplications} hồ sơ đang chờ xét duyệt
                    </CardDescription>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                    <div className="relative w-full sm:w-64">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Tìm kiếm ứng viên..."
                        className="pl-8 w-full"
                      />
                    </div>
                    <Button variant="outline" className="w-full sm:w-auto hover:bg-gray-100 transition-colors duration-200">
                      <Filter className="h-4 w-4 mr-2" />
                      Bộ lọc
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <div className="space-y-4">
                  {applications.length === 0 ? (
                    <div className="text-center py-8 sm:py-12 text-muted-foreground">
                      <Users className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 opacity-50" />
                      <p className="text-sm sm:text-base">Chưa có ứng viên nào ứng tuyển</p>
                      <Button asChild className="mt-4 bg-blue-600 hover:bg-blue-700 text-white transition-colors duration-200">
                        <Link to="/jobs">Xem tin tuyển dụng</Link>
                      </Button>
                    </div>
                  ) : (
                    applications.map((app, index) => (
                      <motion.div
                        key={app.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ y: -1 }}
                        className="flex flex-col sm:flex-row gap-4 p-4 border rounded-lg transition-all duration-200"
                      >
                        <div className="flex items-start gap-4 flex-1 min-w-0">
                          <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            {app.user.avatarUrl ? (
                              <img src={app.user.avatarUrl} alt={app.user.name} className="h-12 w-12 sm:h-14 sm:w-14 rounded-full object-cover" />
                            ) : (
                              <Users className="h-6 w-6 sm:h-7 sm:w-7 text-primary" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                              <h3 className="font-semibold text-base sm:text-lg truncate">{app.user.name}</h3>
                              <Badge 
                                variant="outline" 
                                className={`w-fit text-xs ${
                                  app.status === 'PENDING' ? 'bg-amber-100 text-amber-800 hover:bg-amber-200' : 
                                  app.status === 'REVIEWING' ? 'bg-blue-100 text-blue-800 hover:bg-blue-200' :
                                  app.status === 'INTERVIEW' ? 'bg-purple-100 text-purple-800 hover:bg-purple-200' :
                                  app.status === 'OFFER' ? 'bg-green-100 text-green-800 hover:bg-green-200' : 
                                  'bg-red-100 text-red-800 hover:bg-red-200'
                                }`}
                              >
                                {app.status === 'PENDING' ? 'Chờ xét duyệt' : 
                                 app.status === 'REVIEWING' ? 'Đang xem xét' :
                                 app.status === 'INTERVIEW' ? 'Phỏng vấn' :
                                 app.status === 'OFFER' ? 'Đã chấp nhận' : 
                                 'Từ chối'}
                              </Badge>
                            </div>
                            <div className="flex flex-col gap-1 text-xs sm:text-sm text-muted-foreground">
                              <span className="truncate">Ứng tuyển: {app.job.title}</span>
                              {app.job.company && (
                                <span className="truncate">Công ty: {app.job.company.name}</span>
                              )}
                              <span>Ứng tuyển {formatDate(app.createdAt)}</span>
                              {app.interviewDate && (
                                <div className="flex items-center gap-1 mt-1 text-purple-600">
                                  <Calendar className="h-3 w-3" />
                                  <span>Phỏng vấn: {new Date(app.interviewDate).toLocaleString('vi-VN')}</span>
                                </div>
                              )}
                              {app.feedback && (
                                <div className="mt-1 p-2 bg-blue-50 rounded border border-blue-200">
                                  <p className="text-xs text-blue-800 line-clamp-2">💬 {app.feedback}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-wrap sm:flex-nowrap gap-2 sm:items-start">
                          <Button variant="outline" size="sm" asChild className="flex flex-col items-center justify-center h-16 min-h-[40px] sm:min-h-[36px] px-2 hover:bg-blue-50 transition-colors duration-200">
                            <Link to={`/candidates/${app.user.id}`}>
                              <Eye className="h-4 w-4 sm:mr-2" />
                              <span className="text-xs sm:text-sm mt-1">Hồ sơ</span>
                            </Link>
                          </Button>
                          {app.cv && (
                            <Button variant="outline" size="sm" asChild className="flex flex-col items-center justify-center h-16 min-h-[40px] sm:min-h-[36px] px-2 hover:bg-blue-50 transition-colors duration-200">
                              <a href={app.cv.filePath} target="_blank" rel="noopener noreferrer">
                                <FileText className="h-4 w-4 sm:mr-2" />
                                <span className="text-xs sm:text-sm mt-1">Xem CV</span>
                              </a>
                            </Button>
                          )}
                          <Button 
                            size="sm" 
                            className="flex flex-col items-center justify-center h-16 min-h-[40px] sm:min-h-[36px] px-2 bg-blue-600 hover:bg-blue-700 text-white transition-colors duration-200"
                            onClick={() => {
                              // Mở form phản hồi thay vì gửi email trực tiếp
                              setSelectedApplication(app);
                              setIsResponseDialogOpen(true);
                            }}
                          >
                            <MessageSquare className="h-4 w-4 sm:mr-2" />
                            <span className="text-xs sm:text-sm mt-1">Phản hồi</span>
                          </Button>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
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
                title="Thống kê ứng viên"
                description="Phân bố ứng viên theo các kỹ năng"
              />
              <CustomPieChart 
                data={analyticsData.jobTypeStats}
                title="Phân bố loại công việc"
                description="Tỷ lệ các loại hình công việc đang tuyển dụng"
              />
            </div>
            
            {/* Additional Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                whileHover={{ y: -2 }}
              >
                <Card className="transition-all duration-200 border bg-blue-50 rounded-xl dark:bg-blue-900/30">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Ứng viên mới</CardTitle>
                    <Users className="h-4 w-4 text-blue-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-foreground">{stats.totalApplications}</div>
                    <p className="text-xs text-muted-foreground">Tổng số ứng viên</p>
                  </CardContent>
                </Card>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                whileHover={{ y: -2 }}
              >
                <Card className="transition-all duration-200 border bg-green-50 rounded-xl dark:bg-green-900/30">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Tin đang tuyển</CardTitle>
                    <Briefcase className="h-4 w-4 text-green-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-foreground">{stats.activeJobs}</div>
                    <p className="text-xs text-muted-foreground">Tin đang hoạt động</p>
                  </CardContent>
                </Card>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                whileHover={{ y: -2 }}
              >
                <Card className="transition-all duration-200 border bg-amber-50 rounded-xl dark:bg-amber-900/30">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Tỷ lệ chấp nhận</CardTitle>
                    <TrendingUp className="h-4 w-4 text-amber-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-foreground">
                      {stats.totalApplications > 0 ? Math.round((stats.totalApplications - stats.pendingApplications) / stats.totalApplications * 100) : 0}%
                    </div>
                    <p className="text-xs text-muted-foreground">Ứng viên được chấp nhận</p>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </motion.div>
        </TabsContent>

        {/* Candidates Tab */}
        <TabsContent value="candidates" className="mt-0">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <EmployerCandidateSuggestions />
          </motion.div>
        </TabsContent>

        {/* Messages Tab */}
        <TabsContent value="messages" className="mt-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="space-y-4"
          >
            {contactMessages.length === 0 ? (
              <Card className="border-2 border-dashed border-muted-foreground/20 rounded-xl">
                <CardContent className="pt-12 text-center pb-12">
                  <div className="mx-auto bg-muted rounded-full p-4 w-16 h-16 flex items-center justify-center mb-4">
                    <MessageSquare className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Chưa có tin nhắn nào</h3>
                  <p className="text-muted-foreground mb-4">
                    Bạn chưa nhận tin nhắn nào từ admin hoặc ứng viên
                  </p>
                  <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white transition-colors duration-200">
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
                  whileHover={{ y: -1 }}
                >
                  <Card className={`border-l-4 ${message.status === 'replied' ? 'border-l-green-600' : message.status === 'read' ? 'border-l-blue-600' : 'border-l-red-600'} transition-all duration-200 rounded-r-xl`}>
                    <CardContent className="p-5">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-3">
                            <h3 className="font-bold text-lg text-primary">
                              {message.subject}
                            </h3>
                            <Badge 
                              variant={message.status === 'replied' ? 'default' : message.status === 'read' ? 'secondary' : 'outline'}
                              className={message.status === 'replied' ? 'bg-green-600 hover:bg-green-700 text-white' : message.status === 'read' ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-red-600 hover:bg-red-700 text-white'}
                            >
                              {message.status === 'replied' ? 'Đã phản hồi' : message.status === 'read' ? 'Đã đọc' : 'Chưa đọc'}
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
                              <Badge variant="outline" className="bg-amber-100 text-amber-800 hover:bg-amber-200">
                                <Clock className="h-3 w-3 mr-1" />
                                Chờ phản hồi
                              </Badge>
                            )}
                          </div>
                          
                          {message.response && (
                            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 mt-4">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant="outline" className="bg-blue-600 text-white font-semibold hover:bg-blue-700">Phản hồi từ admin</Badge>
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
      </Tabs>
    </div>
  );
}