import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Users,
  Briefcase,
  Sparkles,
  BadgeCheck,
  TrendingUp,
  CheckCircle2,
  Zap,
  ArrowRight,
  Star,
  Award,
  Target,
  Upload,
  X,
  MessageCircle,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import Auth from "./Auth";
import { toast } from "sonner";
import InteractiveRobot from "@/components/InteractiveRobot";
import { ChatBox } from "@/components/ChatBox";

export default function Landing() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const navigate = useNavigate();
  const [showAuthModal, setShowAuthModal] = useState(false);

  // State for custom images using localStorage
  const [customImages, setCustomImages] = useState<{
    1: string | null;
    2: string | null;
    3: string | null;
    4: string | null;
  }>({
    1: null,
    2: null,
    3: null,
    4: null,
  });

  const imageRefs = useRef<Record<number, HTMLInputElement | null>>({});

  // Check if localStorage is available
  const isLocalStorageAvailable = () => {
    try {
      const test = '__localStorage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      console.error('localStorage is not available:', e);
      return false;
    }
  };

  useEffect(() => {
    // Load images from localStorage on mount
    if (!isLocalStorageAvailable()) {
      toast.error("LocalStorage không khả dụng. Ảnh sẽ không được lưu vĩnh viễn.");
      return;
    }

    try {
      const loadedImages: any = {};
      for (let i = 1; i <= 4; i++) {
        const savedImage = localStorage.getItem(`landingImage_${i}`);
        loadedImages[i] = savedImage || null;
        
        // Debug log
        if (savedImage) {
          console.log(`✅ Loaded image ${i} from localStorage (${(savedImage.length / 1024).toFixed(2)} KB)`);
        }
      }
      setCustomImages(loadedImages);
      
      // Show success message if any images were loaded
      const loadedCount = Object.values(loadedImages).filter(Boolean).length;
      if (loadedCount > 0) {
        console.log(`📸 Loaded ${loadedCount} images from localStorage`);
      }
    } catch (error) {
      console.error("❌ Error loading images from localStorage:", error);
      toast.error("Không thể tải ảnh đã lưu");
    }
  }, []);

  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          // Create canvas to resize image
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          
          // Calculate new dimensions (max 800x800)
          let width = img.width;
          let height = img.height;
          const maxSize = 800;
          
          if (width > height && width > maxSize) {
            height = (height * maxSize) / width;
            width = maxSize;
          } else if (height > maxSize) {
            width = (width * maxSize) / height;
            height = maxSize;
          }
          
          canvas.width = width;
          canvas.height = height;
          
          // Draw and compress
          ctx?.drawImage(img, 0, 0, width, height);
          
          // Convert to base64 with quality 0.7
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
          resolve(compressedDataUrl);
        };
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  };

  const handleImageUpload = async (imageId: number, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!isLocalStorageAvailable()) {
      toast.error("LocalStorage không khả dụng!");
      return;
    }

    // Check file size (10MB limit before compression)
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Kích thước file không được vượt quá 10MB!");
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      toast.error("Vui lòng chọn file ảnh!");
      return;
    }

    try {
      toast.info("Đang xử lý ảnh...");
      
      // Compress image
      const compressedImage = await compressImage(file);
      const sizeInKB = (compressedImage.length / 1024).toFixed(2);
      
      console.log(`🗜️ Compressed image ${imageId} to ${sizeInKB} KB`);
      
      // Save to localStorage
      localStorage.setItem(`landingImage_${imageId}`, compressedImage);
      console.log(`💾 Saved image ${imageId} to localStorage`);
      
      // Verify it was saved
      const savedData = localStorage.getItem(`landingImage_${imageId}`);
      if (savedData === compressedImage) {
        // Update state
        setCustomImages(prev => ({
          ...prev,
          [imageId]: compressedImage
        }));
        
        toast.success(`✅ Ảnh ${imageId} đã được lưu (${sizeInKB} KB)`);
        console.log(`✅ Image ${imageId} saved successfully`);
      } else {
        throw new Error('Verification failed');
      }
    } catch (error: any) {
      console.error("❌ Error saving image:", error);
      
      // Check if quota exceeded
      if (error.name === 'QuotaExceededError' || error.code === 22) {
        toast.error("Dung lượng lưu trữ đã đầy! Hãy xóa ảnh cũ.");
      } else {
        toast.error("Không thể lưu ảnh: " + error.message);
      }
      
      // Reset input
      if (imageRefs.current[imageId]) {
        imageRefs.current[imageId]!.value = '';
      }
    }
  };

  const removeImage = (imageId: number) => {
    if (!isLocalStorageAvailable()) {
      toast.error("LocalStorage không khả dụng!");
      return;
    }

    try {
      // Remove from localStorage first
      localStorage.removeItem(`landingImage_${imageId}`);
      console.log(`🗑️ Removed image ${imageId} from localStorage`);
      
      // Verify it was removed
      const checkRemoved = localStorage.getItem(`landingImage_${imageId}`);
      if (checkRemoved === null) {
        // Then update state
        setCustomImages(prev => ({
          ...prev,
          [imageId]: null
        }));
        
        toast.success(`✅ Ảnh ${imageId} đã được xóa vĩnh viễn!`);
        console.log(`✅ Image ${imageId} removed successfully`);
      } else {
        throw new Error('Failed to remove from localStorage');
      }
    } catch (error) {
      console.error("❌ Error removing image:", error);
      toast.error("Không thể xóa ảnh. Vui lòng thử lại!");
    }
  };

  const CustomImage = ({ imageId }: { imageId: number }) => {
    const image = customImages[imageId as keyof typeof customImages];
    
    return (
      <motion.div
        whileHover={{ scale: 1.02 }}
        className="group relative rounded-2xl border border-slate-700/50 bg-slate-800/50 backdrop-blur-xl overflow-hidden aspect-square hover:border-slate-600/50 transition-all duration-300"
      >
        {image ? (
          <div className="relative h-full overflow-hidden">
            <img
              src={image}
              alt={`Custom image ${imageId}`}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <button
              onClick={() => removeImage(imageId)}
              className="absolute top-3 right-3 bg-red-500/90 rounded-full p-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
              aria-label={`Remove image ${imageId}`}
            >
              <X className="h-4 w-4 text-white" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => imageRefs.current[imageId]?.click()}
            className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500/10 via-slate-800/50 to-purple-500/10 hover:from-blue-500/20 hover:via-slate-800/70 hover:to-purple-500/20 transition-all cursor-pointer border-2 border-dashed border-slate-600/30 hover:border-slate-500/60"
            aria-label={`Upload image ${imageId}`}
          >
            <div className="text-center">
              <Upload className="h-8 w-8 text-blue-400 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-300">Upload ảnh {imageId}</p>
              <p className="text-xs text-slate-500 mt-1">Click để chọn</p>
            </div>
          </button>
        )}
        <input
          ref={(el) => {
            if (el) imageRefs.current[imageId] = el;
          }}
          type="file"
          accept="image/*"
          onChange={(e) => handleImageUpload(imageId, e)}
          className="hidden"
          aria-label={`File input for image ${imageId}`}
        />
      </motion.div>
    );
  };

  // Stats data with icons
  const stats = [
    {
      label: "Active Jobs",
      value: "10,000+",
      icon: Briefcase,
      color: "from-blue-500 to-cyan-500",
      bgColor: "bg-blue-500/10",
      iconColor: "text-blue-400",
    },
    {
      label: "Job Seekers",
      value: "50,000+",
      icon: Users,
      color: "from-purple-500 to-pink-500",
      bgColor: "bg-purple-500/10",
      iconColor: "text-purple-400",
    },
    {
      label: "Success Rate",
      value: "95%",
      icon: TrendingUp,
      color: "from-emerald-500 to-teal-500",
      bgColor: "bg-emerald-500/10",
      iconColor: "text-emerald-400",
    },
    {
      label: "Companies",
      value: "500+",
      icon: Award,
      color: "from-amber-500 to-orange-500",
      bgColor: "bg-amber-500/10",
      iconColor: "text-amber-400",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white overflow-hidden">
      <InteractiveRobot />
      {/* Animated Background */}
      <div className="fixed inset-0 -z-10">
        {/* Gradient Orbs */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse [animation-delay:1s]" />
        <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl animate-pulse [animation-delay:2s]" />
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f12_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f12_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]" />
      </div>

      {/* Hero */}
      <section className="relative">
        <div className="container mx-auto px-4 py-20 md:py-32">
          <div className="grid items-start gap-10 md:grid-cols-2">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              {/* Top Decorative Banner */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="mb-6 inline-flex items-center gap-3 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 border border-blue-400/40 rounded-full px-6 py-3 backdrop-blur-xl hover:from-blue-500/30 hover:via-purple-500/30 hover:to-pink-500/30 transition-all duration-300 transform hover:scale-105"
              >
                <motion.span 
                  className="text-2xl"
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
                >
                  🚀
                </motion.span>
                <span className="text-sm font-semibold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400">
                  Tìm việc làm của bạn ngay hôm nay
                </span>
              </motion.div>

              <div className="inline-flex items-center gap-2 rounded-full border border-slate-700/60 bg-slate-800/60 backdrop-blur-xl px-5 py-2.5 text-sm hover:bg-slate-800/80 transition-all duration-300 transform hover:scale-105">
                <motion.div
                  animate={{ rotate: [0, 15, -15, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <Sparkles className="h-4 w-4 text-blue-400" />
                </motion.div>
                <span className="text-slate-300">Premium {t("hero.tagline")}</span>
              </div>

              <h1 className="text-5xl md:text-6xl font-black leading-tight tracking-tight py-2">
                <motion.span 
                  className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-600"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ 
                    duration: 1.5,
                    ease: "easeOut"
                  }}
                  whileHover={{ 
                    scale: 1.02,
                    transition: { duration: 0.3 }
                  }}
                >
                  {t("hero.title")}
                </motion.span>
              </h1>

              <p className="text-lg md:text-xl text-slate-300 leading-relaxed">
                {t("hero.subtitle")}
              </p>

              <div className="flex flex-col gap-4 md:flex-row">
                <Button
                  onClick={() => navigate('/auth/login')}
                  size="lg"
                  className="group bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-500 hover:via-purple-500 hover:to-pink-500 text-white border-0 shadow-2xl shadow-purple-500/50 px-8 py-6 text-base font-semibold rounded-2xl transition-all duration-300 hover:scale-105 transform hover:-translate-y-1"
                >
                  Truy cập website của chúng tôi
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => navigate('/auth/login')}
                  className="border-2 border-slate-700 bg-slate-800/50 hover:bg-slate-80 text-white backdrop-blur-xl px-8 py-6 text-base font-semibold rounded-2xl transition-all duration-300 hover:scale-105 transform hover:-translate-y-1"
                >
                  Tìm hiểu thêm
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <div className="flex items-center gap-2 text-slate-400">
                  <BadgeCheck className="h-5 w-5 text-blue-400" />
                  <span className="text-sm font-medium">Verified {t("hero.benefit1")}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <BadgeCheck className="h-5 w-5 text-emerald-400" />
                  <span className="text-sm font-medium">Secure {t("hero.benefit2")}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <Zap className="h-5 w-5 text-amber-400" />
                  <span className="text-sm font-medium">Fast matching {t("hero.benefit3")}</span>
                </div>
              </div>

              {/* Testimonials */}
              <div className="mt-8 space-y-4">
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  Trusted by thousands
                </h3>
                <div className="space-y-3">
                  {[
                    {
                      name: "Nguyễn Minh",
                      role: "Product Designer",
                      text: "Tìm được việc làm dream job chỉ trong 2 tuần!",
                    },
                    {
                      name: "Trần Hà",
                      role: "Backend Engineer",
                      text: "Platform rất dễ sử dụng, matching tuyệt vời!",
                    },
                    {
                      name: "Lê Anh",
                      role: "Marketing Manager",
                      text: "Best recruitment platform I've ever used!",
                    },
                  ].map((testimonial, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: idx * 0.1 }}
                      className="flex gap-3 rounded-2xl border border-slate-700/50 bg-slate-800/30 backdrop-blur-xl p-4 hover:bg-slate-800/50 transition-all duration-300 transform hover:scale-[1.02]"
                      whileHover={{ y: -5 }}
                    >
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="text-lg"
                      >
                        ⭐
                      </motion.div>
                      <div className="flex-1">
                        <p className="text-sm text-slate-300 line-clamp-2">
                          {testimonial.text}
                        </p>
                        <p className="text-xs font-medium text-slate-500 mt-2">
                          {testimonial.name} • {testimonial.role}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Right Stats Grid */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="hidden md:block"
            >
              <div className="grid gap-6 grid-cols-2">
                {/* Top 2 cards */}
                {stats.slice(0, 2).map((stat, idx) => {
                  const IconComponent = stat.icon;
                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: idx * 0.1 }}
                      className="group relative rounded-3xl border border-slate-700/50 bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-2xl p-8 hover:border-slate-600/50 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/20"
                      whileHover={{ y: -5 }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-purple-500/0 group-hover:from-blue-500/5 group-hover:to-purple-500/5 rounded-3xl transition-all duration-500" />
                      
                      <div className="relative">
                        <motion.div 
                          className={`${stat.bgColor} rounded-2xl p-4 w-fit mb-6 group-hover:scale-110 transition-transform duration-300`}
                          whileHover={{ scale: 1.1 }}
                        >
                          <IconComponent className={`h-8 w-8 ${stat.iconColor}`} />
                        </motion.div>
                        <div className={`text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r ${stat.color} mb-2`}>
                          {stat.value}
                        </div>
                        <div className="text-sm text-slate-400 font-medium">
                          {stat.label}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}

                {/* Bottom full-width card */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="col-span-2 group relative rounded-3xl border border-slate-700/50 bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-2xl p-8 hover:border-slate-600/50 transition-all duration-500 hover:shadow-2xl"
                  whileHover={{ y: -5 }}
                >
                  <div className="grid grid-cols-2 gap-6">
                    {/* Left: Stats */}
                    <div>
                      <motion.div 
                        className="flex items-center gap-4 mb-4 bg-emerald-500/10 rounded-2xl p-4 transition-all duration-300 hover:bg-emerald-500/20"
                        whileHover={{ scale: 1.05 }}
                      >
                        <TrendingUp className="h-7 w-7 text-emerald-400" />
                        <div>
                          <div className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">
                            500+
                          </div>
                          <div className="text-sm text-slate-400">Companies</div>
                        </div>
                      </motion.div>
                    </div>

                    {/* Right: Feature list */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        <span className="text-slate-300">Fast matching</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Zap className="h-4 w-4 text-amber-400" />
                        <span className="text-slate-300">Verified jobs</span>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Bottom 2 cards */}
                {stats.slice(2, 4).map((stat, idx) => {
                  const IconComponent = stat.icon;
                  return (
                    <motion.div
                      key={idx + 2}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: (idx + 2) * 0.1 }}
                      className="group relative rounded-2xl border border-slate-700/50 bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-2xl p-8 hover:border-slate-600/50 transition-all duration-500 hover:scale-105 hover:shadow-2xl"
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-purple-500/0 group-hover:from-blue-500/5 group-hover:to-purple-500/5 rounded-2xl transition-all duration-500" />
                      
                      <div className="relative">
                        <div className={`${stat.bgColor} rounded-xl p-3 w-fit mb-6 group-hover:scale-110 transition-transform duration-300`}>
                          <IconComponent className={`h-7 w-7 ${stat.iconColor}`} />
                        </div>
                        <div className={`text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r ${stat.color} mb-2`}>
                          {stat.value}
                        </div>
                        <div className="text-sm text-slate-400 font-medium">
                          {stat.label}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Custom Images Gallery Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12 space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 rounded-full px-4 py-2 mb-4">
              <Sparkles className="h-4 w-4 text-blue-400" />
              <span className="text-sm font-semibold text-blue-400">Thư viện ảnh</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-300">
              Tùy chỉnh giao diện
            </h2>
            <p className="text-lg text-slate-400 mt-3">
              Thêm hoặc xóa ảnh của bạn - Lưu vĩnh viễn với localStorage
            </p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid gap-6 grid-cols-2 md:grid-cols-4"
        >
          {[1, 2, 3, 4].map((imageId) => (
            <CustomImage key={imageId} imageId={imageId} />
          ))}
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-24">
        <div className="text-center mb-16 space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 rounded-full px-4 py-2 mb-4">
              <Target className="h-4 w-4 text-blue-400" />
              <span className="text-sm font-semibold text-blue-400">Tính năng nổi bật</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-300">
              {t("section.why.title")}
            </h2>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto mt-3">
              {t("section.why.subtitle")}
            </p>
          </motion.div>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              icon: BookOpen,
              title: t("feat.courses.title"),
              desc: t("feat.courses.desc"),
              gradient: "from-blue-500 to-cyan-500",
            },
            {
              icon: Users,
              title: t("feat.talent.title"),
              desc: t("feat.talent.desc"),
              gradient: "from-purple-500 to-pink-500",
            },
            {
              icon: Briefcase,
              title: t("feat.match.title"),
              desc: t("feat.match.desc"),
              gradient: "from-emerald-500 to-teal-500",
            },
          ].map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              whileHover={{ y: -4 }}
              className="group relative rounded-3xl border border-slate-700/50 bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl p-8 hover:border-slate-600/50 transition-all duration-500 hover:shadow-2xl"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-purple-500/0 group-hover:from-blue-500/5 group-hover:to-purple-500/5 rounded-3xl transition-all duration-500" />
              
              <div className="relative">
                <motion.div 
                  className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.gradient} text-white mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg`}
                  whileHover={{ scale: 1.1, rotate: 5 }}
                >
                  <feature.icon className="h-8 w-8" />
                </motion.div>
                <h3 className="text-xl font-bold mb-3 text-white">
                  {feature.title}
                </h3>
                <p className="text-slate-400 leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Community Chat Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12 space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 rounded-full px-4 py-2 mb-4">
              <MessageCircle className="h-4 w-4 text-blue-400" />
              <span className="text-sm font-semibold text-blue-400">Cộng đồng</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-300">
              Trò chuyện cộng đồng
            </h2>
            <p className="text-lg text-slate-400 mt-3">
              Kết nối và trò chuyện với cộng đồng người dùng của chúng tôi
            </p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-2xl mx-auto"
        >
          <ChatBox />
        </motion.div>
      </section>

      {/* CTA Section */}
      <section className="relative">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="pointer-events-none absolute -bottom-40 left-1/2 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-blue-500/20 via-purple-500/20 to-transparent blur-3xl" />
        </div>
        <div className="container mx-auto px-4 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="relative rounded-3xl border border-slate-700/50 bg-gradient-to-br from-blue-600/90 via-purple-600/90 to-pink-600/90 backdrop-blur-xl p-12 md:p-16 overflow-hidden shadow-2xl"
            whileHover={{ y: -5 }}
          >
            {/* Animated Background */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff12_1px,transparent_1px),linear-gradient(to_bottom,#ffffff12_1px,transparent_1px)] bg-[size:2rem_2rem]" />
            
            {/* Glow Orbs */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />

            <div className="relative grid items-center gap-8 md:grid-cols-2">
              <div className="space-y-4">
                <h3 className="text-4xl md:text-5xl font-black text-white leading-tight">
                  {t("cta.title")}
                </h3>
                <p className="text-xl text-blue-50">
                  {t("cta.subtitle")}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 md:justify-end">
                <Button
                  variant="secondary"
                  size="lg"
                  className="bg-white text-purple-600 hover:bg-blue-50 font-bold px-8 py-6 text-base rounded-2xl shadow-xl transition-all duration-300 hover:scale-105 transform hover:-translate-y-1"
                  onClick={() => setShowAuthModal(true)}
                >
                  Bắt đầu ngay
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="border-2 border-white text-white hover:bg-white/10 backdrop-blur-xl px-8 py-6 text-base font-semibold rounded-2xl transition-all duration-300 hover:scale-105 transform hover:-translate-y-1"
                  onClick={() => setShowAuthModal(true)}
                >
                  Tìm hiểu thêm
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Auth Modal */}
      <Dialog open={showAuthModal} onOpenChange={setShowAuthModal}>
        <DialogContent className="max-w-4xl p-0 border-0 bg-slate-900 overflow-hidden">
          <div className="grid md:grid-cols-2">
            {/* Left side */}
            <div className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 p-10 text-white overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl" />
              
              <div className="relative z-10 flex flex-col justify-between h-full">
                <div>
                  <h2 className="text-3xl font-black mb-4">
                    Tham gia KC JOBS ngay
                  </h2>
                  <p className="text-blue-50 mb-8 text-lg">
                    Tìm công việc mơ ước của bạn cùng nền tảng tuyển dụng số 1 Việt Nam
                  </p>
                </div>
                
                <div className="space-y-6">
                  {[
                    { icon: "✨", title: "10,000+ việc làm", desc: "Cơ hội từ các công ty hàng đầu" },
                    { icon: "⚡", title: "Matching nhanh", desc: "AI tìm việc phù hợp với bạn" },
                    { icon: "🔒", title: "Bảo mật tuyệt đối", desc: "Dữ liệu an toàn 100%" },
                  ].map((item, idx) => (
                    <div key={idx} className="flex gap-4 items-start">
                      <div className="text-3xl">{item.icon}</div>
                      <div>
                        <p className="font-bold text-lg">{item.title}</p>
                        <p className="text-blue-50">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right side - Auth Form */}
            <div className="p-8 bg-slate-800">
              <Auth onAuthSuccess={() => setShowAuthModal(false)} />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}