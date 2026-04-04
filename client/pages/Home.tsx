import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  MapPin, 
  Briefcase, 
  Users, 
  TrendingUp, 
  Award, 
  Monitor, 
  Server, 
  Smartphone, 
  Database, 
  Network, 
  Shield, 
  Cpu, 
  Cloud,
  Code,
  Layers,
  Terminal,
  BarChart as BarChartIcon,
  BarChart3,
  Wrench,
  GitBranch,
  FileUp,
  Sparkles,
  BadgeCheck,
  BookOpen,
  Mail,
  Phone,
  Upload,
  Zap,
  Heart,
  Star,
  Globe,
  Building2,
  GraduationCap,
  User,
  MessageCircle,
  X,
  Camera,
  XCircle
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import BarChart from "@/components/BarChart";
import SearchBar from "@/components/SearchBar";
import CourseRecommendationPopup from "@/components/CourseRecommendationPopup";
import RobotAnimation from "@/components/RobotAnimation";
import { ChatBox } from "@/components/ChatBox";
import { useAuth } from "@/components/AuthProvider";
import { useChatNotifications } from "@/hooks/useChatNotifications";
import { useDraggable } from "@/hooks/useDraggable";
import { useIsMobile } from "@/hooks/use-mobile";
import { useTranslation } from "react-i18next";

const stats = [
  {
    icon: Users,
    iconColor: "text-blue-500",
    bgColor: "bg-blue-500/10",
    color: "bg-gradient-to-r from-blue-500 to-blue-600",
    value: "120k",
    labelKey: "home.stats.users",
  },
  {
    icon: Briefcase,
    iconColor: "text-purple-500",
    bgColor: "bg-purple-500/10",
    color: "bg-gradient-to-r from-purple-500 to-purple-600",
    value: "45k",
    labelKey: "home.stats.jobs",
  },
  {
    icon: TrendingUp,
    iconColor: "text-green-500",
    bgColor: "bg-green-500/10",
    color: "bg-gradient-to-r from-green-500 to-green-600",
    value: "1.2M",
    labelKey: "home.stats.applications",
  },
  {
    icon: Award,
    iconColor: "text-yellow-500",
    bgColor: "bg-yellow-500/10",
    color: "bg-gradient-to-r from-yellow-500 to-yellow-600",
    value: "98%",
    labelKey: "home.stats.success_rate",
  },
];

export default function Home() {
  const { t } = useTranslation();
  const [locationImages, setLocationImages] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem('locationImages');
    const parsed = saved ? JSON.parse(saved) : {};
    
    const defaultImages: Record<string, string> = {
      "Hà Nội": "/Images/HN.jpg",
      "TP.HCM": "/Images/Viet.jpg",
      "Đà Nẵng": "/Images/DN.jpg",
      "Hải Phòng": "/Images/HP.jpg",
      "Cần Thơ": "/Images/CT.jpg",
      "Bình Dương": "/Images/BD.jpg",
      "Đồng Nai": "/Images/DNI.jpg",
      "Khánh Hòa": "/Images/KH.jpg",
      "Bà Rịa - Vũng Tàu": "/Images/VT.jpg",
      "Hưng Yên": "/Images/HY.jpg"
    };
    
    return { ...defaultImages, ...parsed };
  });
  
  // Array of 15 vibrant color combinations
  const colorCombinations = [
    'from-red-500 to-orange-500',
    'from-orange-500 to-amber-500',
    'from-amber-500 to-yellow-500',
    'from-yellow-500 to-lime-500',
    'from-lime-500 to-green-500',
    'from-green-500 to-emerald-500',
    'from-emerald-500 to-teal-500',
    'from-teal-500 to-cyan-500',
    'from-cyan-500 to-sky-500',
    'from-sky-500 to-blue-500',
    'from-blue-500 to-indigo-500',
    'from-indigo-500 to-violet-500',
    'from-violet-500 to-purple-500',
    'from-purple-500 to-fuchsia-500',
    'from-fuchsia-500 to-pink-500'
  ];
  
  const getImageUrl = (locationName: string) => {
    const imageUrl = locationImages[locationName];
    return imageUrl || "";
  };
  
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const navigate = useNavigate();
  const { user, token } = useAuth();
  
  // State for chat visibility
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  // Use chat notifications hook
  const { unreadMessages, resetUnreadCount } = useChatNotifications();
  
  // Check if device is mobile
  const isMobile = useIsMobile();
  
  // State for fade-in effect instead of typewriter
  const [isVisible, setIsVisible] = useState(false);
  
  // Trigger fade-in effect on component mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 200);
    
    return () => clearTimeout(timer);
  }, []);
  
  // Color cycling effect (kept for the gradient color transitions)
  const [currentColorIndex, setCurrentColorIndex] = useState(0);
  
  // Cycle through colors smoothly with brightening effect
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentColorIndex(prevIndex => (prevIndex + 1) % colorCombinations.length);
    }, 2000); // Change color every 2 seconds
    
    return () => clearInterval(interval);
  }, []);
  
  // Brighten effect before color change
  const [isBrightening, setIsBrightening] = useState(false);
  
  // Galaxy intensity effect for nebula animations
  const [galaxyIntensity, setGalaxyIntensity] = useState(30);
  
  useEffect(() => {
    const brightenTimer = setTimeout(() => {
      setIsBrightening(true);
      
      // Reset brightness after a short delay
      const resetTimer = setTimeout(() => {
        setIsBrightening(false);
      }, 300);
      
      return () => clearTimeout(resetTimer);
    }, 1700); // Start brightening 300ms before color change
    
    return () => clearTimeout(brightenTimer);
  }, [currentColorIndex]);
  
  // Animate galaxy intensity
  useEffect(() => {
    const interval = setInterval(() => {
      setGalaxyIntensity(prev => {
        // Oscillate between 20 and 60 for a pulsing effect
        if (prev >= 60) return 20;
        return prev + 1;
      });
    }, 100);
    
    return () => clearInterval(interval);
  }, []);
  
  // Spray paint effect state
  const [sprayProgress, setSprayProgress] = useState(0);
  
  // Trigger spray effect before color change
  useEffect(() => {
    const sprayTimer = setTimeout(() => {
      // Animate spray progress from 0 to 100
      let progress = 0;
      const interval = setInterval(() => {
        progress += 5;
        setSprayProgress(progress);
        if (progress >= 100) {
          clearInterval(interval);
          
          // Reset spray after animation completes
          const resetTimer = setTimeout(() => {
            setSprayProgress(0);
          }, 300);
          
          return () => clearTimeout(resetTimer);
        }
      }, 30); // Update every 30ms for smooth animation
    }, 1600); // Start spray 400ms before color change
    
    return () => clearTimeout(sprayTimer);
  }, [currentColorIndex]);
  
  // Use draggable hook for chat button with initial position at bottom right
  const { position, isDragging, elementRef, handleMouseDown, handleTouchStart } = useDraggable({
    initialPosition: { x: window.innerWidth - (isMobile ? 80 : 100), y: window.innerHeight - (isMobile ? 80 : 100) }
  });
  
  // Reset unread count when chat is opened
  useEffect(() => {
    if (isChatOpen) {
      resetUnreadCount();
    }
  }, [isChatOpen, resetUnreadCount]);

  // Listen for openChat custom event from Header
  useEffect(() => {
    const handleOpenChat = () => {
      setIsChatOpen(true);
    };

    window.addEventListener('openChat', handleOpenChat);
    
    return () => {
      window.removeEventListener('openChat', handleOpenChat);
    };
  }, []);

  const handleLocationImageUpload = (locationName: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error(t("home.provinces.upload_error"));
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        const newLocationImages = {
          ...locationImages,
          [locationName]: result
        };
        setLocationImages(newLocationImages);
        localStorage.setItem('locationImages', JSON.stringify(newLocationImages));
        toast.success(t("home.provinces.upload_success", { location: locationName }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeLocationImage = (locationName: string) => {
    const newLocationImages = {
      ...locationImages,
      [locationName]: ""
    };
    setLocationImages(newLocationImages);
    localStorage.setItem('locationImages', JSON.stringify(newLocationImages));
    toast.success(t("home.provinces.remove_success", { location: locationName }));
  };

  return (
    <div className="relative">
      <CourseRecommendationPopup />
      <RobotAnimation />
      
      {/* Hero Section with Unique Background */}
      <section className="relative py-20 md:py-32 overflow-hidden bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
        {/* Dynamic animated background elements */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          {/* Galaxy background with stars and nebulae */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/10 via-purple-900/5 to-black/5 dark:from-blue-900/20 dark:via-purple-900/10 dark:to-black/20"></div>
          
          {/* Twinkling stars */}
          <div className="absolute inset-0">
            {[...Array(100)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute rounded-full bg-white"
                style={{
                  top: `${Math.random() * 100}%`,
                  left: `${Math.random() * 100}%`,
                  width: `${Math.random() * 3 + 1}px`,
                  height: `${Math.random() * 3 + 1}px`,
                  opacity: Math.random() * 0.8 + 0.2,
                }}
                animate={{
                  opacity: [0.2, 1, 0.2],
                  scale: [1, 1.5, 1],
                }}
                transition={{
                  duration: Math.random() * 3 + 2,
                  repeat: Infinity,
                  delay: Math.random() * 2,
                }}
              />
            ))}
          </div>
          
          {/* Galaxy core nebula */}
          <motion.div 
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-gradient-to-r from-purple-500/20 via-blue-500/20 to-indigo-500/20 blur-3xl"
            animate={{ 
              scale: [1, 1.1, 1],
              rotate: [0, 90, 180, 270, 360],
            }}
            transition={{ 
              duration: 30,
              repeat: Infinity,
              ease: "linear"
            }}
          />
          
          {/* Additional nebula effects */}
          <motion.div 
            className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-gradient-to-r from-amber-400/20 to-orange-500/20 blur-3xl"
            animate={{ 
              scale: [1, 1.2, 1],
              x: [-50, 50, -50],
            }}
            transition={{ 
              duration: 15,
              repeat: Infinity,
              repeatType: "reverse"
            }}
          />
          <motion.div 
            className="absolute bottom-1/3 right-1/4 w-72 h-72 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 blur-3xl"
            animate={{ 
              scale: [1, 1.3, 1],
              y: [0, -30, 0],
            }}
            transition={{ 
              duration: 12,
              repeat: Infinity,
              repeatType: "reverse"
            }}
          />
        </div>

        <div className="container relative">
          <div className="mx-auto max-w-5xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <Badge className="mb-4 bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-200 dark:hover:bg-amber-800/50 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-white/30 to-transparent opacity-50 rounded-full"></div>
                <Zap className="w-3 h-3 mr-1 relative z-10" />
                <span className="relative z-10">{t("hero.tagline")}</span>
              </Badge>
              <div className="relative inline-block mb-6 overflow-visible">
                <motion.h1 
                  className={`text-4xl sm:text-5xl md:text-7xl font-black tracking-tight mb-0 bg-clip-text text-transparent bg-gradient-to-r ${colorCombinations[currentColorIndex]} transition-all duration-700 ease-out transform ${isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-95'} transition-all duration-1000 ease-out ${isBrightening ? 'brightness-150 saturate-150' : ''}`}
                  style={{
                    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
                    textShadow: `0 0 ${isBrightening ? '40px' : '25px'} currentColor, 0 0 ${isBrightening ? '80px' : '50px'} currentColor`,
                    letterSpacing: "-0.03em",
                    lineHeight: "1.1",
                    transition: "text-shadow 0.3s ease-out",
                    position: "relative",
                    zIndex: 10
                  }}
                  animate={{
                    y: [0, -5, 0],
                    scale: [1, 1.02, 1],
                    rotate: [0, 0.5, 0, -0.5, 0]
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  {t("home.hero.title")}
                </motion.h1>
                {/* Galaxy effect overlay */}
                <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 5 }}>
                  {/* Enhanced twinkling stars with more density and mobile optimization */}
                  {[...Array(isMobile ? 30 : 60)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute rounded-full bg-white"
                      style={{
                        top: `${Math.random() * 100}%`,
                        left: `${Math.random() * 100}%`,
                        width: `${Math.random() * 4 + 1}px`,
                        height: `${Math.random() * 4 + 1}px`,
                        opacity: Math.random() * 0.8 + 0.2,
                      }}
                      animate={!isMobile ? {
                        opacity: [
                          Math.random() * 0.3,
                          Math.random() > 0.8 ? 1 : 0.4,
                          Math.random() * 0.3
                        ],
                        scale: [1, Math.random() * 1.8 + 0.5, 1],
                      } : {}}
                      transition={!isMobile ? {
                        duration: Math.random() * 3 + 1,
                        repeat: Infinity,
                        delay: Math.random() * 3,
                        repeatType: "reverse"
                      } : {}}
                    />
                  ))}
                  
                  {/* Galaxy nebula effect */}
                  <motion.div 
                    className="absolute inset-0 rounded-lg"
                    style={{
                      background: `radial-gradient(circle at 30% 40%, rgba(139, 92, 246, ${galaxyIntensity / 200}), transparent 70%)`,
                      zIndex: -1,
                      opacity: galaxyIntensity / 100
                    }}
                    animate={{
                      background: [
                        `radial-gradient(circle at 30% 40%, rgba(139, 92, 246, ${galaxyIntensity / 200}), transparent 70%)`,
                        `radial-gradient(circle at 70% 60%, rgba(99, 102, 241, ${galaxyIntensity / 200}), transparent 70%)`,
                        `radial-gradient(circle at 50% 30%, rgba(139, 92, 246, ${galaxyIntensity / 200}), transparent 70%)`
                      ]
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      repeatType: "reverse"
                    }}
                  />
                </div>
              </div>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 dark:text-muted-foreground/90">
                {t("home.hero.subtitle")}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
              className="mt-8"
            >
              <SearchBar />
              
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button 
                  variant="outline" 
                  className="rounded-full border-amber-200 text-amber-700 hover:bg-amber-50 dark:border-amber-900/50 dark:text-amber-300 dark:hover:bg-amber-900/20 relative overflow-hidden transition-all duration-300 transform hover:scale-105"
                  onClick={() => navigate('/jobs')}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/30 to-transparent opacity-50 rounded-full"></div>
                  <Briefcase className="w-4 h-4 mr-2 relative z-10 transition-transform duration-300 group-hover:rotate-12" />
                  <span className="relative z-10">{t("home.hero.it_jobs")}</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="rounded-full border-blue-200 text-blue-700 hover:bg-blue-50 dark:border-blue-900/50 dark:text-blue-300 dark:hover:bg-blue-900/20 relative overflow-hidden transition-all duration-300 transform hover:scale-105"
                  onClick={() => navigate('/courses')}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/30 to-transparent opacity-50 rounded-full"></div>
                  <GraduationCap className="w-4 h-4 mr-2 relative z-10 transition-transform duration-300 group-hover:rotate-12" />
                  <span className="relative z-10">{t("home.hero.courses")}</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="rounded-full border-purple-200 text-purple-700 hover:bg-purple-50 dark:border-purple-900/50 dark:text-purple-300 dark:hover:bg-purple-900/20 relative overflow-hidden transition-all duration-300 transform hover:scale-105"
                  onClick={() => navigate('/companies')}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/30 to-transparent opacity-50 rounded-full"></div>
                  <Building2 className="w-4 h-4 mr-2 relative z-10 transition-transform duration-300 group-hover:rotate-12" />
                  <span className="relative z-10">{t("home.hero.companies")}</span>
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section with Unique Design */}
      <section className="relative py-16 md:py-24 bg-gradient-to-b from-white to-blue-50/30 dark:from-slate-900 dark:to-slate-800/30">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <motion.div 
            className="absolute top-1/4 left-1/3 w-24 h-24 rounded-full bg-blue-400/5 blur-3xl"
            animate={{
              y: [0, -15, 0],
              x: [0, 10, 0],
            }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div 
            className="absolute bottom-1/4 right-1/3 w-32 h-32 rounded-full bg-purple-400/5 blur-3xl"
            animate={{
              y: [0, 15, 0],
              x: [0, -10, 0],
            }}
            transition={{
              duration: 14,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        </div>
        <div className="container relative">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, idx) => {
              const IconComponent = stat.icon;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  whileHover={{ y: -10 }}
                  className="rounded-3xl border border-slate-200/60 bg-gradient-to-br from-white to-slate-50/50 backdrop-blur-sm p-6 text-center shadow-lg hover:shadow-xl transition-all dark:border-slate-700/60 dark:from-slate-800 dark:to-slate-900/50 relative overflow-hidden group"
                >
                  {/* Decorative corner element */}
                  <div className={`absolute top-0 right-0 w-16 h-16 rounded-bl-full ${stat.color.split(' ')[0]} opacity-10`}></div>
                  
                  <motion.div 
                    className={`${stat.bgColor} rounded-2xl p-4 w-fit mx-auto mb-4 transition-all duration-300 relative`}
                    whileHover={{ scale: 1.1 }}
                    animate={{ 
                      scale: [1, 1.05, 1],
                    }}
                    transition={{ 
                      duration: 2,
                      repeat: Infinity,
                      repeatType: "reverse",
                      delay: idx * 0.2
                    }}
                  >
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-white/30 to-transparent opacity-30"></div>
                    <div className="relative z-10 flex items-center justify-center">
                      <IconComponent className={`h-8 w-8 text-foreground`} />
                    </div>
                  </motion.div>
                  <div className={`text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r ${stat.color}`}>
                    {stat.value}
                  </div>
                  <div className="mt-3 text-sm font-semibold text-foreground/80 dark:text-foreground/70">
                    {t(stat.labelKey)}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Charts Section with Modern Design */}
      <section className="relative py-16 md:py-24 bg-white dark:bg-slate-900">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <motion.div 
            className="absolute top-1/4 right-1/4 w-32 h-32 rounded-full bg-blue-400/10 blur-3xl"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.15, 0.1],
            }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div 
            className="absolute bottom-1/4 left-1/4 w-28 h-28 rounded-full bg-teal-400/10 blur-3xl"
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.1, 0.15, 0.1],
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        </div>
        <div className="container relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="mb-12 text-center"
          >
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
              {t("home.charts.title")}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto dark:text-muted-foreground/90">
              {t("home.charts.subtitle")}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <BarChart 
              data={[
                { name: "Frontend", value: 1200, color: "rgb(59, 130, 246)" },
                { name: "Backend", value: 1800, color: "rgb(147, 51, 234)" },
                { name: "Mobile", value: 900, color: "rgb(34, 197, 94)" },
                { name: "Data Science", value: 750, color: "rgb(245, 158, 11)" },
                { name: "DevOps", value: 650, color: "rgb(20, 184, 166)" },
              ]}
              title={t("home.charts.it_fields")}
              description={t("home.charts.it_fields_desc")}
            />
            
            <BarChart 
              data={[
                { name: t("home.provinces.locations_list.hn"), value: 3200, color: "rgb(59, 130, 246)" },
                { name: t("home.provinces.locations_list.hcm"), value: 2800, color: "rgb(147, 51, 234)" },
                { name: t("home.provinces.locations_list.dn"), value: 900, color: "rgb(34, 197, 94)" },
                { name: t("home.provinces.locations_list.hp"), value: 600, color: "rgb(245, 158, 11)" },
                { name: t("home.provinces.locations_list.ct"), value: 500, color: "rgb(20, 184, 166)" },
              ]}
              title={t("home.charts.locations")}
              description={t("home.charts.locations_desc")}
            />
          </div>
        </div>
      </section>

      {/* Job Search by Province/City with Enhanced Design */}
      <section className="relative py-16 md:py-24 bg-gradient-to-b from-blue-50/30 to-white dark:from-slate-800/30 dark:to-slate-900">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-amber-50/20 to-transparent dark:from-amber-900/5 dark:to-transparent"></div>
          <motion.div 
            className="absolute top-1/3 left-1/4 w-20 h-20 rounded-full bg-amber-400/10 blur-3xl"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.15, 0.1],
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div 
            className="absolute bottom-1/3 right-1/4 w-28 h-28 rounded-full bg-blue-400/10 blur-3xl"
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.1, 0.15, 0.1],
            }}
            transition={{
              duration: 13,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        </div>
        
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="mb-12 text-center"
          >
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-amber-500 to-orange-500">
              {t("home.provinces.title")}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto dark:text-muted-foreground/90">
              {t("home.provinces.subtitle")}
            </p>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-5">
            {[
              { name: t("home.provinces.locations_list.hn"), jobs: 3200, color: "bg-red-500", icon: "🏙️" },
              { name: t("home.provinces.locations_list.hcm"), jobs: 2800, color: "bg-blue-500", icon: "🌆" },
              { name: t("home.provinces.locations_list.dn"), jobs: 900, color: "bg-green-500", icon: "🌊" },
              { name: t("home.provinces.locations_list.hp"), jobs: 600, color: "bg-purple-500", icon: "🚢" },
              { name: t("home.provinces.locations_list.ct"), jobs: 500, color: "bg-amber-500", icon: "🌾" },
              { name: t("home.provinces.locations_list.bd"), jobs: 450, color: "bg-indigo-500", icon: "🏭" },
              { name: t("home.provinces.locations_list.dni"), jobs: 400, color: "bg-pink-500", icon: "🌳" },
              { name: t("home.provinces.locations_list.kh"), jobs: 350, color: "bg-teal-500", icon: "🏖️" },
              { name: t("home.provinces.locations_list.vt"), jobs: 300, color: "bg-cyan-500", icon: "⚓" },
              { name: t("home.provinces.locations_list.hy"), jobs: 250, color: "bg-orange-500", icon: "🏯" }
            ].map((location, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={location.jobs > 0 ? { y: -8 } : {}}
                className={`rounded-2xl border border-slate-200/60 bg-gradient-to-br from-white/90 to-slate-100/30 backdrop-blur-sm p-5 text-center shadow-md transition-all dark:border-slate-700/60 dark:from-slate-800/90 dark:to-slate-900/30 relative group transform duration-300 ${
                  location.jobs > 0 
                    ? 'hover:shadow-lg cursor-pointer' 
                    : 'opacity-60 cursor-not-allowed'
                }`}
              >
                <div className="relative mx-auto mb-4">
                  {/* Image container with upload functionality */}
                  <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-md flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 relative transform transition-transform duration-300 group-hover:scale-110">
                    {getImageUrl(location.name) ? (
                      <>
                        <img 
                          src={getImageUrl(location.name)} 
                          alt={location.name} 
                          className="w-full h-full object-cover"
                        />
                        {/* Remove image button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeLocationImage(location.name);
                          }}
                          className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"
                          aria-label={`Remove image for ${location.name}`}
                        >
                          <XCircle className="h-4 w-4 text-white" />
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent opacity-50 rounded-2xl"></div>
                        <span className="text-2xl relative z-10">{location.icon}</span>
                      </>
                    )}
                  </div>
                  
                  {/* Upload button - appears on hover for authorized users */}
                  {location.jobs > 0 && (user?.role === 'ADMIN' || user?.role === 'EMPLOYER') && (
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30 rounded-2xl">
                      <label 
                        className="cursor-pointer bg-white/80 rounded-full p-2 shadow-md hover:bg-white transition-colors"
                        aria-label={`Upload image for ${location.name}`}
                      >
                        <Camera className="h-4 w-4 text-gray-800" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          ref={(el) => (fileInputRefs.current[location.name] = el)}
                          onChange={(e) => handleLocationImageUpload(location.name, e)}
                          aria-label={`Upload image for ${location.name}`}
                        />
                      </label>
                    </div>
                  )}
                  
                  <div className={`absolute -bottom-2 -right-2 w-8 h-8 rounded-xl ${location.color} flex items-center justify-center border-4 border-white dark:border-slate-800 shadow-lg transform transition-transform duration-300 group-hover:scale-110`}>
                    <MapPin className="h-4 w-4 text-white" />
                  </div>
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-foreground">{location.name}</h3>
                  <p className="text-sm font-medium text-foreground/70 mt-2">{location.jobs} {t("section.stats.active_jobs")}</p>
                </div>
                
                {/* Click handler to navigate to jobs page with location filter - only for locations with jobs */}
                {location.jobs > 0 && (
                  <button
                    className="absolute inset-0 w-full h-full cursor-pointer"
                    onClick={() => navigate(`/jobs?l=${encodeURIComponent(location.name)}`)}
                    aria-label={`View jobs in ${location.name}`}
                  />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Process Steps with Unique Visual Design */}
      <section className="relative py-16 md:py-24 bg-white dark:bg-slate-900">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <motion.div 
            className="absolute top-1/4 left-1/3 w-24 h-24 rounded-full bg-green-400/10 blur-3xl"
            animate={{
              y: [0, -15, 0],
              opacity: [0.1, 0.15, 0.1],
            }}
            transition={{
              duration: 11,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div 
            className="absolute bottom-1/4 right-1/3 w-32 h-32 rounded-full bg-amber-400/10 blur-3xl"
            animate={{
              y: [0, 15, 0],
              opacity: [0.1, 0.15, 0.1],
            }}
            transition={{
              duration: 13,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        </div>
        <div className="container relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="mb-16 text-center"
          >
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-green-500 to-teal-500">
              {t("home.process.title")}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto dark:text-muted-foreground/90">
              {t("home.process.subtitle")}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { 
                icon: Search, 
                title: t("home.process.steps.search"), 
                description: t("home.process.steps.search_desc"),
                color: "from-blue-500 to-blue-600",
                bgColor: "bg-blue-500/10"
              },
              { 
                icon: Briefcase, 
                title: t("home.process.steps.detail"), 
                description: t("home.process.steps.detail_desc"),
                color: "from-purple-500 to-purple-600",
                bgColor: "bg-purple-500/10"
              },
              { 
                icon: Users, 
                title: t("home.process.steps.apply"), 
                description: t("home.process.steps.apply_desc"),
                color: "from-green-500 to-green-600",
                bgColor: "bg-green-500/10"
              },
              { 
                icon: Award, 
                title: t("home.process.steps.hire"), 
                description: t("home.process.steps.hire_desc"),
                color: "from-amber-500 to-orange-500",
                bgColor: "bg-amber-500/10"
              }
            ].map((step, index) => {
              const IconComponent = step.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  whileHover={{ y: -10 }}
                  className="rounded-3xl border border-slate-200/60 bg-gradient-to-br from-white to-slate-50/50 backdrop-blur-sm p-8 text-center shadow-lg hover:shadow-xl transition-all dark:border-slate-700/60 dark:from-slate-800 dark:to-slate-900/50 relative overflow-hidden group"
                >
                  <div className={`rounded-2xl p-4 w-fit mx-auto mb-6 ${step.bgColor} shadow-lg relative`}>
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-white/30 to-transparent opacity-50"></div>
                    <div className="relative z-10 flex items-center justify-center">
                      <IconComponent className={`h-8 w-8 text-foreground`} />
                    </div>
                  </div>
                  <div className={`text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r ${step.color} mb-3`}>
                    {step.title}
                  </div>
                  <div className="text-sm font-semibold text-foreground/80 dark:text-foreground/70">
                    {step.description}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Categories Section with Modern Card Design */}
      <section className="relative py-16 md:py-24 bg-gradient-to-b from-white to-amber-50/20 dark:from-slate-900 dark:to-amber-900/5">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <motion.div 
            className="absolute top-1/4 left-1/5 w-28 h-28 rounded-full bg-amber-400/10 blur-3xl"
            animate={{
              x: [0, 15, 0],
              opacity: [0.1, 0.15, 0.1],
            }}
            transition={{
              duration: 13,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div 
            className="absolute bottom-1/4 right-1/5 w-24 h-24 rounded-full bg-green-400/10 blur-3xl"
            animate={{
              x: [0, -15, 0],
              opacity: [0.1, 0.15, 0.1],
            }}
            transition={{
              duration: 11,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        </div>
        <div className="container relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="mb-12 text-center"
          >
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600">
              {t("home.categories.title")}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto dark:text-muted-foreground/90">
              {t("home.categories.subtitle")}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Monitor, title: t("home.categories.frontend.title"), desc: t("home.categories.frontend.desc"), color: "blue" },
              { icon: Server, title: t("home.categories.backend.title"), desc: t("home.categories.backend.desc"), color: "purple" },
              { icon: Smartphone, title: t("home.categories.mobile.title"), desc: t("home.categories.mobile.desc"), color: "green" },
              { icon: Database, title: t("home.categories.data_science.title"), desc: t("home.categories.data_science.desc"), color: "amber" },
              { icon: Network, title: t("home.categories.devops.title"), desc: t("home.categories.devops.desc"), color: "blue" },
              { icon: Shield, title: t("home.categories.cyber_security.title"), desc: t("home.categories.cyber_security.desc"), color: "purple" },
              { icon: Cpu, title: t("home.categories.cloud_computing.title"), desc: t("home.categories.cloud_computing.desc"), color: "green" },
              { icon: Cloud, title: t("home.categories.cloud_services.title"), desc: t("home.categories.cloud_services.desc"), color: "amber" }
            ].map((category, index) => {
              const IconComponent = category.icon;
              const colorClasses = {
                blue: "from-blue-500 to-blue-600 bg-blue-500/10 text-blue-600 dark:text-blue-400",
                purple: "from-purple-500 to-purple-600 bg-purple-500/10 text-purple-600 dark:text-purple-400",
                green: "from-green-500 to-green-600 bg-green-500/10 text-green-600 dark:text-green-400",
                amber: "from-amber-500 to-orange-500 bg-amber-500/10 text-amber-600 dark:text-amber-400"
              }[category.color];
              
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  whileHover={{ y: -8, scale: 1.03 }}
                  className="rounded-2xl border border-slate-200/60 bg-white/90 backdrop-blur-sm p-6 text-center shadow-md hover:shadow-lg transition-all dark:border-slate-700/60 dark:bg-slate-800/80 relative overflow-hidden group"
                >
                  <div className={`rounded-xl p-3 w-fit mx-auto mb-4 ${colorClasses.split(' ')[2]} relative`}>
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-white/30 to-transparent opacity-30"></div>
                    <div className="relative z-10 flex items-center justify-center">
                      <IconComponent className={`h-6 w-6 ${colorClasses.split(' ')[0]} ${colorClasses.split(' ')[1]}`} />
                    </div>
                  </div>
                  <div className={`text-xl font-bold bg-gradient-to-r ${colorClasses.split(' ')[0]} ${colorClasses.split(' ')[1]} bg-clip-text text-transparent`}>
                    {category.title}
                  </div>
                  <div className="mt-2 text-sm text-muted-foreground font-medium dark:text-muted-foreground/90">
                    {category.desc}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials with Unique Design */}
      <section className="relative py-16 md:py-24 bg-white dark:bg-slate-900">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-purple-50 to-transparent dark:from-purple-900/10 dark:to-transparent"></div>
          <motion.div 
            className="absolute top-1/3 left-1/4 w-24 h-24 rounded-full bg-purple-400/10 blur-3xl"
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.1, 0.15, 0.1],
            }}
            transition={{
              duration: 11,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div 
            className="absolute bottom-1/3 right-1/3 w-20 h-20 rounded-full bg-pink-400/10 blur-3xl"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.15, 0.1],
            }}
            transition={{
              duration: 9,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        </div>
        
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="mb-12 text-center"
          >
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-rose-500">
              {t("home.testimonials.title")}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto dark:text-muted-foreground/90">
              {t("home.testimonials.subtitle")}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: t("home.testimonials.john_doe.name"),
                role: t("home.testimonials.john_doe.role"),
                quote: t("home.testimonials.john_doe.quote"),
                avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=256&q=80",
                rating: 5
              },
              {
                name: t("home.testimonials.jane_smith.name"),
                role: t("home.testimonials.jane_smith.role"),
                quote: t("home.testimonials.jane_smith.quote"),
                avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=256&q=80",
                rating: 5
              },
              {
                name: t("home.testimonials.jack_wilson.name"),
                role: t("home.testimonials.jack_wilson.role"),
                quote: t("home.testimonials.jack_wilson.quote"),
                avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=256&q=80",
                rating: 4
              }
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -10 }}
                className="rounded-3xl border border-slate-200/60 bg-gradient-to-br from-white to-slate-50/50 backdrop-blur-sm p-6 shadow-lg hover:shadow-xl transition-all dark:border-slate-700/60 dark:from-slate-800 dark:to-slate-900/50 relative overflow-hidden group"
              >
                {/* Decorative quote mark */}
                <div className="absolute top-4 right-4 text-amber-500/10 transform transition-transform duration-300 group-hover:scale-110">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                  </svg>
                </div>
                <div className="flex mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`w-5 h-5 ${i < testimonial.rating ? 'text-amber-500 fill-amber-500' : 'text-gray-300'}`} 
                    />
                  ))}
                </div>
                <div className="text-sm text-muted-foreground font-medium dark:text-muted-foreground/90 mb-6">
                  "{testimonial.quote}"
                </div>
                <div className="flex items-center">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={testimonial.avatar} />
                    <AvatarFallback>{testimonial.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div className="ml-4">
                    <div className="font-bold text-foreground">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground dark:text-muted-foreground/90">
                      {testimonial.role}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section with Unique Layout */}
      <section className="relative py-16 md:py-24 bg-gradient-to-b from-amber-50/20 to-white dark:from-slate-800/20 dark:to-slate-900">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <motion.div 
            className="absolute top-1/4 left-1/5 w-24 h-24 rounded-full bg-cyan-400/10 blur-3xl"
            animate={{
              y: [0, -20, 0],
              opacity: [0.1, 0.15, 0.1],
            }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div 
            className="absolute bottom-1/4 right-1/5 w-32 h-32 rounded-full bg-blue-400/10 blur-3xl"
            animate={{
              y: [0, 20, 0],
              opacity: [0.1, 0.15, 0.1],
            }}
            transition={{
              duration: 14,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        </div>
        <div className="container relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="mb-12 text-center"
          >
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-cyan-500 to-blue-500">
              {t("home.features.title")}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto dark:text-muted-foreground/90">
              {t("home.features.subtitle")}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Code, title: t("home.features.advanced_search.title"), desc: t("home.features.advanced_search.desc"), color: "blue" },
              { icon: Layers, title: t("home.features.job_filtering.title"), desc: t("home.features.job_filtering.desc"), color: "purple" },
              { icon: Terminal, title: t("home.features.online_apply.title"), desc: t("home.features.online_apply.desc"), color: "green" },
              { icon: BarChartIcon, title: t("home.features.track_applications.title"), desc: t("home.features.track_applications.desc"), color: "amber" },
              { icon: Wrench, title: t("home.features.update_info.title"), desc: t("home.features.update_info.desc"), color: "blue" },
              { icon: GitBranch, title: t("home.features.manage_profile.title"), desc: t("home.features.manage_profile.desc"), color: "purple" },
              { icon: FileUp, title: t("home.features.upload_resume.title"), desc: t("home.features.upload_resume.desc"), color: "green" },
              { icon: Sparkles, title: t("home.features.job_recommendations.title"), desc: t("home.features.job_recommendations.desc"), color: "amber" }
            ].map((feature, index) => {
              const IconComponent = feature.icon;
              const colorClasses = {
                blue: "from-blue-500 to-blue-600 bg-blue-500/10",
                purple: "from-purple-500 to-purple-600 bg-purple-500/10",
                green: "from-green-500 to-green-600 bg-green-500/10",
                amber: "from-amber-500 to-orange-500 bg-amber-500/10"
              }[feature.color];
              
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  whileHover={{ y: -5 }}
                  className="rounded-2xl border border-slate-200/60 bg-white/90 backdrop-blur-sm p-6 shadow-sm hover:shadow-md transition-all dark:border-slate-700/60 dark:bg-slate-800/80 relative overflow-hidden group"
                >
                  <div className={`rounded-xl p-3 w-fit mb-4 ${colorClasses.split(' ')[2]} relative`}>
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-white/30 to-transparent opacity-30"></div>
                    <div className="relative z-10 flex items-center justify-center">
                      <IconComponent className={`h-6 w-6 ${colorClasses.split(' ')[0]} ${colorClasses.split(' ')[1]}`} />
                    </div>
                  </div>
                  <div className="font-bold text-lg text-foreground mb-2">
                    {feature.title}
                  </div>
                  <div className="text-sm text-muted-foreground dark:text-muted-foreground/90">
                    {feature.desc}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
            
      {/* Community Chat Section - Enhanced Modal */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.section 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setIsChatOpen(false)}
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.3, type: "spring", damping: 25, stiffness: 300 }}
              className="bg-background rounded-2xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden border border-amber-200/30 dark:border-amber-500/30"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-5 border-b bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-red-500/10 dark:from-amber-500/20 dark:via-orange-500/20 dark:to-red-500/20">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg">
                    <MessageCircle className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{t("home.cta.chat_community")}</h3>
                    <p className="text-xs text-muted-foreground">Kết nối với cộng đồng KC Jobs</p>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => setIsChatOpen(false)}
                  className="rounded-full hover:bg-amber-500/10 transition-all duration-200"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <div className="flex-1 overflow-hidden">
                <ChatBox showLoginPrompt={true} />
              </div>
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>
            
      {/* CTA Section with Unique Design */}
      <section className="relative py-16 md:py-20">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <motion.div 
            className="absolute inset-0 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 dark:from-amber-600 dark:via-orange-600 dark:to-red-600"
            animate={{
              backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"],
            }}
            transition={{
              duration: 30,
              repeat: Infinity,
              ease: "linear"
            }}
          />
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1IiBoZWlnaHQ9IjUiPgo8cmVjdCB3aWR0aD0iNSIgaGVpZ2h0PSI1IiBmaWxsPSIjZmZmIi8+CjxwYXRoIGQ9Ik0wIDVMNSAwWk02IDRMNCA2Wk0tMSAxTDEgLTFaIiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMSIvPgo8L3N2Zz4=')] opacity-10 dark:opacity-5"></div>
          <div className="absolute top-0 left-0 w-full h-full">
            <motion.div 
              className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-white/10 blur-3xl dark:bg-white/5"
              animate={{
                x: [0, 30, 0],
                y: [0, -20, 0],
              }}
              transition={{
                duration: 15,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            <motion.div 
              className="absolute bottom-1/3 right-1/4 w-72 h-72 rounded-full bg-white/10 blur-3xl dark:bg-white/5"
              animate={{
                x: [0, -20, 0],
                y: [0, 30, 0],
              }}
              transition={{
                duration: 18,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            <motion.div 
              className="absolute top-1/2 left-1/2 w-40 h-40 rounded-full bg-amber-300/5 blur-3xl"
              animate={{
                scale: [1, 1.3, 1],
                opacity: [0.05, 0.1, 0.05],
              }}
              transition={{
                duration: 10,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            {/* Floating moving elements in CTA */}
            <motion.div
              className="absolute top-1/3 left-1/5 w-3 h-3 rounded-full bg-white opacity-40"
              animate={{
                y: [0, -60, 0],
                x: [0, 40, 0],
              }}
              transition={{
                duration: 7,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            <motion.div
              className="absolute bottom-1/3 right-1/4 w-4 h-4 rounded-full bg-amber-200 opacity-30"
              animate={{
                y: [0, 80, 0],
                x: [0, -60, 0],
              }}
              transition={{
                duration: 9,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
          </div>
        </div>
        
        <div className="container relative">
          <div className="mx-auto max-w-4xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4 text-slate-900 dark:text-amber-50 drop-shadow-md">
                {t("home.cta.title")}
              </h2>
              <p className="text-base md:text-lg text-slate-900 dark:text-amber-200 max-w-2xl mx-auto mb-8 drop-shadow-md">
                {t("home.cta.subtitle")}
              </p>
              
              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <Button 
                  size="lg" 
                  className="rounded-full bg-white text-amber-600 hover:bg-amber-50 shadow-lg hover:shadow-xl transition-all text-base font-bold px-8 py-5 relative overflow-hidden border border-amber-200 dark:border-amber-300/30"
                  onClick={() => navigate('/auth?tab=signup')}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/30 to-transparent opacity-50"></div>
                  <User className="w-5 h-5 mr-2 relative z-10" />
                  <span className="relative z-10">{t("home.cta.free_account")}</span>
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="rounded-full border-2 border-slate-900 text-slate-900 hover:bg-slate-900/20 shadow-lg hover:shadow-xl transition-all text-base font-bold px-6 py-5 relative overflow-hidden bg-white/30 backdrop-blur-sm dark:bg-white/5 dark:border-white/30 dark:hover:bg-white/10 dark:text-white dark:hover:text-white"
                  onClick={() => navigate('/jobs')}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/30 to-transparent opacity-30"></div>
                  <Briefcase className="w-5 h-5 mr-2 relative z-10" />
                  <span className="relative z-10">{t("home.cta.explore_jobs")}</span>
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
      
      {/* Floating Chat Button with Enhanced Design */}
      {user && token && (
        <motion.div 
          ref={elementRef as React.RefObject<HTMLDivElement>}
          className={`fixed cursor-move rounded-full shadow-2xl z-40 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 hover:from-amber-600 hover:via-orange-600 hover:to-red-600 text-white ${isMobile ? 'p-2' : 'p-2.5'} ${isDragging ? 'ring-4 ring-amber-300/50 scale-110' : ''}`}
          style={{
            left: `${position.x}px`,
            top: `${position.y}px`,
            transition: isDragging ? 'none' : 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow: '0 8px 32px rgba(245, 158, 11, 0.4)'
          }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
        >
          <Button
            className={`rounded-full bg-transparent hover:bg-transparent shadow-none relative ${isMobile ? 'p-1' : 'p-1.5'}`}
            size="icon"
            onClick={() => setIsChatOpen(!isChatOpen)}
            aria-label="Open chat"
          >
            <MessageCircle className={`${isMobile ? 'h-4 w-4' : 'h-5 w-5'}`} />
            {unreadMessages > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className={`absolute bg-red-500 text-white rounded-full flex items-center justify-center font-bold ${isMobile ? 'top-0 right-0 h-3 w-3 text-[7px]' : '-top-1 -right-1 h-4 w-4 text-[9px]'}`}
              >
                {unreadMessages > 9 ? '9+' : unreadMessages}
              </motion.div>
            )}
            {/* Drag handle indicator */}
            <div className={`absolute rounded-full bg-white/40 border border-white/60 ${isMobile ? 'bottom-0 right-0 w-1.5 h-1.5' : '-bottom-0.5 -right-0.5 w-2 h-2'}`}></div>
          </Button>
        </motion.div>
      )}
    </div>
  );
}