import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { Menu, Moon, Sun, User, LogOut, Briefcase, Settings, FileText, GraduationCap, Building2, Globe, Check, X, MessageCircle, Bot, LayoutDashboard, CirclePlus } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useTheme } from "./ThemeProvider";
import { useTranslation } from "react-i18next";
import { useAuth } from "./AuthProvider";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { useEffect, useRef, useState } from "react";
import { useChatNotifications } from "@/hooks/useChatNotifications";

// API call to get user profile with avatar
async function getUserProfile(token: string) {
  const response = await fetch('/api/user/profile', {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch profile');
  }
  
  return response.json();
}

// Galaxy particle system
const GalaxyEffect = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Check if we're on mobile
    const isMobile = window.innerWidth < 1024; // lg breakpoint
    
    // Particle system - fewer particles on mobile
    const particles: any[] = [];
    const particleCount = isMobile ? 30 : 100; // Reduced count for mobile
    
    class Particle {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      color: string;
      opacity: number;
      originalSize: number;
      
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 3 + 0.5;
        this.originalSize = this.size;
        this.speedX = Math.random() * 1 - 0.5;
        this.speedY = Math.random() * 1 - 0.5;
        // Create galaxy-like colors (blues, purples, whites)
        const colors = [
          'rgba(100, 150, 255, 0.8)',  // Blue
          'rgba(150, 100, 255, 0.8)',  // Purple
          'rgba(255, 255, 255, 0.9)',  // White
          'rgba(100, 200, 255, 0.7)',  // Light blue
          'rgba(200, 100, 255, 0.7)',  // Light purple
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.opacity = Math.random() * 0.8 + 0.2;
      }
      
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        
        // Wrap around edges
        if (this.x > canvas.width) this.x = 0;
        else if (this.x < 0) this.x = canvas.width;
        if (this.y > canvas.height) this.y = 0;
        else if (this.y < 0) this.y = canvas.height;
        
        // Pulsing effect
        this.size = this.originalSize + Math.sin(Date.now() * 0.001 + this.x * 0.01) * 0.5;
      }
      
      draw() {
        if (!ctx) return;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.opacity;
        ctx.fill();
      }
    }
    
    // Create particles
    const initParticles = () => {
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
      }
    };
    
    // Animation loop
    let animationFrameId: number;
    const animate = () => {
      if (!ctx) return;
      
      // Clear with a semi-transparent background for trail effect
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Update and draw particles
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
      }
      
      // Draw connections between nearby particles - only on desktop
      if (!isMobile) {
        ctx.beginPath();
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 100) {
              const opacity = 1 - distance / 100;
              ctx.strokeStyle = `rgba(150, 150, 255, ${opacity * 0.2})`;
              ctx.lineWidth = 0.5;
              ctx.beginPath();
              ctx.moveTo(particles[i].x, particles[i].y);
              ctx.lineTo(particles[j].x, particles[j].y);
              ctx.stroke();
            }
          }
        }
      }
      
      animationFrameId = requestAnimationFrame(animate);
    };
    
    initParticles();
    animate();
    
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);
  
  return (
    <canvas 
      ref={canvasRef} 
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: -1 }}
    />
  );
};

export function Header() {
  const { t, i18n } = useTranslation();
  const { language: locale, changeLanguage } = i18n;
  const { theme, toggle } = useTheme();
  const { user, token, setAuth } = useAuth();
  const navigate = useNavigate();
  const isAuthenticated = !!user && !!token;
  
  // Use chat notifications hook
  const { unreadMessages, resetUnreadCount } = useChatNotifications();

  const navItems = [
    { name: t('nav.home'), href: '/home' },
    { name: t('nav.about'), href: '/about' },
    { name: t('nav.jobs'), href: '/jobs' },
    { name: t('nav.companies'), href: '/companies' },
    { name: t('nav.candidates'), href: '/candidates' },
    { name: t('nav.courses'), href: '/courses' },
    { name: t('nav.blog'), href: '/blog' },
    { name: t('nav.contact'), href: '/contact' },
  ];

  // Fetch user profile to get avatar
  const { data: profileData } = useQuery({
    queryKey: ['userProfile', user?.id],
    queryFn: () => getUserProfile(token!),
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    refetchOnWindowFocus: true,
  });

  const userProfile = profileData?.data;

  const handleLogout = () => {
    setAuth(null);
    toast.success("Đăng xuất thành công!");
    navigate("/landing");
  };

  // Get first name from full name or email
  const getDisplayName = () => {
    if (!user) return "";
    const name = userProfile?.name || user.name;
    if (name) {
      return name.split(" ")[0]; // Get first name only
    }
    return user.email.split("@")[0];
  };

  // Get initials for avatar fallback
  const getInitials = () => {
    const name = userProfile?.name || user?.name;
    if (name) {
      const parts = name.split(" ");
      if (parts.length >= 2) {
        return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
      }
      return name.substring(0, 2).toUpperCase();
    }
    return user?.email.substring(0, 2).toUpperCase() || "?";
  };

  // Get full avatar URL
  const getRoleBadge = () => {
    if (!user) return null;
    
    const roleConfig = {
      CANDIDATE: { label: '🎯 Ứng viên', className: 'bg-blue-500/10 text-blue-700 border-blue-500/20' },
      EMPLOYER: { label: '🏢 NTD', className: 'bg-purple-500/10 text-purple-700 border-purple-500/20' },
      ADMIN: { label: '👑 Admin', className: 'bg-red-500/10 text-red-700 border-red-500/20' },
      GUEST: { label: '🛡️ Khách', className: 'bg-green-500/10 text-green-700 border-green-500/20' },
    };
    
    const config = roleConfig[user.role];
    if (!config) return null;
    
    return (
      <Badge variant="outline" className={`text-xs ${config.className}`}>
        {config.label}
      </Badge>
    );
  };
  const getAvatarUrl = () => {
    const avatarUrl = userProfile?.avatarUrl;
    if (!avatarUrl) return undefined;
    
    // If it's already a full URL, return as is
    if (avatarUrl.startsWith('http://') || avatarUrl.startsWith('https://')) {
      return avatarUrl;
    }
    
    // If it's a relative path, prepend the base URL
    const cleanPath = avatarUrl.startsWith('/') ? avatarUrl.substring(1) : avatarUrl;
    return `${window.location.origin}/${cleanPath}`;
  };

  const NavLinks = ({ onClick, isMobile = false }: { onClick?: () => void; isMobile?: boolean }) => (
    isMobile ? (
      <div className="flex flex-col w-full space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.href}
            to={item.href}
            onClick={onClick}
            className={({ isActive }) =>
              cn(
                "text-sm font-semibold px-4 py-3 rounded-lg flex items-center justify-center whitespace-nowrap w-full",
                "transition-all duration-250 ease-in-out",
                isActive 
                  ? "text-amber-600 bg-amber-50 font-bold shadow-[0_0_15px_rgba(251,191,36,0.35)] border border-amber-200" 
                  : "text-foreground hover:text-amber-600 hover:bg-amber-50/50 dark:text-foreground/80"
              )
            }
          >
            <span>{item.name}</span>
          </NavLink>
        ))}
      </div>
    ) : (
      <div className="flex w-full">
        {navItems.map((item) => (
          <NavLink
            key={item.href}
            to={item.href}
            onClick={onClick}
            className={({ isActive }) =>
              cn(
                "text-sm font-semibold px-2 py-2 rounded-lg flex items-center justify-center whitespace-nowrap min-h-[40px] flex-1",
                "transition-all duration-250 ease-in-out",
                "hover:scale-105 hover:shadow-[0_0_8px_rgba(0,0,0,0.08)]",
                isActive 
                  ? "text-amber-600 bg-amber-50 font-bold scale-105 shadow-[0_0_15px_rgba(251,191,36,0.35)] border border-amber-200" 
                  : "text-white hover:text-amber-600 hover:bg-amber-50/50 dark:text-foreground/80"
              )
            }
          >
            <span className="truncate">{item.name}</span>
          </NavLink>
        ))}
      </div>
    )
  );

  // State for robot color scheme - now supporting multiple colors
  const [robotColorScheme, setRobotColorScheme] = useState<string>('default');

  // Function to cycle through robot color schemes
  const cycleRobotColorScheme = () => {
    // Define all available color schemes
    const colorSchemes = [
      'default',
      'alternative',
      'red',
      'blue',
      'green',
      'yellow',
      'purple',
      'pink',
      'indigo',
      'teal',
      'orange',
      'cyan',
      'lime',
      'emerald',
      'rose',
      'violet',
      'fuchsia',
      'amber',
      'sky',
      'mint'
    ];
    
    // Find current index and cycle to next
    const currentIndex = colorSchemes.indexOf(robotColorScheme);
    const nextIndex = (currentIndex + 1) % colorSchemes.length;
    setRobotColorScheme(colorSchemes[nextIndex]);
  };

  // Store the current color scheme in localStorage
  useEffect(() => {
    localStorage.setItem('robotColorScheme', robotColorScheme);
  }, [robotColorScheme]);

  // Load the color scheme from localStorage on component mount
  useEffect(() => {
    const savedColorScheme = localStorage.getItem('robotColorScheme');
    if (savedColorScheme) {
      setRobotColorScheme(savedColorScheme);
    }
  }, []);

  return (
    <header className="bg-gradient-to-b from-background/90 to-muted/20 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60 border-b border-border/40 sticky top-0 z-50 shadow-sm overflow-hidden">
      {/* Galaxy background effect - simplified on mobile */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <GalaxyEffect />
        {/* Additional nebula effect */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/10 via-purple-900/5 to-black/5 dark:from-blue-900/20 dark:via-purple-900/10 dark:to-black/20"></div>
      </div>
      
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-4 md:gap-8">
          <Link to="/home" className="flex items-center gap-3 group">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-red-500 flex items-center justify-center text-white font-black text-lg shadow-lg group-hover:shadow-xl group-hover:scale-105 transition-all cursor-pointer md:h-10 md:w-10 md:text-lg">
              KC
            </div>
            <span className="text-xl font-black tracking-tight bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent md:text-xl">
              JOBS
            </span>
          </Link>
          <div className="hidden lg:block flex-1 max-w-4xl">
            <div className="flex items-center rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 p-1 backdrop-blur-md border border-amber-300/30 shadow-sm dark:from-amber-500/10 dark:to-orange-500/10 dark:border-amber-500/30">
              <NavLinks />
            </div>
          </div>
          {/* Chat notification button */}
          {isAuthenticated && (
            <Button 
              variant="ghost" 
              size="icon"
              className="hidden lg:flex min-h-[36px] min-w-[36px] rounded-full border border-slate-300 hover:border-slate-400 hover:bg-slate-200 shadow-sm self-center dark:border-amber-500/60 dark:hover:border-amber-400 dark:hover:bg-amber-500/30 ml-4 relative"
              aria-label="Open Chat"
              onClick={() => {
                resetUnreadCount();
                // Scroll to bottom of page where chat button is (in Home component)
                window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
              }}
            >
              <MessageCircle className="h-5 w-5 text-white drop-shadow-sm dark:text-amber-300" />
              {unreadMessages > 0 && (
                <Badge className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full h-4 w-4 flex items-center justify-center p-0 text-[10px]">
                  {unreadMessages > 9 ? '9+' : unreadMessages}
                </Badge>
              )}
            </Button>
          )}
          {/* Public chat button for employers and candidates to communicate */}
          <Button 
            variant="ghost" 
            size="icon"
            className="hidden lg:flex min-h-[36px] min-w-[36px] rounded-full border border-slate-300 hover:border-slate-400 hover:bg-slate-200 shadow-sm self-center dark:border-amber-500/60 dark:hover:border-amber-400 dark:hover:bg-amber-500/30"
            aria-label="Change Robot Color"
            onClick={cycleRobotColorScheme}
          >
            <Bot className="h-5 w-5 text-white drop-shadow-sm dark:text-amber-300" />
          </Button>
        </div>
        <div className="hidden items-center justify-between gap-2 lg:flex flex-1 h-full max-w-md">
          <div className="flex items-center gap-2 h-full">
            <div className="header-nav-group flex items-center gap-1 h-full">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className="px-3 py-2 rounded-full border border-slate-300 hover:border-slate-400 hover:bg-slate-200 transition-all duration-200 group backdrop-blur-sm bg-slate-100 min-h-[36px] shadow-sm self-center dark:border-amber-500/60 dark:hover:border-amber-400 dark:hover:bg-amber-500/30 dark:bg-amber-500/20"
                  >
                    <span className="flex items-center gap-2">
                      <Globe className="h-5 w-5 text-blue-600 drop-shadow-sm group-hover:scale-110 transition-transform dark:text-amber-300" />
                      <span className="font-medium text-foreground text-xs">
                        {locale === 'en' ? 'EN' : 'VI'}
                      </span>
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 rounded-xl overflow-hidden border border-amber-200/30 bg-background/80 backdrop-blur-lg dark:border-amber-500/30 dark:bg-slate-800/80">
                  <DropdownMenuLabel className="text-sm font-semibold py-2">
                    {t('header.language')}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-amber-200/30 dark:bg-amber-500/30" />
                  <DropdownMenuItem 
                    onClick={() => changeLanguage("vi")}
                    className={`py-2 cursor-pointer transition-colors ${locale === 'vi' ? 'bg-amber-500/20 text-amber-700 dark:bg-amber-500/30 dark:text-amber-300' : 'hover:bg-amber-500/10 dark:hover:bg-amber-500/20'}`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span>Tiếng Việt</span>
                      {locale === 'vi' && <Check className="h-4 w-4 text-amber-600 dark:text-amber-400" />}
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => changeLanguage("en")}
                    className={`py-2 cursor-pointer transition-colors ${locale === 'en' ? 'bg-amber-500/20 text-amber-700 dark:bg-amber-500/30 dark:text-amber-300' : 'hover:bg-amber-500/10 dark:hover:bg-amber-500/20'}`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span>English</span>
                      {locale === 'en' && <Check className="h-4 w-4 text-amber-600 dark:text-amber-400" />}
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                variant="ghost"
                size="icon"
                onClick={toggle}
                aria-label="Toggle theme"
                className="rounded-full min-h-[36px] min-w-[36px] border border-slate-300 hover:border-slate-400 hover:bg-slate-200 shadow-sm self-center dark:border-amber-500/60 dark:hover:border-amber-400 dark:hover:bg-amber-500/30"
              >
                {theme === "dark" ? (
                  <Sun className="h-5 w-5 text-white drop-shadow-sm dark:text-amber-300" />
                ) : (
                  <Moon className="h-5 w-5 text-white drop-shadow-sm dark:text-amber-300" />
                )}
              </Button>
            </div>

            {isAuthenticated && user ? (
              <div className="flex items-center gap-3 h-full">
                <span className="text-sm font-medium text-white whitespace-nowrap self-center">
                  Chào, {getDisplayName()} 👋
                </span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-9 w-9 rounded-full p-0 self-center border border-amber-300/30 hover:bg-amber-500/10 dark:border-amber-500/30 dark:hover:bg-amber-500/20">
                      <Avatar className="h-9 w-9 border-2 border-amber-300/30 dark:border-amber-500/30">
                        <AvatarImage 
                          src={getAvatarUrl()} 
                          alt={userProfile?.name || user.name || 'User avatar'}
                        />
                        <AvatarFallback className="bg-gradient-to-br from-amber-400 to-orange-500 text-white font-semibold text-xs">
                          {getInitials()}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 border border-amber-200/30 bg-background/80 backdrop-blur-lg dark:border-amber-500/30 dark:bg-slate-800/80">
                    <DropdownMenuLabel>
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium">{userProfile?.name || user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                        <div className="pt-1">{getRoleBadge()}</div>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-amber-200/30 dark:bg-amber-500/30" />
                    <DropdownMenuItem onClick={() => navigate("/profile")}>
                      <User className="mr-2 h-4 w-4 text-amber-600 dark:text-amber-400" />
                      <span>Hồ sơ cá nhân</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate("/settings")}>
                      <Settings className="mr-2 h-4 w-4 text-amber-600 dark:text-amber-400" />
                      <span>Cài đặt</span>
                    </DropdownMenuItem>
                    
                    {user.role === "CANDIDATE" ? (
                      <>
                        <DropdownMenuItem onClick={() => navigate("/dashboard")}>
                          <Briefcase className="mr-2 h-4 w-4 text-amber-600 dark:text-amber-400" />
                          <span>Dashboard</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate("/cv-management")}>
                          <FileText className="mr-2 h-4 w-4 text-amber-600 dark:text-amber-400" />
                          <span>Quản lý CV</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate("/courses")}>
                          <GraduationCap className="mr-2 h-4 w-4 text-amber-600 dark:text-amber-400" />
                          <span>Khóa học</span>
                        </DropdownMenuItem>
                      </>
                    ) : user.role === "EMPLOYER" ? (
                      <>
                        <DropdownMenuItem onClick={() => navigate("/employer/dashboard")}>
                          <LayoutDashboard className="mr-2 h-4 w-4 text-amber-600 dark:text-amber-400" />
                          <span>Dashboard</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => {
                          window.location.href = "/post-job";
                        }}>
                          <CirclePlus className="mr-2 h-4 w-4 text-amber-600 dark:text-amber-400" />
                          <span>Đăng tuyển</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => {
                          window.location.href = "/manage-jobs";
                        }}>
                          <Briefcase className="mr-2 h-4 w-4 text-amber-600 dark:text-amber-400" />
                          <span>Quản lý tin tuyển dụng</span>
                        </DropdownMenuItem>
                      </>
                    ) : user.role === "GUEST" ? (
                      <DropdownMenuItem onClick={() => navigate("/guest/dashboard")}>
                        <Briefcase className="mr-2 h-4 w-4 text-amber-600 dark:text-amber-400" />
                        <span>Dashboard</span>
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem onClick={() => navigate("/dashboard")}>
                        <Briefcase className="mr-2 h-4 w-4 text-amber-600 dark:text-amber-400" />
                        <span>Dashboard</span>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator className="bg-amber-200/30 dark:bg-amber-500/30" />
                    <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Đăng xuất</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <div className="flex items-center gap-2 h-full">
                <Button asChild variant="ghost" className="min-h-[36px] hover:bg-amber-500/10 self-center text-xs px-3 border border-amber-300/30 dark:border-amber-500/30 dark:hover:bg-amber-500/20 text-white">
                  <Link to="/auth">{t("action.signIn")}</Link>
                </Button>
                <Button asChild variant="default" className="min-h-[36px] bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-[0_0_10px_rgba(251,191,36,0.3)] self-center text-xs px-3">
                  <Link to="/auth?tab=signup">Đăng tuyển</Link>
                </Button>
              </div>
            )}
          </div>

          <Button asChild className="min-h-[36px] bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-[0_0_10px_rgba(251,191,36,0.3)] flex-shrink-0 self-center text-sm px-4">
            <Link to="/jobs">{t("cta.explore")}</Link>
          </Button>
        </div>

        <div className="lg:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full min-h-[44px] min-w-[44px]" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80 bg-background/90 backdrop-blur-xl border-l border-border p-0 [&>button]:hidden">
              <div className="flex flex-col h-full">
                <div className="shrink-0 p-6 border-b border-border">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-red-500 flex items-center justify-center text-white font-black text-lg">
                        KC
                      </div>
                      <span className="text-xl font-black tracking-tight bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
                        JOBS
                      </span>
                    </div>
                    <SheetClose asChild>
                      <Button variant="ghost" size="icon" className="rounded-full min-h-[44px] min-w-[44px]">
                        <X className="h-5 w-5" />
                      </Button>
                    </SheetClose>
                  </div>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6">
                  {isAuthenticated && user && (
                    <div className="pb-6 border-b border-border">
                      <div className="flex items-center gap-3 mb-3">
                        <Avatar className="h-12 w-12">
                          <AvatarImage 
                            src={getAvatarUrl()} 
                            alt={userProfile?.name || user.name || 'User avatar'}
                          />
                          <AvatarFallback className="bg-gradient-to-br from-amber-400 to-orange-500 text-white font-semibold">
                            {getInitials()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">Chào, {getDisplayName()} 👋</p>
                          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                        </div>
                      </div>
                      {getRoleBadge()}
                    </div>
                  )}
                  
                  <div className="py-6">
                    <div className="rounded-xl bg-muted/10 p-2 backdrop-blur-sm border border-border">
                      <NavLinks isMobile={true} />
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 pb-6">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button 
                          variant="ghost" 
                          className="px-3 py-2 rounded-full border border-border hover:border-amber-200 hover:bg-amber-50/50 transition-all duration-200 backdrop-blur-sm bg-background/30 min-h-[44px] shadow-sm"
                        >
                          <span className="flex items-center gap-2">
                            <Globe className="h-4 w-4" />
                            <span className="font-medium text-white">
                              {locale === 'en' ? 'EN' : 'VI'}
                            </span>
                          </span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-48 rounded-xl overflow-hidden border border-border bg-background/90 backdrop-blur-lg">
                        <DropdownMenuLabel className="text-sm font-semibold py-2">
                          {t('header.language')}
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-border" />
                        <DropdownMenuItem 
                          onClick={() => changeLanguage("vi")}
                          className={`py-2 cursor-pointer transition-colors ${locale === 'vi' ? 'bg-primary/10 text-primary' : 'hover:bg-muted/10'}`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span>Tiếng Việt</span>
                            {locale === 'vi' && <Check className="h-4 w-4 text-primary" />}
                          </div>
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => changeLanguage("en")}
                          className={`py-2 cursor-pointer transition-colors ${locale === 'en' ? 'bg-primary/10 text-primary' : 'hover:bg-muted/10'}`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span>English</span>
                            {locale === 'en' && <Check className="h-4 w-4 text-primary" />}
                          </div>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={toggle}
                      aria-label="Toggle theme"
                      className="rounded-full border border-border hover:border-amber-200 hover:bg-amber-50/50 transition-all duration-200 backdrop-blur-sm bg-background/30 min-h-[44px] min-w-[44px] shadow-sm"
                    >
                      {theme === "dark" ? (
                        <Sun className="h-5 w-5" />
                      ) : (
                        <Moon className="h-5 w-5" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={cycleRobotColorScheme}
                      aria-label="Change Robot Color"
                      className="rounded-full border border-border hover:border-amber-200 hover:bg-amber-50/50 transition-all duration-200 backdrop-blur-sm bg-background/30 min-h-[44px] min-w-[44px] shadow-sm"
                    >
                      <Bot className="h-5 w-5 text-foreground drop-shadow-sm dark:text-amber-300" />
                    </Button>
                  </div>

                  <div className="pb-6">
                    {isAuthenticated ? (
                      <div className="space-y-3">
                        <Button asChild variant="ghost" className="w-full justify-start min-h-[44px]">
                          <Link to="/profile">
                            <User className="mr-2 h-4 w-4" />
                            <span className="truncate">Hồ sơ</span>
                          </Link>
                        </Button>
                        <Button asChild variant="ghost" className="w-full justify-start min-h-[44px]">
                          <Link to="/settings">
                            <Settings className="mr-2 h-4 w-4" />
                            <span className="truncate">Cài đặt</span>
                          </Link>
                        </Button>
                        <Button asChild variant="ghost" className="w-full justify-start min-h-[44px]">
                          {user?.role === "CANDIDATE" ? (
                            <Link to="/dashboard">
                              <Briefcase className="mr-2 h-4 w-4" />
                              <span className="truncate">Dashboard</span>
                            </Link>
                          ) : user?.role === "EMPLOYER" ? (
                            <Link to="/employer/dashboard">
                              <Briefcase className="mr-2 h-4 w-4" />
                              <span className="truncate">Dashboard</span>
                            </Link>
                          ) : user?.role === "GUEST" ? (
                            <Link to="/guest/dashboard">
                              <Briefcase className="mr-2 h-4 w-4" />
                              <span className="truncate">Dashboard</span>
                            </Link>
                          ) : (
                            <Link to="/dashboard">
                              <Briefcase className="mr-2 h-4 w-4" />
                              <span className="truncate">Dashboard</span>
                            </Link>
                          )}
                        </Button>
                        {user?.role === "EMPLOYER" && (
                          <>
                            <Button asChild variant="outline" className="w-full justify-start min-h-[44px]">
                              <Link to="/post-job">
                                <Briefcase className="mr-2 h-4 w-4" />
                                <span className="truncate">Đăng tuyển</span>
                              </Link>
                            </Button>
                          </>
                        )}
                        <Button variant="destructive" onClick={handleLogout} className="w-full min-h-[44px]">
                          <LogOut className="mr-2 h-4 w-4" />
                          <span className="truncate">Đăng xuất</span>
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <Button asChild variant="ghost" className="w-full min-h-[44px] hover:bg-muted/50">
                          <Link to="/auth">{t("action.signIn")}</Link>
                        </Button>
                        <Button asChild variant="default" className="w-full min-h-[44px] bg-amber-500 hover:bg-amber-600 text-white shadow-[0_0_10px_rgba(251,191,36,0.3)]">
                          <Link to="/auth?tab=signup">Đăng tuyển</Link>
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="shrink-0 p-6 pt-0 border-t border-border">
                  <Button asChild className="w-full min-h-[44px] bg-amber-500 hover:bg-amber-600 text-white shadow-[0_0_10px_rgba(251,191,36,0.3)]">
                    <Link to="/jobs">{t("cta.explore")}</Link>
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}