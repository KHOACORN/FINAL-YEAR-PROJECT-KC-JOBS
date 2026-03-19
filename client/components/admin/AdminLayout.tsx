import { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Users,
  Briefcase,
  Building,
  FileText,
  BookOpen,
  MessageCircle,
  Image,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Newspaper,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "@/components/ThemeProvider";
import { adminAuthApi } from "@/lib/adminApi";
import { toast } from "sonner";
import ThemeToggle from "./ThemeToggle";
import LanguageToggle from "./LanguageToggle";
import { useTranslation } from "react-i18next";
import { ChatBox } from "@/components/ChatBox";
import { useChatNotifications } from "@/hooks/useChatNotifications";
import { Badge } from "@/components/ui/badge";

interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export default function AdminLayout() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  // State for logo color scheme - now supporting multiple colors
  const [logoColorScheme, setLogoColorScheme] = useState<string>('from-amber-400 via-orange-500 to-red-500');
  
  // State for chat visibility
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  // Use chat notifications hook
  const { unreadMessages, resetUnreadCount } = useChatNotifications();

  // Function to cycle through logo color schemes
  const cycleLogoColorScheme = () => {
    // Define all available color schemes
    const colorSchemes = [
      'from-amber-400 via-orange-500 to-red-500',
      'from-blue-400 via-indigo-500 to-purple-600',
      'from-emerald-400 via-teal-500 to-cyan-600',
      'from-rose-400 via-pink-500 to-fuchsia-600',
      'from-violet-400 via-purple-500 to-indigo-600',
      'from-amber-300 via-yellow-400 to-orange-500',
      'from-sky-400 via-blue-500 to-indigo-600',
      'from-lime-400 via-green-500 to-emerald-600',
      'from-fuchsia-400 via-pink-500 to-rose-600',
      'from-cyan-400 via-teal-500 to-emerald-600',
      'from-red-400 via-orange-500 to-amber-600',
      'from-indigo-400 via-blue-500 to-cyan-600',
      'from-purple-400 via-fuchsia-500 to-pink-600',
      'from-green-400 via-emerald-500 to-teal-600',
      'from-yellow-300 via-amber-400 to-orange-500',
      'from-teal-400 via-cyan-500 to-sky-600',
      'from-pink-400 via-rose-500 to-red-600',
      'from-blue-300 via-indigo-400 to-purple-500',
      'from-orange-400 via-amber-500 to-yellow-600',
      'from-emerald-300 via-green-400 to-lime-500'
    ];
    
    // Find current index and cycle to next
    const currentIndex = colorSchemes.indexOf(logoColorScheme);
    const nextIndex = (currentIndex + 1) % colorSchemes.length;
    setLogoColorScheme(colorSchemes[nextIndex]);
  };

  // Store the current color scheme in localStorage
  useEffect(() => {
    localStorage.setItem('logoColorScheme', logoColorScheme);
  }, [logoColorScheme]);

  // Load the color scheme from localStorage on component mount
  useEffect(() => {
    const savedColorScheme = localStorage.getItem('logoColorScheme');
    if (savedColorScheme && savedColorScheme !== 'default') {
      setLogoColorScheme(savedColorScheme);
    }
  }, []);

  // Auto cycle logo color every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      cycleLogoColorScheme();
    }, 3000);
    
    return () => clearInterval(interval);
  }, []);

  const menuItems: NavItem[] = [
    {
      title: t('admin.sidebar.dashboard'),
      href: '/admin',
      icon: Home,
    },
    {
      title: t('admin.sidebar.users'),
      href: '/admin/users',
      icon: Users,
    },
    {
      title: t('admin.sidebar.jobs'),
      href: '/admin/jobs',
      icon: Briefcase,
    },
    {
      title: t('admin.sidebar.companies'),
      href: '/admin/companies',
      icon: Building,
    },
    {
      title: t('admin.sidebar.applications'),
      href: '/admin/applications',
      icon: FileText,
    },
    {
      title: t('admin.sidebar.courses'),
      href: '/admin/courses',
      icon: BookOpen,
    },
    {
      title: t('admin.sidebar.blogs'),
      href: '/admin/blogs',
      icon: Newspaper,
    },
    {
      title: t('admin.sidebar.contact'),
      href: '/admin/contact',
      icon: MessageCircle,
    },
    {
      title: t('admin.sidebar.media'),
      href: '/admin/media',
      icon: Image,
    },
    {
      title: t('admin.sidebar.settings'),
      href: '/admin/settings',
      icon: Settings,
    },
  ];

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { theme } = useTheme();

  const handleLogout = () => {
    // Clear admin session
    adminAuthApi.removeToken();
    sessionStorage.removeItem('user');
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    
    toast.success('Logged out successfully');
    navigate("/admin/login");
  };

  const isActive = (href: string) => {
    if (href === "/admin") {
      return location.pathname === "/admin";
    }
    return location.pathname.startsWith(href);
  };

  const SidebarContent = () => (
    <>
      {/* Logo/Brand */}
      <div className="px-4 py-6">
        <div className="flex items-center gap-3">
          <motion.div
            className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${logoColorScheme} shadow-lg cursor-pointer`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
            onClick={cycleLogoColorScheme}
          >
            <span className="text-xl font-black text-white">KC</span>
          </motion.div>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col"
            >
              <h1 className={`text-xl font-black tracking-tight bg-gradient-to-r ${logoColorScheme} bg-clip-text text-transparent`}>
                JOBS
              </h1>
              <p className="text-xs text-muted-foreground">Admin Panel</p>
            </motion.div>
          )}
        </div>
      </div>

      <Separator className="my-2" />

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4 touch-auto">
        <nav className="space-y-1">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <motion.div
                key={item.href}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ x: collapsed ? 0 : 4 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  variant={active ? "default" : "ghost"}
                  className={cn(
                    "w-full justify-start gap-3 transition-all duration-200",
                    collapsed ? "px-3 py-5" : "px-4 py-5",
                    active && "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md hover:shadow-lg",
                    !active && "hover:bg-accent"
                  )}
                  onClick={() => {
                    navigate(item.href);
                    setMobileOpen(false);
                  }}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  {!collapsed && (
                    <span className="flex-1 text-left truncate font-medium">{item.title}</span>
                  )}
                  {!collapsed && item.badge && (
                    <span className="ml-auto flex h-6 w-6 items-center justify-center rounded-full bg-primary/20 text-xs font-bold">
                      {item.badge}
                    </span>
                  )}
                </Button>
              </motion.div>
            );
          })}
        </nav>
      </ScrollArea>

      <Separator className="my-2" />

      {/* Footer */}
      <div className="p-3 space-y-2">
        <ThemeToggle collapsed={collapsed} />
        <LanguageToggle collapsed={collapsed} />
        
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start gap-3 text-destructive hover:bg-destructive/10 hover:text-destructive transition-colors duration-200",
            collapsed && "px-3 py-5"
          )}
          onClick={handleLogout}
        >
          <LogOut className="h-5 w-5 flex-shrink-0" />
          {!collapsed && <span className="font-medium">Logout</span>}
        </Button>
      </div>
    </>
  );

  // Reset unread count when chat is opened
  useEffect(() => {
    if (isChatOpen) {
      resetUnreadCount();
    }
  }, [isChatOpen, resetUnreadCount]);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? "5rem" : "16rem" }}
        className="hidden border-r bg-card lg:flex lg:flex-col shadow-lg"
      >
        <SidebarContent />
        
        {/* Collapse Toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute -right-3 top-20 z-10 h-8 w-8 rounded-full border bg-background shadow-md hover:shadow-lg transition-shadow"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? (
            <ChevronRight className="h-5 w-5" />
          ) : (
            <ChevronLeft className="h-5 w-5" />
          )}
        </Button>
      </motion.aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25 }}
              className="fixed inset-y-0 left-0 z-50 w-64 border-r bg-card/95 backdrop-blur-xl lg:hidden flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between px-4 py-6">
                <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Admin Panel</h1>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setMobileOpen(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <Separator />
              <div className="flex-1 overflow-y-auto">
                <SidebarContent />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile Header */}
        <header className="flex items-center gap-4 border-b bg-card/80 backdrop-blur-xl px-4 py-3 lg:hidden shadow-sm">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-semibold truncate bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Admin Panel</h1>
          <div className="ml-auto">
            <ThemeToggle collapsed={false} />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto bg-gradient-to-br from-background to-secondary/10 relative">
          <div className="container mx-auto p-4 md:p-6">
            <Outlet />
          </div>
          
          {/* Community Chat Section - Hidden by default, shown when chat is open */}
          {isChatOpen && (
            <section className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-background rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
                <div className="flex items-center justify-between p-4 border-b">
                  <h3 className="font-semibold flex items-center gap-2">
                    <MessageCircle className="w-5 h-5 text-indigo-500" />
                    Chat Cộng Đồng
                  </h3>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => setIsChatOpen(false)}
                    className="rounded-full"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex-1 overflow-hidden">
                  <ChatBox showLoginPrompt={true} />
                </div>
              </div>
            </section>
          )}
        </main>
        
        {/* Floating Chat Button with Notification Badge */}
        <Button
          className="fixed bottom-6 right-6 rounded-full p-4 shadow-lg z-40 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white"
          size="icon"
          onClick={() => setIsChatOpen(!isChatOpen)}
          aria-label="Open chat"
        >
          <MessageCircle className="h-6 w-6" />
          {unreadMessages > 0 && (
            <Badge className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full h-5 w-5 flex items-center justify-center p-0 text-xs">
              {unreadMessages > 9 ? '9+' : unreadMessages}
            </Badge>
          )}
        </Button>
      </div>
    </div>
  );
}
