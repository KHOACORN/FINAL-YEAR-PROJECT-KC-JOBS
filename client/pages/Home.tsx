import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileUp,
  MapPin,
  Sparkles,
  BadgeCheck,
  Users,
  BookOpen,
  Briefcase,
  Upload,
  X,
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import BrandStrip from "@/components/BrandStrip";
import CourseRecommendationPopup from "@/components/CourseRecommendationPopup";
import SearchBar from "@/components/SearchBar";
import LocationSearchBar from "@/components/LocationSearchBar";
import backgroundImg from '/Images/background.jpg';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Index() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState(""); // Giữ lại để tương thích với location search
  const [location, setLocation] = useState("");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  
  // State for job images from localStorage
  const [jobImages, setJobImages] = useState({
    1: null as string | null,
    2: null as string | null,
    3: null as string | null,
  });

  // State for hero gallery images from localStorage
  const [heroGalleryImages, setHeroGalleryImages] = useState({
    1: null as string | null,
    2: null as string | null,
    3: null as string | null,
  });

  const heroImageRefs = useRef<Record<number, HTMLInputElement | null>>({});

  useEffect(() => {
    // Load images from localStorage on mount
    setJobImages({
      1: localStorage.getItem("jobImage_1"),
      2: localStorage.getItem("jobImage_2"),
      3: localStorage.getItem("jobImage_3"),
    });
    
    // Load hero gallery images from localStorage
    setHeroGalleryImages({
      1: localStorage.getItem("heroGalleryImage_1"),
      2: localStorage.getItem("heroGalleryImage_2"),
      3: localStorage.getItem("heroGalleryImage_3"),
    });
    
    // Initialize sample jobs and candidates data for popular locations
    initializeSampleData();
  }, []);

  const initializeSampleData = () => {
    // Sample jobs data for popular locations
    const sampleJobs = [
      // Hà Nội
      {
        id: '1',
        title: 'Senior Frontend Developer',
        company: 'TechCorp Hà Nội',
        location: 'Hà Nội',
        salary: '25-35 triệu',
        skills: ['React', 'JavaScript', 'CSS']
      },
      {
        id: '2',
        title: 'Data Engineer',
        company: 'Analytics HN',
        location: 'Hà Nội',
        salary: '22-30 triệu',
        skills: ['Python', 'SQL', 'Spark']
      },
      // Hồ Chí Minh
      {
        id: '3',
        title: 'Backend Engineer',
        company: 'Startup HCM',
        location: 'Hồ Chí Minh',
        salary: '20-30 triệu',
        skills: ['Node.js', 'MongoDB', 'AWS']
      },
      {
        id: '4',
        title: 'Product Manager',
        company: 'Fintech SG',
        location: 'Hồ Chí Minh',
        salary: '28-38 triệu',
        skills: ['Agile', 'Product Strategy', 'Analytics']
      },
      // Đà Nẵng
      {
        id: '5',
        title: 'UX/UI Designer',
        company: 'Design Studio Đà Nẵng',
        location: 'Đà Nẵng',
        salary: '18-25 triệu',
        skills: ['Figma', 'Adobe XD', 'Prototyping']
      },
      {
        id: '6',
        title: 'Mobile Developer',
        company: 'AppWorks DN',
        location: 'Đà Nẵng',
        salary: '20-28 triệu',
        skills: ['React Native', 'Flutter', 'iOS', 'Android']
      },
      // Cần Thơ
      {
        id: '7',
        title: 'Data Analyst',
        company: 'Finance Cần Thơ',
        location: 'Cần Thơ',
        salary: '15-22 triệu',
        skills: ['Python', 'SQL', 'Tableau']
      },
      // Hải Phòng
      {
        id: '8',
        title: 'Marketing Manager',
        company: 'E-commerce Hải Phòng',
        location: 'Hải Phòng',
        salary: '20-28 triệu',
        skills: ['SEO', 'Google Ads', 'Social Media']
      }
    ];
    
    // Sample candidates data for popular locations
    const sampleCandidates = [
      // Hà Nội
      {
        id: '101',
        name: 'Nguyễn Văn An',
        title: 'Fullstack Developer',
        location: 'Hà Nội',
        skills: ['React', 'Node.js', 'MongoDB']
      },
      {
        id: '102',
        name: 'Trần Thị Hoa',
        title: 'Data Scientist',
        location: 'Hà Nội',
        skills: ['Python', 'Machine Learning', 'TensorFlow']
      },
      // Hồ Chí Minh
      {
        id: '103',
        name: 'Trần Thị Bình',
        title: 'Product Designer',
        location: 'Hồ Chí Minh',
        skills: ['Figma', 'UI/UX', 'Prototyping']
      },
      {
        id: '104',
        name: 'Lê Văn Nam',
        title: 'DevOps Engineer',
        location: 'Hồ Chí Minh',
        skills: ['Docker', 'Kubernetes', 'AWS']
      },
      // Đà Nẵng
      {
        id: '105',
        name: 'Lê Văn Cường',
        title: 'DevOps Engineer',
        location: 'Đà Nẵng',
        skills: ['Docker', 'Kubernetes', 'AWS']
      },
      {
        id: '106',
        name: 'Phạm Thị Mai',
        title: 'Frontend Developer',
        location: 'Đà Nẵng',
        skills: ['Vue.js', 'CSS', 'Tailwind']
      },
      // Cần Thơ
      {
        id: '107',
        name: 'Phạm Thị Dung',
        title: 'Data Scientist',
        location: 'Cần Thơ',
        skills: ['Python', 'Machine Learning', 'TensorFlow']
      },
      // Hải Phòng
      {
        id: '108',
        name: 'Hoàng Văn Em',
        title: 'Digital Marketer',
        location: 'Hải Phòng',
        skills: ['Facebook Ads', 'Google Analytics', 'Content Marketing']
      }
    ];
    
    // Store in localStorage if not already exists
    if (!localStorage.getItem('sampleJobs')) {
      localStorage.setItem('sampleJobs', JSON.stringify(sampleJobs));
      console.log('Sample jobs initialized:', sampleJobs);
    }
    
    if (!localStorage.getItem('sampleCandidates')) {
      localStorage.setItem('sampleCandidates', JSON.stringify(sampleCandidates));
      console.log('Sample candidates initialized:', sampleCandidates);
    }
    
    console.log('Sample jobs from localStorage:', localStorage.getItem('sampleJobs'));
    console.log('Sample candidates from localStorage:', localStorage.getItem('sampleCandidates'));
  };

  useEffect(() => {
    // Initialize sample jobs and candidates data for popular locations
    initializeSampleData();
  }, []);

  const onSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    // SearchBar sẽ xử lý tìm kiếm công việc, ở đây chỉ xử lý location
    if (location) {
      navigate(`/jobs?l=${encodeURIComponent(location)}`);
    }
  };

  const onUpload = () => fileRef.current?.click();

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Demo only: In a real app we would upload and analyze CV
    toast.success(t("file.upload_success", { fileName: file.name }));
  };

  const CompanyLogo = ({ jobId, company }: { jobId: number; company: string }) => {
    // Load company image from localStorage using company name as key
    const [companyImage, setCompanyImage] = useState<string | null>(null);
    
    useEffect(() => {
      // Use company name as the key for localStorage since it's static
      const storedImage = localStorage.getItem(`companyImage_${company}`);
      if (storedImage) {
        setCompanyImage(storedImage);
      }
    }, [company]);

    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        if (file.size > 2 * 1024 * 1024) { // 2MB limit
          toast.error("Kích thước file không được vượt quá 2MB!");
          return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result as string;
          // Update state
          setCompanyImage(result);
          // Save to localStorage using company name as key
          localStorage.setItem(`companyImage_${company}`, result);
          toast.success(`Ảnh đã được cập nhật cho ${company}!`);
        };
        reader.readAsDataURL(file);
      }
    };

    const removeImage = () => {
      setCompanyImage(null);
      // Remove from localStorage using company name as key
      localStorage.removeItem(`companyImage_${company}`);
      toast.success(`Ảnh đã được xóa khỏi ${company}!`);
    };

    return (
      <div className="relative group">
        <Avatar className="h-12 w-12 cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all border border-slate-200/50 dark:border-slate-700">
          <AvatarImage src={companyImage || undefined} alt={`${company} logo`} />
          <AvatarFallback className="bg-primary/10 text-primary font-semibold border border-slate-200/50 dark:border-slate-700">
            {company.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        
        {/* Upload button - appears on hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <label 
            className="cursor-pointer bg-black/50 rounded-full p-1"
            aria-label={`Upload image for ${company}`}
          >
            <Upload className="h-4 w-4 text-white" />
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
              aria-label={`Upload image for ${company}`}
            />
          </label>
        </div>
      </div>
    );
  };

  const handleHeroImageUpload = (imageId: number, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Kích thước file không được vượt quá 5MB!");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setHeroGalleryImages(prev => ({
          ...prev,
          [imageId]: result
        }));
        localStorage.setItem(`heroGalleryImage_${imageId}`, result);
        toast.success(`Ảnh ${imageId} đã được cập nhật!`);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeHeroImage = (imageId: number) => {
    setHeroGalleryImages(prev => ({
      ...prev,
      [imageId]: null
    }));
    localStorage.removeItem(`heroGalleryImage_${imageId}`);
    toast.success(`Ảnh ${imageId} đã được xóa!`);
  };

  const HeroGalleryImage = ({ imageId, isFullWidth = false }: { imageId: number; isFullWidth?: boolean }) => {
    const image = heroGalleryImages[imageId as keyof typeof heroGalleryImages];
    
    // Get sample data for this image
    let sampleJobs = [];
    let sampleCandidates = [];
    
    try {
      const jobsData = localStorage.getItem('sampleJobs');
      const candidatesData = localStorage.getItem('sampleCandidates');
      
      sampleJobs = jobsData ? JSON.parse(jobsData) : [];
      sampleCandidates = candidatesData ? JSON.parse(candidatesData) : [];
      
      console.log(`Image ${imageId} - Jobs data:`, jobsData);
      console.log(`Image ${imageId} - Candidates data:`, candidatesData);
    } catch (error) {
      console.error('Error parsing sample data:', error);
      sampleJobs = [];
      sampleCandidates = [];
    }
    
    // Assign location based on imageId
    const locations = ['Hà Nội', 'Hồ Chí Minh', 'Đà Nẵng', 'Cần Thơ', 'Hải Phòng'];
    const locationIndex = (imageId - 1) % locations.length;
    const location = locations[locationIndex];
    
    console.log(`Image ${imageId} - Location:`, location);
    
    // Filter jobs and candidates for this location
    const jobsForLocation = sampleJobs.filter((job: any) => job.location === location);
    const candidatesForLocation = sampleCandidates.filter((candidate: any) => candidate.location === location);
    
    console.log(`Image ${imageId} - Jobs for location:`, jobsForLocation);
    console.log(`Image ${imageId} - Candidates for location:`, candidatesForLocation);
    
    return (
      <motion.div
        whileHover={{ y: -8 }}
        className={`rounded-2xl border border-slate-200/50 bg-white/80 backdrop-blur-sm overflow-hidden ${isFullWidth ? "col-span-2" : ""} group relative shadow-xl hover:shadow-2xl transition-all duration-300 dark:border-slate-700 dark:bg-slate-50/5`}
      >
        {image ? (
          <div className="relative h-48 overflow-hidden">
            <motion.img
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.3 }}
              src={image}
              alt={`Hero gallery image ${imageId}`}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <button
              onClick={() => removeHeroImage(imageId)}
              className="absolute -top-3 -right-3 bg-red-500 rounded-full p-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 transform hover:scale-110"
              title={`Remove image ${imageId}`}
              aria-label={`Remove image ${imageId}`}
            >
              <X size={18} className="text-white" />
            </button>
          </div>
        ) : (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => heroImageRefs.current[imageId]?.click()}
            className="w-full h-48 flex items-center justify-center bg-gradient-to-br from-blue-500/10 via-slate-100/10 to-purple-500/10 hover:from-blue-500/20 hover:via-slate-100/20 hover:to-purple-500/20 transition-all cursor-pointer border border-dashed border-slate-300 hover:border-slate-400 dark:border-slate-600 dark:hover:border-slate-500 rounded-xl"
            title={`Upload image ${imageId}`}
            aria-label={`Upload image ${imageId}`}
          >
            <div className="text-center p-4">
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <Upload size={28} className="text-blue-500 mx-auto mb-3" />
              </motion.div>
              <h3 className="text-lg font-bold text-foreground mb-2">{location}</h3>
              <div className="text-sm text-muted-foreground space-y-1">
                <p className="font-medium">{jobsForLocation.length} việc làm</p>
                <p className="font-medium">{candidatesForLocation.length} ứng viên</p>
              </div>
              <p className="text-xs text-slate-400 mt-3">Click để upload ảnh</p>
            </div>
          </motion.button>
        )}
        <input
          ref={(el) => {
            if (el) heroImageRefs.current[imageId] = el;
          }}
          type="file"
          accept="image/*"
          onChange={(e) => handleHeroImageUpload(imageId, e)}
          className="hidden"
          aria-label={`File input for hero image ${imageId}`}
        />
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative">
        {/* Background với overlay gradient cho dark/light mode */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          {/* Background Image */}
            <img
             src="/Images/background.jpg"
             alt="Workspace background"
             className="h-full w-full object-cover opacity-20"
            />
      
          {/* Gradient overlay - Enhanced for better contrast */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/90 via-white/80 to-white/90 dark:from-background/90 dark:via-background/80 dark:to-background/90" />
          
          {/* Decorative gradient blob - More vibrant */}
          <div className="pointer-events-none absolute -top-40 left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-br from-primary/30 via-accent/30 to-transparent blur-3xl" />
        </div>

        <div className="container relative z-10 py-20 md:py-32">
          <div className="grid items-start gap-12 md:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              {/* Top Decorative Banner */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
                className="mb-6 inline-flex items-center gap-3 bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-400/40 rounded-full px-5 py-3 shadow-sm"
              >
                <motion.div
                  animate={{ rotate: [0, 15, 0, -15, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                >
                  <span className="text-2xl">🚀</span>
                </motion.div>
                <span className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">
                  Tìm việc làm của bạn ngay hôm nay
                </span>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm text-muted-foreground bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-sm"
              >
                <Sparkles className="h-4 w-4 text-accent animate-pulse" /> Premium
                {t("hero.tagline")}
              </motion.div>
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="mt-6 text-4xl font-extrabold leading-tight tracking-tight md:text-6xl bg-clip-text text-transparent bg-gradient-to-r from-foreground via-foreground/95 to-foreground/80 dark:from-foreground dark:via-foreground/90 dark:to-foreground/70"
              >
                {t("hero.title")}
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="mt-6 text-lg text-muted-foreground max-w-lg dark:text-muted-foreground/90"
              >
                {t("hero.subtitle")}
              </motion.p>

              <motion.form
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                onSubmit={onSearch}
                className="mt-10 rounded-2xl border border-slate-200/70 bg-card/90 p-3 shadow-lg backdrop-blur-sm dark:border-slate-700/70 dark:bg-card/80"
              >
                <div className="grid gap-3 md:grid-cols-[1fr_240px_auto] md:items-center">
                  <div className="flex items-center gap-3 rounded-xl bg-background px-4 py-3 shadow-inner dark:bg-background/80">
                    <SearchBar />
                  </div>
                  <div className="relative flex items-center gap-3 rounded-xl bg-background px-4 py-3 shadow-inner dark:bg-background/80">
                    <MapPin className="h-5 w-5 text-muted-foreground" />
                    <LocationSearchBar location={location} setLocation={setLocation} />
                  </div>
                  <Button type="submit" size="lg" className="h-12 md:h-14 bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 glass-button">
                    {t("hero.search")}
                  </Button>
                </div>
              </motion.form>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="mt-6 flex flex-wrap items-center gap-4 text-sm text-muted-foreground"
              >
                <BadgeCheck className="h-5 w-5 text-accent" /> Verified
                {t("hero.benefit1")}
                <BadgeCheck className="h-5 w-5 text-accent" /> Secure
                {t("hero.benefit2")}
                <BadgeCheck className="h-5 w-5 text-accent" /> Fast matching
                {t("hero.benefit3")}
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.7 }}
                className="mt-8 flex flex-wrap items-center gap-4"
              >
                <Button 
                  onClick={onUpload} 
                  variant="outline" 
                  size="lg" 
                  className="gap-3 px-6 py-3 border-2 hover:shadow-lg transition-all duration-300 glass-button"
                  title={t("action.uploadCV")}
                  aria-label={t("action.uploadCV")}
                >
                  <FileUp className="h-5 w-5" /> {t("action.uploadCV")}
                </Button>
                <span className="text-muted-foreground">{t("hero.or")}</span>
                <Button 
                  variant="ghost" 
                  size="lg" 
                  className="text-primary font-semibold hover:bg-primary/10 glass-button" 
                  onClick={() => navigate("/jobs")}
                  title={t("hero.browse_jobs")}
                  aria-label={t("hero.browse_jobs")}
                >
                  {t("hero.browse_jobs")}
                </Button>
              </motion.div>

              {/* Testimonials Section */}
              <div className="space-y-4 mt-10">
                <h3 className="text-base font-bold text-muted-foreground uppercase tracking-wider">Trusted by thousands</h3>
                <div className="space-y-3">
                  {[
                    { name: "Nguyễn Minh", role: "Product Designer", text: "Tìm được việc làm dream job chỉ trong 2 tuần!" },
                    { name: "Trần Hà", role: "Backend Engineer", text: "Platform rất dễ sử dụng, matching tuyệt vời!" },
                    { name: "Lê Anh", role: "Marketing Manager", text: "Best recruitment platform I've ever used!" },
                  ].map((testimonial, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: idx * 0.1 }}
                      className="flex gap-3 rounded-lg border border-slate-200/30 bg-slate-50/70 backdrop-blur-sm p-3 dark:border-slate-700/30 dark:bg-slate-800/50"
                    >
                      <div className="text-lg">⭐</div>
                      <div className="flex-1">
                        <p className="text-xs text-slate-600 line-clamp-2 dark:text-slate-300">{testimonial.text}</p>
                        <p className="text-xs font-medium text-slate-500 mt-1 dark:text-slate-400">{testimonial.name} • {testimonial.role}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative hidden md:block z-10"
            >
              <div className="relative mx-auto w-full max-w-lg">
                {/* Job Cards Container - Enhanced colors */}
                <motion.div 
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="rounded-3xl border border-slate-200/40 bg-gradient-to-br from-white/80 via-white/60 to-white/80 backdrop-blur-xl p-6 shadow-2xl relative z-20 dark:from-slate-800/80 dark:via-slate-800/60 dark:to-slate-800/80 dark:border-slate-700/40"
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    {/* Card 1 */}
                    <motion.div
                      whileHover={{ y: -6, scale: 1.02 }}
                      className="rounded-2xl border border-slate-200/40 bg-white/70 backdrop-blur-sm p-5 hover:bg-white/90 transition-all duration-300 shadow-md hover:shadow-lg dark:border-slate-700/40 dark:bg-slate-800/70 dark:hover:bg-slate-800/90"
                    >
                      <div className="flex items-center gap-3">
                        <CompanyLogo jobId={1} company="Lux Studio" />
                        <div>
                          <p className="text-base font-bold text-foreground dark:text-foreground/90">
                            Senior UI/UX Designer
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 dark:text-muted-foreground/80">
                            Lux Studio • HCMC
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="rounded-full bg-primary/15 text-primary px-3 py-1 text-xs font-semibold dark:bg-primary/20">
                          Figma
                        </span>
                        <span className="rounded-full bg-accent/15 text-accent px-3 py-1 text-xs font-semibold dark:bg-accent/20">
                          Motion
                        </span>
                      </div>
                      <div className="mt-3 text-sm font-bold text-primary dark:text-primary/90">
                        $1,200 - $1,800
                      </div>
                    </motion.div>

                    {/* Card 2 */}
                    <motion.div
                      whileHover={{ y: -6, scale: 1.02 }}
                      className="rounded-2xl border border-slate-200/40 bg-white/70 backdrop-blur-sm p-5 hover:bg-white/90 transition-all duration-300 shadow-md hover:shadow-lg dark:border-slate-700/40 dark:bg-slate-800/70 dark:hover:bg-slate-800/90"
                    >
                      <div className="flex items-center gap-3">
                        <CompanyLogo jobId={2} company="FinTech" />
                        <div>
                          <p className="text-base font-bold text-foreground dark:text-foreground/90">
                            Senior Backend Engineer
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 dark:text-muted-foreground/80">
                            FinTech • Ha Noi
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="rounded-full bg-primary/15 text-primary px-3 py-1 text-xs font-semibold dark:bg-primary/20">
                          Node.js
                        </span>
                        <span className="rounded-full bg-accent/15 text-accent px-3 py-1 text-xs font-semibold dark:bg-accent/20">
                          PostgreSQL
                        </span>
                      </div>
                      <div className="mt-3 text-sm font-bold text-primary dark:text-primary/90">
                        $1,500 - $2,200
                      </div>
                    </motion.div>

                    {/* Card 3 - Full Width */}
                    <motion.div
                      whileHover={{ y: -6, scale: 1.01 }}
                      className="col-span-2 rounded-2xl border border-slate-200/40 bg-white/70 backdrop-blur-sm p-5 hover:bg-white/90 transition-all duration-300 shadow-md hover:shadow-lg dark:border-slate-700/40 dark:bg-slate-800/70 dark:hover:bg-slate-800/90"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <CompanyLogo jobId={3} company="Luxury Brand" />
                          <div>
                            <p className="text-base font-bold text-foreground dark:text-foreground/90">
                              Head of Marketing
                            </p>
                            <p className="text-xs text-muted-foreground mt-1 dark:text-muted-foreground/80">
                              Luxury Brand • Da Nang
                            </p>
                          </div>
                        </div>
                        <Button 
                          size="sm" 
                          className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 shadow-md hover:shadow-lg glass-button"
                          title="Apply for this job"
                          aria-label="Apply for Head of Marketing job"
                        >
                          Apply
                        </Button>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="rounded-full bg-primary/15 text-primary px-3 py-1 text-xs font-semibold dark:bg-primary/20">
                          Strategy
                        </span>
                        <span className="rounded-full bg-accent/15 text-accent px-3 py-1 text-xs font-semibold dark:bg-accent/20">
                          Branding
                        </span>
                        <span className="rounded-full bg-secondary/15 text-secondary-foreground px-3 py-1 text-xs font-semibold dark:bg-secondary/20 dark:text-secondary-foreground/90">
                          Analytics
                        </span>
                      </div>
                      <div className="mt-3 text-sm font-bold text-primary dark:text-primary/90">
                        $2,000 - $3,000
                      </div>
                    </motion.div>
                  </div>
                </motion.div>

                {/* Image Gallery Section */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="mt-6 relative z-20"
                >
                  <div className="rounded-2xl border border-slate-200/40 bg-gradient-to-br from-slate-50/80 via-slate-100/60 to-slate-50/80 backdrop-blur-xl p-6 shadow-2xl dark:from-slate-800/80 dark:via-slate-800/60 dark:to-slate-800/80 dark:border-slate-700/40">
                    <div className="grid gap-4 sm:grid-cols-2">
                      {/* Image 1 */}
                      <HeroGalleryImage imageId={1} />

                      {/* Image 2 */}
                      <HeroGalleryImage imageId={2} />

                      {/* Image 3 - Full Width */}
                      <HeroGalleryImage imageId={3} isFullWidth={true} />
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats & Process Section */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="pointer-events-none absolute top-1/2 left-1/4 h-[300px] w-[300px] rounded-full bg-blue-500/5 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 right-1/4 h-[400px] w-[400px] rounded-full bg-purple-500/5 blur-3xl" />
        </div>

        <div className="container">
          {/* Stats Grid */}
          <div className="mb-16 grid grid-cols-1 gap-6 md:grid-cols-4">
            {[
              { label: "Active Jobs", value: "10,000+", icon: "💼" },
              { label: "Job Seekers", value: "50,000+", icon: "👥" },
              { label: "Success Rate", value: "95%", icon: "⭐" },
              { label: "Companies", value: "500+", icon: "🏢" },
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="rounded-2xl border border-slate-200/60 bg-white/90 backdrop-blur-sm p-6 text-center hover:border-slate-200/80 transition-all hover:shadow-lg dark:border-slate-700/60 dark:bg-slate-800/80"
              >
                <div className="text-4xl mb-3">{stat.icon}</div>
                <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-500 dark:from-blue-400 dark:to-purple-400">
                  {stat.value}
                </div>
                <div className="mt-2 text-sm text-muted-foreground font-medium dark:text-muted-foreground/90">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Process Steps */}
          <div className="mx-auto max-w-5xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="mb-16 text-center"
            >
              <h2 className="text-4xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80 dark:from-foreground dark:to-foreground/70">
                Bắt đầu trong 4 bước đơn giản
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto dark:text-muted-foreground/90">
                Quy trình nhanh chóng và dễ dàng để tìm công việc mơ ước của bạn
              </p>
            </motion.div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
              {[
                { step: "01", title: "Upload CV", desc: "Tải lên CV của bạn", icon: "📄" },
                { step: "02", title: "Browse Jobs", desc: "Khám phá công việc phù hợp", icon: "🔍" },
                { step: "03", title: "Apply", desc: "Ứng tuyển chỉ với 1 click", icon: "✍️" },
                { step: "04", title: "Get Hired", desc: "Nhận được công việc mơ ước", icon: "🎉" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: idx * 0.12 }}
                  className="relative"
                >
                  {/* Connector Line */}
                  {idx < 3 && (
                    <div className="hidden md:block absolute top-12 left-[60%] w-[calc(100%-60%-20px)] h-1 bg-gradient-to-r from-blue-400/40 to-purple-400/40 dark:from-blue-500/30 dark:to-purple-500/30" />
                  )}

                  <div className="rounded-3xl border border-slate-200/60 bg-white/90 backdrop-blur-sm p-6 h-full hover:border-slate-200/80 hover:shadow-xl transition-all hover:translate-y-[-4px] dark:border-slate-700/60 dark:bg-slate-800/80">
                    {/* Step Number */}
                    <div className="mb-4 inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-500 shadow-lg transition-all duration-300 transform hover:scale-110">
                      <span className="text-sm font-bold text-white">{item.step}</span>
                    </div>

                    {/* Icon */}
                    <div className="text-4xl mb-4">{item.icon}</div>

                    {/* Content */}
                    <h3 className="text-lg font-semibold text-foreground mb-2 dark:text-foreground/90">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground dark:text-muted-foreground/90">
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* CTA Button */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              viewport={{ once: true }}
              className="mt-16 flex flex-col sm:flex-row justify-center gap-4"
            >
              <Button
                size="lg"
                className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 hover:opacity-90 gap-3 px-8 py-6 rounded-2xl transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl text-base font-bold glass-button"
              >
                Bắt đầu ngay
                <motion.div
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <span>→</span>
                </motion.div>
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate("/jobs")}
                className="rounded-2xl px-8 py-6 border-2 text-base font-bold transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl glass-button"
              >
                Khám phá công việc
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Upgrades */}
      <section className="container py-20 md:py-28">
        <div className="mx-auto max-w-3xl text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-4xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80 dark:from-foreground dark:to-foreground/70"
          >
            {t("section.why.title")}
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            viewport={{ once: true }}
            className="text-lg text-muted-foreground max-w-2xl mx-auto dark:text-muted-foreground/90"
          >
            {t("section.why.subtitle")}
          </motion.p>
        </div>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {[
            { 
              title: t("feat.courses.title"), 
              desc: t("feat.courses.desc"), 
              icon: <BookOpen className="h-8 w-8" />,
              color: "from-blue-500 to-cyan-500"
            },
            { 
              title: t("feat.talent.title"), 
              desc: t("feat.talent.desc"), 
              icon: <Users className="h-8 w-8" />,
              color: "from-purple-500 to-pink-500"
            },
            { 
              title: t("feat.match.title"), 
              desc: t("feat.match.desc"), 
              icon: <Briefcase className="h-8 w-8" />,
              color: "from-amber-500 to-orange-500"
            },
          ].map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -8 }}
              className="rounded-3xl border border-slate-200/60 bg-white/90 p-7 shadow-lg dark:border-slate-700/60 dark:bg-slate-800/80 transition-all duration-300 hover:shadow-2xl"
            >
              <div className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${item.color} text-background shadow-lg transition-all duration-300 transform hover:scale-110 mb-6`}>
                {item.icon}
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3 dark:text-foreground/90">
                {item.title}
              </h3>
              <p className="text-base text-muted-foreground dark:text-muted-foreground/90">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-20">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="pointer-events-none absolute -bottom-40 left-1/2 h-[600px] w-[1000px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-primary/40 via-accent/40 to-transparent blur-3xl" />
        </div>
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="overflow-hidden rounded-3xl border bg-gradient-to-br from-primary to-accent p-10 text-background shadow-2xl md:p-16"
          >
            <div className="grid items-center gap-10 md:grid-cols-2">
              <div>
                <h3 className="text-3xl md:text-4xl font-extrabold mb-4">
                  {t("cta.title")}
                </h3>
                <p className="text-lg md:text-xl text-background/90 max-w-lg">
                  {t("cta.subtitle")}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 md:justify-end">
                <Button
                  variant="secondary"
                  size="lg"
                  className="text-foreground font-bold px-8 py-6 rounded-2xl hover:shadow-xl transition-all"
                  onClick={() => navigate("/jobs")}
                  title={t("cta.explore")}
                  aria-label={t("cta.explore")}
                >
                  {t("cta.explore")}
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="bg-background text-foreground font-bold px-8 py-6 rounded-2xl hover:shadow-xl transition-all"
                  onClick={() => navigate("/post-job")}
                  title={t("cta.post")}
                  aria-label={t("cta.post")}
                >
                  {t("cta.post")}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
      <CourseRecommendationPopup />
    </div>
  );
}