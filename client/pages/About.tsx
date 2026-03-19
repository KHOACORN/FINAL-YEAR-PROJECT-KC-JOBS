import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { 
  Lightbulb, 
  Users, 
  Target, 
  Zap, 
  Heart, 
  Award,
  Code,
  Database,
  Cloud,
  Smartphone,
  Shield,
  BarChart,
  Cpu,
  Server,
  X,
  Camera,
  Upload,
  Link as LinkIcon
} from "lucide-react";
import { Link } from "react-router-dom";
import BarChartComponent from "@/components/BarChart";
import { useState, useEffect, useRef, useCallback } from "react";
import { toast } from "sonner";

export default function About() {
  const { t } = useTranslation();
  
  // Array of 15 vibrant color combinations for text gradient effect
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
  
  // State for color cycling effect
  const [currentColorIndex, setCurrentColorIndex] = useState(0);
  
  // Cycle through colors smoothly
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentColorIndex(prevIndex => (prevIndex + 1) % colorCombinations.length);
    }, 2000); // Change color every 2 seconds
    
    return () => clearInterval(interval);
  }, []);
  
  // State for job images (now stores URLs instead of base64 data)
  const [jobImages, setJobImages] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem('aboutJobImages');
    return saved ? JSON.parse(saved) : {};
  });
  
  // State for URL input modals
  const [showUrlModal, setShowUrlModal] = useState(false);
  const [currentJobKey, setCurrentJobKey] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  
  // Refs for file inputs
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  
  // Ref for URL input
  const urlInputRef = useRef<HTMLInputElement>(null);

  // Save job images to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('aboutJobImages', JSON.stringify(jobImages));
    } catch (error) {
      console.error('Failed to save images to localStorage:', error);
      toast.error('Không thể lưu ảnh do vượt quá dung lượng cho phép!');
    }
  }, [jobImages]);

  // Handle image upload for a specific job
  const handleImageUpload = (jobKey: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size
      if (file.size > 4 * 1024 * 1024) { // 4MB limit
        toast.error("Kích thước file quá lớn! Vui lòng chọn ảnh nhỏ hơn 4MB.");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setJobImages(prev => ({
          ...prev,
          [jobKey]: result
        }));
        toast.success(`Ảnh cho ${jobKey} đã được cập nhật!`);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle URL input submission
  const handleUrlSubmit = () => {
    if (!imageUrl.trim()) {
      toast.error("Vui lòng nhập URL hợp lệ!");
      return;
    }
    
    // Simple URL validation
    try {
      new URL(imageUrl);
    } catch (e) {
      toast.error("URL không hợp lệ!");
      return;
    }
    
    // Validate image extension
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    const lowerImageUrl = imageUrl.toLowerCase();
    const isValidImage = imageExtensions.some(ext => lowerImageUrl.includes(ext));
    
    if (!isValidImage) {
      toast.error("URL phải trỏ đến một tệp hình ảnh (jpg, png, gif, webp)!");
      return;
    }
    
    setJobImages(prev => ({
      ...prev,
      [currentJobKey]: imageUrl
    }));
    
    toast.success(`Ảnh cho ${currentJobKey} đã được cập nhật từ URL!`);
    setShowUrlModal(false);
    setImageUrl('');
  };

  // Remove image for a specific job
  const removeImage = (jobKey: string) => {
    setJobImages(prev => {
      const newImages = { ...prev };
      delete newImages[jobKey];
      return newImages;
    });
    toast.success(`Ảnh cho ${jobKey} đã được xóa!`);
  };

  // Create a ref setter function for a specific job key
  const setFileInputRef = useCallback((jobKey: string) => {
    return (element: HTMLInputElement | null) => {
      if (element) {
        fileInputRefs.current[jobKey] = element;
      }
    };
  }, []);

  // Trigger file input click for a specific job
  const triggerFileInput = (jobKey: string) => {
    const fileInput = fileInputRefs.current[jobKey];
    if (fileInput) {
      fileInput.click();
    } else {
      console.error(`File input not found for job key: ${jobKey}`);
      toast.error(`Không thể mở hộp thoại tải lên cho ${jobKey}`);
    }
  };

  // Open URL modal for a specific job
  const openUrlModal = (jobKey: string) => {
    setCurrentJobKey(jobKey);
    setShowUrlModal(true);
  };

  // Features data with images
  const features = [
    {
      icon: <Lightbulb className="h-8 w-8" />,
      title: t("about.features_list.technology.title"),
      description: t("about.features_list.technology.description"),
      color: "from-blue-500 to-cyan-500",
      image: "/Images/feature-tech.jpg"
    },
    {
      icon: <Users className="h-8 w-8" />,
      title: t("about.features_list.community.title"),
      description: t("about.features_list.community.description"),
      color: "from-purple-500 to-pink-500",
      image: "/Images/feature-community.jpg"
    },
    {
      icon: <Target className="h-8 w-8" />,
      title: t("about.features_list.future.title"),
      description: t("about.features_list.future.description"),
      color: "from-amber-500 to-orange-500",
      image: "/Images/feature-future.jpg"
    },
    {
      icon: <Zap className="h-8 w-8" />,
      title: t("about.features_list.speed.title"),
      description: t("about.features_list.speed.description"),
      color: "from-emerald-500 to-teal-500",
      image: "/Images/feature-speed.jpg"
    }
  ];

  // Values data with images
  const values = [
    {
      icon: <Heart className="h-6 w-6" />,
      title: t("about.values_list.dedication.title"),
      description: t("about.values_list.dedication.description"),
      image: "/Images/value-dedication.jpg"
    },
    {
      icon: <Award className="h-6 w-6" />,
      title: t("about.values_list.professionalism.title"),
      description: t("about.values_list.professionalism.description"),
      image: "/Images/value-professionalism.jpg"
    },
    {
      icon: <Target className="h-6 w-6" />,
      title: t("about.values_list.innovation.title"),
      description: t("about.values_list.innovation.description"),
      image: "/Images/value-innovation.jpg"
    },
    {
      icon: <Users className="h-6 w-6" />,
      title: t("about.values_list.collaboration.title"),
      description: t("about.values_list.collaboration.description"),
      image: "/Images/value-collaboration.jpg"
    }
  ];

  // Technologies data with images
  const technologies = [
    { name: "React", icon: <Code className="h-6 w-6" />, image: "/Images/tech-react.jpg" },
    { name: "Node.js", icon: <Server className="h-6 w-6" />, image: "/Images/tech-nodejs.jpg" },
    { name: "MongoDB", icon: <Database className="h-6 w-6" />, image: "/Images/tech-mongodb.jpg" },
    { name: "AWS", icon: <Cloud className="h-6 w-6" />, image: "/Images/tech-aws.jpg" },
    { name: "React Native", icon: <Smartphone className="h-6 w-6" />, image: "/Images/tech-reactnative.jpg" },
    { name: "Cybersecurity", icon: <Shield className="h-6 w-6" />, image: "/Images/tech-security.jpg" },
    { name: "Analytics", icon: <div className="h-6 w-6"><BarChart /></div>, image: "/Images/tech-analytics.jpg" },
    { name: "AI/ML", icon: <Cpu className="h-6 w-6" />, image: "/Images/tech-aiml.jpg" }
  ];

  // Job data with keys for image handling
  const jobData = [
    { 
      key: "frontend", 
      gradient: "from-blue-500 to-cyan-500", 
      icon: <Code className="h-12 w-12 text-white" />, 
      title: "Frontend Developer", 
      skills: "React, Vue.js" 
    },
    { 
      key: "backend", 
      gradient: "from-purple-500 to-pink-500", 
      icon: <Server className="h-12 w-12 text-white" />, 
      title: "Backend Engineer", 
      skills: "Node.js, Python" 
    },
    { 
      key: "mobile", 
      gradient: "from-amber-500 to-orange-500", 
      icon: <Smartphone className="h-12 w-12 text-white" />, 
      title: "Mobile Developer", 
      skills: "React Native, Flutter" 
    },
    { 
      key: "data", 
      gradient: "from-emerald-500 to-teal-500", 
      icon: <Database className="h-12 w-12 text-white" />, 
      title: "Data Scientist", 
      skills: "Python, Machine Learning" 
    }
  ];

  return (
    <div className="min-h-screen bg-transparent">
      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/5 to-transparent" />
          <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-primary/5 to-transparent" />
          <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-blue-500/10 blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-purple-500/10 blur-3xl" />
        </div>
        
        <div className="container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-normal mb-6 leading-snug">
                <span className={`bg-clip-text text-transparent bg-gradient-to-r ${colorCombinations[currentColorIndex]} transition-all duration-700 ease-out`} dangerouslySetInnerHTML={{ __html: t("about.title").replace('KC JOBS', '<span class="whitespace-nowrap">KC JOBS</span>') }} />
              </h1>
              <p className="text-xl text-muted-foreground mb-8 max-w-2xl">
                {t("about.hero.subtitle")}
              </p>
              <div className="flex flex-wrap gap-4">
                <Button 
                  size="lg" 
                  className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 px-8 py-6 text-base font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-white" 
                  asChild
                >
                  <Link to="/jobs">{t("about.cta_find_jobs")}</Link>
                </Button>
                <Button 
                  size="lg" 
                  className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 px-8 py-6 text-base font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-white" 
                  asChild
                >
                  <Link to="/contact">{t("nav.contact")}</Link>
                </Button>
              </div>
              
              {/* Statistics Section */}
              <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                  className="bg-white/80 dark:bg-slate-800/80 rounded-2xl p-4 text-center border border-slate-200/50 dark:border-slate-700/50 backdrop-blur-sm"
                >
                  <div className="text-2xl font-bold text-primary">15K+</div>
                  <div className="text-sm text-muted-foreground mt-1">{t("section.stats.active_jobs")}</div>
                </motion.div>
                
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="bg-white/80 dark:bg-slate-800/80 rounded-2xl p-4 text-center border border-slate-200/50 dark:border-slate-700/50 backdrop-blur-sm"
                >
                  <div className="text-2xl font-bold text-primary">120K+</div>
                  <div className="text-sm text-muted-foreground mt-1">{t("section.stats.job_seekers")}</div>
                </motion.div>
                
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                  className="bg-white/80 dark:bg-slate-800/80 rounded-2xl p-4 text-center border border-slate-200/50 dark:border-slate-700/50 backdrop-blur-sm"
                >
                  <div className="text-2xl font-bold text-primary">5K+</div>
                  <div className="text-sm text-muted-foreground mt-1">{t("section.stats.companies")}</div>
                </motion.div>
                
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.6 }}
                  className="bg-white/80 dark:bg-slate-800/80 rounded-2xl p-4 text-center border border-slate-200/50 dark:border-slate-700/50 backdrop-blur-sm"
                >
                  <div className="text-2xl font-bold text-primary">98%</div>
                  <div className="text-sm text-muted-foreground mt-1">{t("section.stats.success_rate")}</div>
                </motion.div>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="relative rounded-3xl overflow-hidden border border-slate-200/50 bg-gradient-to-br from-white/80 to-white/50 backdrop-blur-xl p-8 shadow-2xl dark:from-slate-800/80 dark:to-slate-800/50 dark:border-slate-700/50">
                <div className="grid grid-cols-2 gap-4">
                  {/* Job Cards with Image Upload */}
                  {jobData.map((job, index) => (
                    <motion.div 
                      key={job.key}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.1 * index }}
                      whileHover={{ y: -5 }}
                      className="rounded-2xl overflow-hidden border border-slate-200/50 dark:border-slate-700/50 shadow-md hover:shadow-lg transition-all duration-300 relative group"
                    >
                      {/* Hidden file input for each job */}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        ref={setFileInputRef(job.key)}
                        onChange={(e) => handleImageUpload(job.key, e)}
                        aria-label={`Upload image for ${job.title}`}
                      />
                      
                      {/* Image container or gradient background */}
                      <div className="h-32 relative">
                        <div className={`h-full bg-gradient-to-r ${job.gradient} flex items-center justify-center`}>
                          {jobImages[job.key] ? (
                            <img 
                              src={jobImages[job.key]} 
                              alt={job.title} 
                              className="w-full h-full object-cover absolute inset-0"
                              onError={(e) => {
                                // Handle broken image links
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                                toast.error(`Không thể tải ảnh cho ${job.title}. URL có thể không hợp lệ.`);
                              }}
                            />
                          ) : null}
                          <div className="relative z-10">
                            {job.icon}
                          </div>
                        </div>
                        
                        {/* Upload options - appears on hover */}
                        <div 
                          className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/30 cursor-pointer"
                          onClick={(e) => e.preventDefault()}
                        >
                          <div 
                            className="bg-white/80 rounded-full p-2 shadow-md hover:bg-white transition-colors"
                            onClick={() => triggerFileInput(job.key)}
                            title={t("about.upload.computer")}
                          >
                            <Upload className="h-4 w-4 text-gray-800" />
                          </div>
                          <div 
                            className="bg-white/80 rounded-full p-2 shadow-md hover:bg-white transition-colors"
                            onClick={() => openUrlModal(job.key)}
                            title={t("about.upload.url")}
                          >
                            <LinkIcon className="h-4 w-4 text-gray-800" />
                          </div>
                        </div>
                        
                        {/* Remove image button - appears on hover when image exists */}
                        {jobImages[job.key] && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeImage(job.key);
                            }}
                            className="absolute top-2 right-2 bg-red-500 rounded-full p-1 shadow-md hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
                            aria-label={`Remove image for ${job.title}`}
                          >
                            <X className="h-4 w-4 text-white" />
                          </button>
                        )}
                      </div>
                      
                      {/* Job info */}
                      <div className="p-3 bg-white dark:bg-slate-800">
                        <h3 className="font-semibold text-sm">{job.title}</h3>
                        <p className="text-xs text-muted-foreground mt-1">{job.skills}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
              
              {/* Floating elements */}
              <motion.div 
                className="absolute -top-6 -right-6 w-24 h-24 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 flex items-center justify-center"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <Award className="h-8 w-8 text-amber-500" />
              </motion.div>
              
              <motion.div 
                className="absolute -bottom-6 -left-6 w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 flex items-center justify-center"
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 4, repeat: Infinity, delay: 0.5 }}
              >
                <Zap className="h-8 w-8 text-emerald-500" />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* URL Input Modal */}
      {showUrlModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold mb-4">{t("about.modal.title")}</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {t("about.modal.description", { jobTitle: jobData.find(j => j.key === currentJobKey)?.title })}
            </p>
            <input
              ref={urlInputRef}
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent mb-4"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleUrlSubmit();
                }
              }}
            />
            <div className="flex gap-2 justify-end">
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowUrlModal(false);
                  setImageUrl('');
                }}
              >
                {t("about.modal.cancel")}
              </Button>
              <Button onClick={handleUrlSubmit}>
                {t("about.modal.save")}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Mission & Vision */}
      <section className="py-20 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="container">
          <div className="text-center mb-16">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4"
            >
              {t("about.mission_vision")}
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              viewport={{ once: true }}
              className="text-lg text-muted-foreground max-w-2xl mx-auto"
            >
              {t("hero.subtitle")}
            </motion.p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="rounded-3xl border border-slate-200/50 bg-white/80 backdrop-blur-sm p-8 dark:border-slate-700/50 dark:bg-slate-800/80"
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center mb-6">
                <Target className="h-8 w-8 text-blue-500" />
              </div>
              <h3 className="text-2xl font-bold mb-4">{t("about.mission")}</h3>
              <p className="text-muted-foreground mb-4">
                {t("about.mission_text")}
              </p>
              <p className="text-muted-foreground">
                {t("about.mission.description")}
              </p>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="rounded-3xl border border-slate-200/50 bg-white/80 backdrop-blur-sm p-8 dark:border-slate-700/50 dark:bg-slate-800/80"
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center mb-6">
                <Lightbulb className="h-8 w-8 text-purple-500" />
              </div>
              <h3 className="text-2xl font-bold mb-4">{t("about.vision")}</h3>
              <p className="text-muted-foreground mb-4">
                {t("about.vision_text")}
              </p>
              <p className="text-muted-foreground">
                {t("about.vision.description")}
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="container">
          <div className="text-center mb-16">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4"
            >
              {t("about.features")}
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              viewport={{ once: true }}
              className="text-lg text-muted-foreground max-w-2xl mx-auto"
            >
              {t("about.features.description")}
            </motion.p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
                className="rounded-2xl border border-slate-200/50 bg-white/80 backdrop-blur-sm p-6 hover:border-slate-200/80 transition-all dark:border-slate-700/50 dark:bg-slate-800/80 overflow-hidden"
              >
                {/* Feature image */}
                <div className="mb-4 rounded-lg overflow-hidden">
                  <img 
                    src={feature.image} 
                    alt={feature.title}
                    className="w-full h-32 object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                </div>
                
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-5`}>
                  <div className="text-white">
                    {feature.icon}
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="container">
          <div className="text-center mb-16">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4"
            >
              {t("about.values")}
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              viewport={{ once: true }}
              className="text-lg text-muted-foreground max-w-2xl mx-auto"
            >
              {t("about.values.description")}
            </motion.p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="rounded-2xl border border-slate-200/50 bg-white/80 backdrop-blur-sm p-6 text-center dark:border-slate-700/50 dark:bg-slate-800/80 overflow-hidden"
              >
                {/* Value image */}
                <div className="mb-4 rounded-lg overflow-hidden">
                  <img 
                    src={value.image} 
                    alt={value.title}
                    className="w-full h-32 object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                </div>
                
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <div className="text-primary">
                    {value.icon}
                  </div>
                </div>
                <h3 className="text-lg font-bold mb-2">{value.title}</h3>
                <p className="text-muted-foreground text-sm">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Technologies */}
      <section className="py-20">
        <div className="container">
          <div className="text-center mb-16">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4"
            >
              {t("about.technologies")}
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              viewport={{ once: true }}
              className="text-lg text-muted-foreground max-w-2xl mx-auto"
            >
              {t("about.technologies.description")}
            </motion.p>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {technologies.map((tech, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -5, scale: 1.05 }}
                className="rounded-2xl border border-slate-200/50 bg-white/80 backdrop-blur-sm p-4 text-center dark:border-slate-700/50 dark:bg-slate-800/80 overflow-hidden"
              >
                {/* Technology image */}
                <div className="mb-3 rounded-lg overflow-hidden">
                  <img 
                    src={tech.image} 
                    alt={tech.name}
                    className="w-full h-20 object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                </div>
                
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <div className="text-primary">
                    {tech.icon}
                  </div>
                </div>
                <h3 className="text-sm font-bold">{tech.name}</h3>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Job Market Insights */}
      <section className="py-24 bg-gradient-to-b from-slate-50/50 to-white dark:from-slate-900/50 dark:to-slate-900">
        <div className="container">
          <div className="text-center mb-16">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70"
            >
              {t("about.market.title")}
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              viewport={{ once: true }}
              className="text-xl text-muted-foreground max-w-3xl mx-auto"
            >
              {t("about.market.description")}
            </motion.p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              viewport={{ once: true }}
            >
              <BarChartComponent 
                data={[
                  { name: "Frontend", value: 1200, color: "rgb(59, 130, 246)" },
                  { name: "Backend", value: 1800, color: "rgb(147, 51, 234)" },
                  { name: "Mobile", value: 900, color: "rgb(34, 197, 94)" },
                  { name: "Data Science", value: 750, color: "rgb(245, 158, 11)" },
                  { name: "DevOps", value: 650, color: "rgb(20, 184, 166)" },
                ]}
                title="Việc làm theo lĩnh vực IT"
                description="Số lượng việc làm đang tuyển theo các lĩnh vực công nghệ thông tin"
              />
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              viewport={{ once: true }}
            >
              <BarChartComponent 
                data={[
                  { name: "Hà Nội", value: 3200, color: "rgb(59, 130, 246)" },
                  { name: "TP.HCM", value: 2800, color: "rgb(147, 51, 234)" },
                  { name: "Đà Nẵng", value: 900, color: "rgb(34, 197, 94)" },
                  { name: "Hải Phòng", value: 600, color: "rgb(245, 158, 11)" },
                  { name: "Cần Thơ", value: 500, color: "rgb(20, 184, 166)" },
                ]}
                title="Việc làm theo khu vực"
                description="Số lượng việc làm đang tuyển theo các thành phố lớn"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="rounded-3xl bg-gradient-to-r from-green-500/20 to-blue-500/20 p-8 md:p-12 text-center border border-green-500/30 backdrop-blur-sm"
          >
            <h2 className="text-3xl md:text-4xl font-extrabold mb-4">
              {t("about.cta.title")}
            </h2>
            <p className="text-lg mb-8 max-w-2xl mx-auto text-foreground/90">
              {t("brand.name")}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 font-bold px-8 py-6 rounded-2xl text-white"
                asChild
              >
                <Link to="/jobs">{t("cta.explore")}</Link>
              </Button>
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 font-bold px-8 py-6 rounded-2xl text-white"
                asChild
              >
                <Link to="/contact">{t("nav.contact")}</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
