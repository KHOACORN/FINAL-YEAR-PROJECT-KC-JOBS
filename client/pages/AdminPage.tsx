import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, X, LogOut, Lock, Users, Briefcase, Building2, FileText, Settings, BarChart3, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { adminAuthApi } from "@/lib/adminApi";
import AdminDashboard from "@/components/admin/AdminDashboard";
import AdminUsers from "@/components/admin/AdminUsers";
import AdminJobs from "@/components/admin/AdminJobs";
import AdminCompanies from "@/components/admin/AdminCompanies";
import AdminApplications from "@/components/admin/AdminApplications";
import AdminMedia from "@/components/admin/AdminMedia";
import AdminChat from "@/components/admin/AdminChat";

// Define type locally (không export để tránh Fast Refresh issue)
type AdminTab = 'dashboard' | 'users' | 'jobs' | 'companies' | 'applications' | 'media' | 'chat' | 'settings';

export default function AdminPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [currentTab, setCurrentTab] = useState<AdminTab>('dashboard');
  const [loading, setLoading] = useState(false);
  
  // State for job images (using in-memory state instead of localStorage)
  const [jobImages, setJobImages] = useState<Record<number, string | null>>({
    1: null,
    2: null,
    3: null,
  });

  const fileInputRefs = useRef<Record<number, HTMLInputElement | null>>({});

  // Jobs data
  const jobs = [
    {
      id: 1,
      title: "Senior UI/UX Designer",
      company: "Lux Studio",
      location: "HCMC",
      tags: ["Figma", "Motion"],
    },
    {
      id: 2,
      title: "Senior Backend Engineer",
      company: "FinTech",
      location: "Ha Noi",
      tags: ["Node.js", "PostgreSQL"],
    },
    {
      id: 3,
      title: "Head of Marketing",
      company: "Luxury Brand",
      location: "Da Nang",
      tags: [],
    },
  ];

  // Check if admin is already authenticated
  useEffect(() => {
    if (adminAuthApi.isAuthenticated()) {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Vui lòng nhập email và mật khẩu!");
      return;
    }

    try {
      setLoading(true);
      const response = await adminAuthApi.login({ email, password });
      
      if (response.success) {
        adminAuthApi.setToken(response.token);
        setIsAuthenticated(true);
        toast.success("Đăng nhập admin thành công!");
        setPassword("");
        setEmail("");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Đăng nhập thất bại!");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await adminAuthApi.logout();
      adminAuthApi.removeToken();
      setIsAuthenticated(false);
      setCurrentTab('dashboard');
      toast.success("Đã đăng xuất!");
    } catch (error) {
      // Even if logout fails, clear local state
      adminAuthApi.removeToken();
      setIsAuthenticated(false);
      setCurrentTab('dashboard');
      toast.success("Đã đăng xuất!");
    }
  };

  const handleImageUpload = (jobId: number, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Kích thước file không được vượt quá 5MB!");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setJobImages(prev => ({
          ...prev,
          [jobId]: result
        }));
        // Note: Images stored in memory, will be lost on page refresh
        toast.success(`Ảnh cho ${jobs.find(j => j.id === jobId)?.company} đã được cập nhật!`);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (jobId: number) => {
    setJobImages(prev => ({
      ...prev,
      [jobId]: null
    }));
    toast.success(`Ảnh cho ${jobs.find(j => j.id === jobId)?.company} đã được xóa!`);
  };

  const JobImageUploader = ({ job }: { job: typeof jobs[0] }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-slate-200/50 bg-white/80 p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800/50"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-lg text-foreground dark:text-white">{job.title}</h3>
          <p className="text-sm text-muted-foreground dark:text-slate-400">{job.company} • {job.location}</p>
        </div>
      </div>

      <div className="relative group mb-4">
        {jobImages[job.id] ? (
          <div className="relative inline-block">
            <img
              src={jobImages[job.id] || undefined}
              alt={`${job.company} logo`}
              className="h-32 w-32 rounded-lg object-cover border border-slate-200/50 dark:border-slate-700"
            />
            <button
              onClick={() => removeImage(job.id)}
              className="absolute -top-3 -right-3 bg-red-500 rounded-full p-2 shadow-lg hover:bg-red-600 transition-colors"
              title={`Remove ${job.company} logo`}
              aria-label={`Remove ${job.company} logo`}
            >
              <X size={18} className="text-white" />
            </button>
          </div>
        ) : (
          <div className="h-32 w-32 bg-gradient-to-br from-primary/20 to-accent/20 rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center dark:border-slate-600">
            <div className="text-center">
              <Upload size={24} className="text-slate-500 mx-auto mb-2 dark:text-slate-400" />
              <p className="text-xs text-slate-400 dark:text-slate-500">Chưa có ảnh</p>
            </div>
          </div>
        )}
      </div>

      <Button
        onClick={() => fileInputRefs.current[job.id]?.click()}
        variant="outline"
        className="w-full gap-2 border-slate-200/50 text-foreground hover:bg-accent dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700"
        title={`Upload ${job.company} logo`}
        aria-label={`Upload ${job.company} logo`}
      >
        <Upload size={16} /> Upload ảnh
      </Button>

      <input
        ref={(el) => {
          if (el) fileInputRefs.current[job.id] = el;
        }}
        type="file"
        accept="image/*"
        onChange={(e) => handleImageUpload(job.id, e)}
        className="hidden"
        aria-label={`File input for ${job.company} logo`}
      />
    </motion.div>
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          <div className="rounded-xl border border-slate-200/50 bg-white/80 p-8 shadow-xl dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center justify-center mb-6">
              <div className="rounded-lg bg-gradient-to-br from-primary to-accent p-3">
                <Lock size={24} className="text-background" />
              </div>
            </div>

            <h1 className="text-2xl font-bold text-center text-white mb-2">
              Admin Panel
            </h1>
            <p className="text-center text-slate-400 mb-6">
              Chỉ chủ sở hữu trang web mới có thể truy cập
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">
                  Email Admin
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="bg-background border border-slate-200/50 text-foreground placeholder:text-muted-foreground dark:border-slate-700"
                  required
                  title="Admin email"
                  aria-label="Admin email"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">
                  Mật khẩu Admin
                </label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  className="bg-background border border-slate-200/50 text-foreground placeholder:text-muted-foreground dark:border-slate-700"
                  required
                  title="Admin password"
                  aria-label="Admin password"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90"
              >
                {loading ? "Đang đăng nhập..." : "Đăng nhập"}
              </Button>
            </form>

            <p className="text-xs text-slate-500 text-center mt-4">
              Phiên bản demo: mật khẩu là "password123"
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  const adminTabs = [
    { id: 'dashboard' as AdminTab, label: 'Dashboard', icon: BarChart3 },
    { id: 'users' as AdminTab, label: 'Users', icon: Users },
    { id: 'jobs' as AdminTab, label: 'Jobs', icon: Briefcase },
    { id: 'companies' as AdminTab, label: 'Companies', icon: Building2 },
    { id: 'applications' as AdminTab, label: 'Applications', icon: FileText },
    { id: 'media' as AdminTab, label: 'Media', icon: Upload },
    { id: 'chat' as AdminTab, label: 'Chat', icon: MessageCircle },
    { id: 'settings' as AdminTab, label: 'Settings', icon: Settings },
  ];

  const renderTabContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return <AdminDashboard />;
      case 'users':
        return <AdminUsers />;
      case 'jobs':
        return <AdminJobs />;
      case 'companies':
        return <AdminCompanies />;
      case 'applications':
        return <AdminApplications />;
      case 'media':
        return <AdminMedia />;
      case 'chat':
        return <AdminChat />;
      case 'settings':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white">Settings</h2>
            <p className="text-slate-400">Settings panel coming soon...</p>

            {/* Job Images Upload Section */}
            <div className="mt-8">
              <h3 className="text-xl font-semibold text-white mb-4">Job Images Management</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {jobs.map((job) => (
                  <JobImageUploader key={job.id} job={job} />
                ))}
              </div>
              <p className="text-xs text-yellow-500 mt-4">
                ⚠️ Lưu ý: Ảnh được lưu trong bộ nhớ tạm và sẽ mất khi refresh trang.
                Để lưu trữ lâu dài, cần tích hợp với backend API.
              </p>
            </div>
          </div>
        );
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="flex">
        {/* Sidebar */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-64 bg-slate-800 border-r border-slate-200/50 min-h-screen fixed dark:border-slate-700"
        >
          <div className="p-6">
            <div className="flex items-center gap-3 mb-8">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-lg">
                A
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">Admin Panel</h1>
                <p className="text-xs text-slate-400">KC Jobs Management</p>
              </div>
            </div>

            <nav className="space-y-2">
              {adminTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setCurrentTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all ${
                    currentTab === tab.id
                      ? 'bg-primary text-white shadow-lg'
                      : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  <tab.icon size={20} />
                  <span className="font-medium">{tab.label}</span>
                </button>
              ))}
            </nav>

            <div className="mt-8 pt-6 border-t border-slate-200/50 dark:border-slate-700">
              <Button
                onClick={handleLogout}
                variant="outline"
                className="w-full gap-2 text-slate-300 border-slate-600 hover:bg-slate-700 hover:text-white"
              >
                <LogOut size={18} />
                Đăng xuất
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="flex-1 ml-64 p-8 overflow-auto">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {renderTabContent()}
          </motion.div>
        </div>
      </div>
    </div>
  );
}