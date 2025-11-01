import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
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
import { Menu, Moon, Sun, User, LogOut, Briefcase, Settings, FileText, GraduationCap, Building2, Globe, Check } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useTheme } from "./ThemeProvider";
import { useTranslation } from "react-i18next";
import { useAuth } from "./AuthProvider";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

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

export function Header() {
  const { t, i18n } = useTranslation();
  const { language: locale, changeLanguage } = i18n;
  const { theme, toggle } = useTheme();
  const { user, token, setAuth } = useAuth();
  const navigate = useNavigate();
  const isAuthenticated = !!user && !!token;

  const navItems = [
    { name: t('nav.home'), href: '/home' },
    { name: t('nav.jobs'), href: '/jobs' },
    { name: t('nav.companies'), href: '/companies' },
    { name: t('nav.candidates'), href: '/candidates' },
    { name: t('nav.courses'), href: '/courses' },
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
    };
    
    const config = roleConfig[user.role];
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

  const NavLinks = ({ onClick }: { onClick?: () => void }) => (
    <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-1">
      {navItems.map((item) => (
        <NavLink
          key={item.href}
          to={item.href}
          onClick={onClick}
          className={({ isActive }) =>
            cn(
              "text-base font-medium transition-all duration-200 px-4 py-3 rounded-lg flex items-center justify-center",
              isActive 
                ? "text-white bg-gradient-to-r from-amber-500/30 to-orange-500/30 shadow-inner" 
                : "text-white/80 hover:text-white hover:bg-white/10"
            )
          }
        >
          {item.name}
        </NavLink>
      ))}
    </div>
  );

  return (
    <header className="bg-slate-800/90 backdrop-blur-lg supports-[backdrop-filter]:bg-slate-800/85 border-b border-white/10">
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-10">
          <Link to="/home" className="flex items-center gap-3 group">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-red-500 flex items-center justify-center text-white font-black text-xl shadow-lg group-hover:shadow-xl group-hover:scale-105 transition-all cursor-pointer">
              KC
            </div>
            <span className="text-3xl font-black tracking-tight bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
              JOBS
            </span>
          </Link>
          <div className="hidden lg:block">
            <div className="flex items-center rounded-xl bg-white/10 p-1 backdrop-blur-sm border border-white/10">
              <NavLinks />
            </div>
          </div>
        </div>

        <div className="hidden items-center gap-5 lg:flex">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                className="px-3 py-2 rounded-full border border-white/5 hover:border-white/10 hover:bg-white/5 transition-all duration-200 group backdrop-blur-sm bg-white/3"
              >
                <span className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-white group-hover:scale-110 transition-transform" />
                  <span className="font-medium text-white">
                    {locale === 'en' ? 'EN' : 'VI'}
                  </span>
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-xl overflow-hidden border border-white/5 bg-background/60 backdrop-blur-lg">
              <DropdownMenuLabel className="text-sm font-semibold py-2">
                {t('header.language')}
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/5" />
              <DropdownMenuItem 
                onClick={() => changeLanguage("vi")}
                className={`py-2 cursor-pointer transition-colors ${locale === 'vi' ? 'bg-primary/10 text-primary' : 'hover:bg-white/5'}`}
              >
                <div className="flex items-center justify-between w-full">
                  <span>Tiếng Việt</span>
                  {locale === 'vi' && <Check className="h-4 w-4 text-primary" />}
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => changeLanguage("en")}
                className={`py-2 cursor-pointer transition-colors ${locale === 'en' ? 'bg-primary/10 text-primary' : 'hover:bg-white/5'}`}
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
          >
            {theme === "dark" ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </Button>

          {isAuthenticated && user ? (
            <>
              <span className="text-sm font-medium text-white/90">
                Chào, {getDisplayName()} 👋
              </span>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0">
                    <Avatar className="h-10 w-10 border-2 border-white/20">
                      <AvatarImage 
                        src={getAvatarUrl()} 
                        alt={userProfile?.name || user.name || 'User avatar'}
                      />
                      <AvatarFallback className="bg-gradient-to-br from-amber-400 to-orange-500 text-white font-semibold">
                        {getInitials()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium">{userProfile?.name || user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                      <div className="pt-1">{getRoleBadge()}</div>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/profile")}>
                    <User className="mr-2 h-4 w-4" />
                    <span>Hồ sơ</span>
                  </DropdownMenuItem>
                  
                  {user.role === "CANDIDATE" ? (
                    <>
                      <DropdownMenuItem onClick={() => navigate("/dashboard")}>
                        <Briefcase className="mr-2 h-4 w-4" />
                        <span>Dashboard</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate("/cv-management")}>
                        <FileText className="mr-2 h-4 w-4" />
                        <span>Quản lý CV</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate("/courses")}>
                        <GraduationCap className="mr-2 h-4 w-4" />
                        <span>Khóa học</span>
                      </DropdownMenuItem>
                    </>
                  ) : user.role === "EMPLOYER" ? (
                    <>
                      <DropdownMenuItem onClick={() => navigate("/employer/dashboard")}>
                        <Briefcase className="mr-2 h-4 w-4" />
                        <span>Dashboard</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate("/post-job")}>
                        <Briefcase className="mr-2 h-4 w-4" />
                        <span>Đăng tuyển</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate("/company-management")}>
                        <Building2 className="mr-2 h-4 w-4" />
                        <span>Quản lý công ty</span>
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <DropdownMenuItem onClick={() => navigate("/dashboard")}>
                      <Briefcase className="mr-2 h-4 w-4" />
                      <span>Dashboard</span>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={() => navigate("/settings")}>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Cài đặt</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Đăng xuất</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button asChild variant="ghost">
                <Link to="/auth">{t("action.signIn")}</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/auth?tab=signup">Đăng tuyển</Link>
              </Button>
            </>
          )}

          <Button asChild>
            <Link to="/jobs">{t("cta.explore")}</Link>
          </Button>
        </div>

        <div className="lg:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <div className="mt-8 flex flex-col gap-6">
                {isAuthenticated && user && (
                  <div className="pb-4 border-b">
                    <div className="flex items-center gap-3 mb-2">
                      <Avatar className="h-12 w-12">
                        <AvatarImage 
                          src={getAvatarUrl()} 
                          alt={userProfile?.name || user.name || 'User avatar'}
                        />
                        <AvatarFallback className="bg-gradient-to-br from-amber-400 to-orange-500 text-white font-semibold">
                          {getInitials()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">Chào, {getDisplayName()} 👋</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    {getRoleBadge()}
                  </div>
                )}
                
                <div className="rounded-xl bg-white/10 p-2 backdrop-blur-sm border border-white/10">
                  <NavLinks />
                </div>
                
                <div className="flex items-center gap-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button 
                        variant="ghost" 
                        className="px-3 py-2 rounded-full border border-white/5 hover:border-white/10 hover:bg-white/5 transition-all duration-200 backdrop-blur-sm bg-white/3"
                      >
                        <span className="flex items-center gap-2">
                          <Globe className="h-4 w-4" />
                          <span className="font-medium">
                            {locale === 'en' ? 'EN' : 'VI'}
                          </span>
                        </span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-48 rounded-xl overflow-hidden border border-white/5 bg-background/60 backdrop-blur-lg">
                      <DropdownMenuLabel className="text-sm font-semibold py-2">
                        {t('header.language')}
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator className="bg-white/5" />
                      <DropdownMenuItem 
                        onClick={() => changeLanguage("vi")}
                        className={`py-2 cursor-pointer transition-colors ${locale === 'vi' ? 'bg-primary/10 text-primary' : 'hover:bg-white/5'}`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span>Tiếng Việt</span>
                          {locale === 'vi' && <Check className="h-4 w-4 text-primary" />}
                        </div>
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => changeLanguage("en")}
                        className={`py-2 cursor-pointer transition-colors ${locale === 'en' ? 'bg-primary/10 text-primary' : 'hover:bg-white/5'}`}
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
                    className="rounded-full border border-white/5 hover:border-white/10 hover:bg-white/5 transition-all duration-200 backdrop-blur-sm bg-white/3"
                  >
                    {theme === "dark" ? (
                      <Sun className="h-5 w-5" />
                    ) : (
                      <Moon className="h-5 w-5" />
                    )}
                  </Button>
                </div>

                {isAuthenticated ? (
                  <>
                    <Button asChild variant="ghost">
                      <Link to="/profile">
                        <User className="mr-2 h-4 w-4" />
                        Hồ sơ
                      </Link>
                    </Button>
                    <Button asChild variant="ghost">
                      <Link to="/dashboard">
                        <Briefcase className="mr-2 h-4 w-4" />
                        Dashboard
                      </Link>
                    </Button>
                    {user?.role === "EMPLOYER" && (
                      <Button asChild variant="outline">
                        <Link to="/post-job">
                          <Briefcase className="mr-2 h-4 w-4" />
                          Đăng tuyển
                        </Link>
                      </Button>
                    )}
                    <Button variant="destructive" onClick={handleLogout}>
                      <LogOut className="mr-2 h-4 w-4" />
                      Đăng xuất
                    </Button>
                  </>
                ) : (
                  <>
                    <Button asChild variant="ghost">
                      <Link to="/auth">{t("action.signIn")}</Link>
                    </Button>
                    <Button asChild variant="outline">
                      <Link to="/auth?tab=signup">Đăng tuyển</Link>
                    </Button>
                  </>
                )}

                <Button asChild>
                  <Link to="/jobs">{t("cta.explore")}</Link>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}