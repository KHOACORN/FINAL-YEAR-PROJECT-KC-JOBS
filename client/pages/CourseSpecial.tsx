import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Clock, Users, BookOpen, Star, TrendingUp, Award, Filter, Heart, Share2, GraduationCap, ArrowRight, Sparkles, Zap, Target } from "lucide-react";
import { useTranslation } from "react-i18next";
import { motion, useInView, useAnimation } from "framer-motion";

// Sử dụng cùng dữ liệu giả lập từ Courses.tsx
const MOCK_COURSES = [
  {
    id: 1,
    title: "Lập trình Reactjs từ cơ bản đến nâng cao",
    instructor: "Nguyễn Văn A",
    duration: "10 tuần",
    level: "Trung cấp",
    students: 1250,
    price: "1,200,000 VND",
    image: "https://r2s.edu.vn/wp-content/uploads/2023/03/2.reactjs-la-gi-tai-sao-can-hoc-reactjs-online-1024x576.png",
    description: "Khóa học toàn diện về Reactjs, giúp bạn xây dựng các ứng dụng web hiện đại.",
    tags: ["React", "JavaScript", "Frontend"],
    rating: 4.8
  },
  {
    id: 2,
    title: "Thiết kế UX/UI chuyên nghiệp",
    instructor: "Trần Thị B",
    duration: "8 tuần",
    level: "Cơ bản",
    students: 980,
    price: "1,500,000 VND",
    image: "https://ticketgo.vn/photos/2/62d51412b6453.jpg",
    description: "Học cách thiết kế giao diện người dùng đẹp mắt và trải nghiệm người dùng tốt.",
    tags: ["UI Design", "UX", "Figma"],
    rating: 4.9
  },
  {
    id: 3,
    title: "Node.js và Express cho Backend",
    instructor: "Lê Văn C",
    duration: "12 tuần",
    level: "Nâng cao",
    students: 750,
    price: "1,800,000 VND",
    image: "https://zendvn.com/images/coursesOffline/EbiQpQXPSI.jpeg",
    description: "Xây dựng API và backend mạnh mẽ với Node.js và Express.",
    tags: ["Node.js", "Express", "Backend"],
    rating: 4.7
  },
  {
    id: 4,
    title: "Phát triển ứng dụng di động với React Native",
    instructor: "Phạm Thị D",
    duration: "10 tuần",
    level: "Trung cấp",
    students: 820,
    price: "1,600,000 VND",
    image: "https://online.unicode.vn/storage/images/la%CC%A3%CC%82p%20tri%CC%80nh%20app%20mobile.png",
    description: "Học cách xây dựng ứng dụng di động đa nền tảng với React Native.",
    tags: ["React Native", "Mobile", "JavaScript"],
    rating: 4.6
  },
  {
    id: 5,
    title: "DevOps và CI/CD cho nhà phát triển",
    instructor: "Hoàng Văn E",
    duration: "8 tuần",
    level: "Nâng cao",
    students: 560,
    price: "2,000,000 VND",
    image: "https://khoahochatde.com/wp-content/uploads/2025/01/devops-for-backend-developer.webp",
    description: "Tìm hiểu về DevOps và thiết lập quy trình CI/CD cho dự án của bạn.",
    tags: ["DevOps", "Docker", "CI/CD"],
    rating: 4.5
  },
  {
    id: 6,
    title: "Python cho Khoa học Dữ liệu",
    instructor: "Nguyễn Thị F",
    duration: "12 tuần",
    level: "Trung cấp",
    students: 1100,
    price: "1,700,000 VND",
    image: "https://cdn.mcivietnam.com/nhanvien/media/post/uploads/2021/08/B%E1%BA%A3n-sao-c%E1%BB%A7a-IT-Business-analyst-min.png",
    description: "Khóa học Python chuyên sâu cho phân tích dữ liệu và machine learning.",
    tags: ["Python", "Data Science", "Machine Learning"],
    rating: 4.8
  },
  {
    id: 7,
    title: "AWS Cloud Practitioner",
    instructor: "Trần Văn G",
    duration: "6 tuần",
    level: "Cơ bản",
    students: 920,
    price: "1,300,000 VND",
    image: "https://trainocate.com.vn/upload/images/banner/top-5-khoa-hoc-aws-quan-trong-ma-ban-nen-theo-hoc.jpg",
    description: "Chứng chỉ AWS Cloud Practitioner - Bước đầu tiên vào thế giới cloud computing.",
    tags: ["AWS", "Cloud", "DevOps"],
    rating: 4.7
  },
  {
    id: 8,
    title: "Angular từ cơ bản đến nâng cao",
    instructor: "Lê Thị H",
    duration: "10 tuần",
    level: "Trung cấp",
    students: 780,
    price: "1,400,000 VND",
    image: "https://tothost.vn/wp-content/uploads/2023/12/Angular-1024x577.png",
    description: "Khóa học toàn diện về Angular framework cho phát triển ứng dụng web.",
    tags: ["Angular", "TypeScript", "Frontend"],
    rating: 4.6
  },
];

export default function CourseSpecial() {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredCourses, setFilteredCourses] = useState(MOCK_COURSES);
  const [favorites, setFavorites] = useState<Set<number>>(new Set());
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const controls = useAnimation();

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (!searchTerm.trim()) {
        setFilteredCourses(MOCK_COURSES);
        return;
      }
      const filtered = MOCK_COURSES.filter(course => 
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.instructor.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setFilteredCourses(filtered);
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  useEffect(() => {
    if (isInView) {
      controls.start("visible");
    }
  }, [isInView, controls]);

  const toggleFavorite = (courseId: number) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(courseId)) {
        newFavorites.delete(courseId);
      } else {
        newFavorites.add(courseId);
      }
      return newFavorites;
    });
  };

  const handleShare = async (course: typeof MOCK_COURSES[0]) => {
    const shareData = {
      title: course.title,
      text: course.description,
      url: `${window.location.origin}/courses/${course.id}`,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        // Fallback for browsers that don't support Web Share API
        await navigator.clipboard.writeText(shareData.url);
        alert(t('course.link_copied', 'Link đã được sao chép vào clipboard!'));
      }
    } catch (err) {
      console.error('Error sharing:', err);
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(shareData.url);
        alert(t('course.link_copied', 'Link đã được sao chép vào clipboard!'));
      } catch (copyErr) {
        console.error('Error copying to clipboard:', copyErr);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-background dark:via-background dark:to-background">
      <div className="container py-12">
        {/* Header Section với thiết kế đặc biệt */}
        <motion.div
          className="mb-16 text-center relative"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Floating sparkles animation */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(15)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute text-yellow-400"
                initial={{ 
                  x: Math.random() * window.innerWidth, 
                  y: Math.random() * window.innerHeight,
                  opacity: 0,
                  scale: 0
                }}
                animate={{ 
                  x: Math.random() * window.innerWidth, 
                  y: Math.random() * window.innerHeight,
                  opacity: [0, 1, 0],
                  scale: [0, 1, 0]
                }}
                transition={{ 
                  duration: 3 + Math.random() * 5, 
                  repeat: Infinity, 
                  delay: Math.random() * 2 
                }}
              >
                <Sparkles className="h-4 w-4" />
              </motion.div>
            ))}
          </div>
          
          <motion.div 
            className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 mb-6 relative z-10"
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 10 }}
          >
            <GraduationCap className="h-12 w-12 text-white" />
          </motion.div>
          
          <motion.h1 
            className="text-5xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            {t("courses.special_title", "Khám Phá Kiến Thức Mới")}
          </motion.h1>
          
          <motion.p 
            className="text-xl text-muted-foreground dark:text-muted-foreground max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            {t("feat.courses.desc", "Những khóa học đặc biệt được thiết kế riêng để nâng cao kỹ năng và mở rộng cơ hội nghề nghiệp của bạn")}
          </motion.p>
          
          <motion.div
            className="mt-8 flex justify-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <Button 
              variant="outline" 
              className="border-indigo-500 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30"
            >
              <Zap className="h-4 w-4 mr-2" />
              {t('courses.new_course', 'Khóa học mới')}
            </Button>
            <Button 
              className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"
            >
              <Target className="h-4 w-4 mr-2" />
              {t('courses.featured_course', 'Khóa học nổi bật')}
            </Button>
          </motion.div>
        </motion.div>

        {/* Search Section với thiết kế mới */}
        <motion.div
          className="max-w-4xl mx-auto mb-16"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          whileHover={{ y: -5 }}
        >
          <div className="relative">
            <motion.div 
              className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl blur-xl opacity-20"
              animate={{
                scale: [1, 1.02, 1],
                opacity: [0.2, 0.25, 0.2]
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            ></motion.div>
            <div className="relative bg-white/80 dark:bg-background/80 backdrop-blur-lg rounded-2xl p-2 shadow-xl border border-white dark:border-border hover:shadow-2xl transition-shadow duration-300">
              <form onSubmit={(e) => e.preventDefault()} className="flex gap-2">
                <div className="flex-1 relative">
                  <Search className="h-5 w-5 absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder={t("courses.search_placeholder", "Tìm kiếm khóa học theo tên, giảng viên, chủ đề...")}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 h-14 bg-transparent border-0 focus-visible:ring-0 text-lg placeholder:text-muted-foreground dark:placeholder:text-muted-foreground"
                  />
                </div>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button className="h-14 px-8 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold text-lg rounded-xl shadow-lg">
                    <motion.div
                      animate={{
                        x: [0, 5, 0]
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                    >
                      {t('courses.search', 'Tìm kiếm')}
                    </motion.div>
                  </Button>
                </motion.div>
              </form>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-16 max-w-6xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            whileHover={{ y: -5 }}
          >
            <Card className="text-center border-0 bg-white/60 dark:bg-background/60 backdrop-blur-lg shadow-lg rounded-2xl hover:shadow-xl transition-shadow duration-300">
              <CardContent className="pt-6">
                <motion.div 
                  className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-indigo-100 dark:bg-indigo-900/30 mb-4"
                  whileHover={{ scale: 1.1, rotate: 10 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <BookOpen className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                </motion.div>
                <motion.p 
                  className="text-3xl font-bold text-indigo-600 dark:text-indigo-400"
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, delay: 0.3 }}
                >
                  50+
                </motion.p>
                <p className="text-muted-foreground dark:text-muted-foreground">{t('footer.courses', 'Khóa học')}</p>
              </CardContent>
            </Card>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            whileHover={{ y: -5 }}
          >
            <Card className="text-center border-0 bg-white/60 dark:bg-background/60 backdrop-blur-lg shadow-lg rounded-2xl hover:shadow-xl transition-shadow duration-300">
              <CardContent className="pt-6">
                <motion.div 
                  className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-purple-100 dark:bg-purple-900/30 mb-4"
                  whileHover={{ scale: 1.1, rotate: -10 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Users className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </motion.div>
                <motion.p 
                  className="text-3xl font-bold text-purple-600 dark:text-purple-400"
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, delay: 0.4 }}
                >
                  10K+
                </motion.p>
                <p className="text-muted-foreground dark:text-muted-foreground">{t('courses.students', 'Học viên')}</p>
              </CardContent>
            </Card>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            whileHover={{ y: -5 }}
          >
            <Card className="text-center border-0 bg-white/60 dark:bg-background/60 backdrop-blur-lg shadow-lg rounded-2xl hover:shadow-xl transition-shadow duration-300">
              <CardContent className="pt-6">
                <motion.div 
                  className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-pink-100 dark:bg-pink-900/30 mb-4"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <GraduationCap className="h-6 w-6 text-pink-600 dark:text-pink-400" />
                </motion.div>
                <motion.p 
                  className="text-3xl font-bold text-pink-600 dark:text-pink-400"
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, delay: 0.5 }}
                >
                  95%
                </motion.p>
                <p className="text-muted-foreground dark:text-muted-foreground">{t('courses.satisfied', 'Hài lòng')}</p>
              </CardContent>
            </Card>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            whileHover={{ y: -5 }}
          >
            <Card className="text-center border-0 bg-white/60 dark:bg-background/60 backdrop-blur-lg shadow-lg rounded-2xl hover:shadow-xl transition-shadow duration-300">
              <CardContent className="pt-6">
                <motion.div 
                  className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-cyan-100 dark:bg-cyan-900/30 mb-4"
                  whileHover={{ scale: 1.1, rotate: -5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <TrendingUp className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />
                </motion.div>
                <motion.p 
                  className="text-3xl font-bold text-cyan-600 dark:text-cyan-400"
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, delay: 0.6 }}
                >
                  24/7
                </motion.p>
                <p className="text-muted-foreground dark:text-muted-foreground">{t('courses.support', 'Hỗ trợ')}</p>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Course Grid với thiết kế mới */}
        <div className="max-w-7xl mx-auto">
          <motion.h2 
            className="text-3xl font-bold text-center mb-12 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <motion.span
              animate={{
                backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent bg-300%"
            >
              {t('courses.special_courses', 'Khóa Học Đặc Sắc')}
            </motion.span>
          </motion.h2>
          
          {filteredCourses.length > 0 ? (
            <div className="grid grid-cols-1 gap-6">
              {filteredCourses.map((course, index) => (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  whileHover={{ x: 5 }}
                  className="h-full"
                >
                  {/* Card khóa học với layout ngang */}
                  <div className="relative h-full group">
                    {/* Animated background với hiệu ứng gradient động */}
                    <div className="absolute -inset-0.5 rounded-2xl overflow-hidden z-0">
                      <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/15 via-purple-500/15 to-pink-500/15 rounded-2xl blur-md"></div>
                      <motion.div 
                        className="absolute inset-0 rounded-2xl"
                        animate={{
                          background: [
                            'linear-gradient(90deg, #6366f1, #8b5cf6, #ec4899, #6366f1)',
                            'linear-gradient(90deg, #8b5cf6, #ec4899, #6366f1, #8b5cf6)',
                            'linear-gradient(90deg, #ec4899, #6366f1, #8b5cf6, #ec4899)',
                            'linear-gradient(90deg, #6366f1, #8b5cf6, #ec4899, #6366f1)'
                          ]
                        }}
                        transition={{
                          duration: 6,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                        style={{
                          backgroundSize: '300% 300%',
                          opacity: 0.15
                        }}
                      ></motion.div>
                    </div>
                    
                    {/* Card chính với layout ngang */}
                    <div className="relative bg-white/90 dark:bg-background/90 backdrop-blur-xl rounded-2xl shadow-xl h-full flex flex-col md:flex-row overflow-hidden border border-white/20 dark:border-border/20 z-10">
                      {/* Phần hình ảnh bên trái */}
                      <div className="relative md:w-2/5">
                        {/* Hình ảnh khóa học */}
                        <div className="h-48 md:h-full w-full overflow-hidden relative">
                          <motion.img 
                            src={course.image} 
                            alt={course.title} 
                            className="h-full w-full object-cover"
                            whileHover={{ scale: 1.03 }}
                            transition={{ duration: 0.3 }}
                          />
                          
                          {/* Overlay gradient */}
                          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent md:bg-gradient-to-t md:from-black/60 md:via-black/20 md:to-transparent"></div>
                          
                          {/* Badges */}
                          <div className="absolute top-4 right-4 flex gap-2">
                            <motion.div 
                              className="flex items-center gap-1"
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ type: "spring", stiffness: 300, damping: 20 }}
                            >
                              <Badge className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold px-2.5 py-1 rounded-full shadow-lg text-xs">
                                {course.level}
                              </Badge>
                            </motion.div>
                            
                            {course.id <= 2 && (
                              <motion.div 
                                className="flex items-center gap-1"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.1 }}
                              >
                                <Badge className="bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold px-2.5 py-1 rounded-full shadow-lg text-xs">
                                  {t('courses.new_course', 'Mới')}
                                </Badge>
                              </motion.div>
                            )}
                          </div>
                          
                          {/* Rating */}
                          <motion.div 
                            className="absolute bottom-4 left-4 flex items-center gap-1 bg-black/50 backdrop-blur-sm px-2 py-1 rounded-full"
                            whileHover={{ scale: 1.05 }}
                          >
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-white text-sm font-bold">{course.rating}</span>
                          </motion.div>
                        </div>
                      </div>
                      
                      {/* Phần nội dung bên phải */}
                      <div className="flex-1 flex flex-col p-5">
                        {/* Header */}
                        <div className="mb-3">
                          <CardTitle className="text-xl font-bold mb-1">
                            <Link to={`/courses/${course.id}`} className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent hover:from-indigo-700 hover:to-purple-700 transition-all">
                              {course.title}
                            </Link>
                          </CardTitle>
                          
                          <div className="flex items-center gap-2 text-muted-foreground dark:text-muted-foreground">
                            <Award className="h-4 w-4 text-amber-500" />
                            <span className="font-medium text-sm">{course.instructor}</span>
                          </div>
                        </div>
                        
                        {/* Mô tả */}
                        <p className="text-muted-foreground dark:text-muted-foreground mb-4 line-clamp-2 text-sm">
                          {course.description}
                        </p>
                        
                        {/* Thông tin chi tiết */}
                        <div className="grid grid-cols-3 gap-2 mb-4">
                          <div className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-900/20 p-2 rounded-lg">
                            <Clock className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                            <span className="text-xs font-medium">{course.duration}</span>
                          </div>
                          
                          <div className="flex items-center gap-2 bg-purple-50 dark:bg-purple-900/20 p-2 rounded-lg">
                            <Users className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                            <span className="text-xs font-medium">{course.students}</span>
                          </div>
                          
                          <div className="flex items-center gap-2 bg-pink-50 dark:bg-pink-900/20 p-2 rounded-lg">
                            <BookOpen className="h-4 w-4 text-pink-600 dark:text-pink-400" />
                            <span className="text-xs font-medium">24 {t('course.level.beginner', 'bài')}</span>
                          </div>
                        </div>
                        
                        {/* Tags */}
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {course.tags.slice(0, 4).map((tag, index) => (
                            <motion.div
                              key={index}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              <Badge 
                                variant="outline" 
                                className="border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 rounded-full text-xs py-0.5 px-2"
                              >
                                {tag}
                              </Badge>
                            </motion.div>
                          ))}
                          {course.tags.length > 4 && (
                            <Badge 
                              variant="outline" 
                              className="border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 rounded-full text-xs py-0.5 px-2"
                            >
                              +{course.tags.length - 4}
                            </Badge>
                          )}
                        </div>
                        
                        {/* Footer */}
                        <div className="flex justify-between items-center pt-3 mt-auto border-t border-indigo-100 dark:border-indigo-900/30">
                          <div>
                            <div className="font-bold text-lg bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                              {course.price}
                            </div>
                            <div className="text-xs text-muted-foreground dark:text-muted-foreground">{t('admin.courses.form.price', 'Giá ưu đãi')}</div>
                          </div>
                          
                          <div className="flex gap-2">
                            {/* Button yêu thích */}
                            <Button 
                              size="icon"
                              variant="outline"
                              className={`rounded-full w-9 h-9 p-0 ${favorites.has(course.id) ? 'text-red-500 bg-red-50 dark:bg-red-900/20 border-red-200' : 'bg-white/80 dark:bg-background/80 border-indigo-200'} shadow-xl border-2`}
                              onClick={() => toggleFavorite(course.id)}
                            >
                              <Heart className={`h-5 w-5 ${favorites.has(course.id) ? 'fill-current' : ''}`} />
                            </Button>
                            
                            {/* Button xem chi tiết */}
                            <Button 
                              asChild 
                              className="group bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl shadow-xl hover:shadow-2xl transition-all px-6 py-3 font-bold"
                            >
                              <Link to={`/courses/${course.id}`} className="flex items-center">
                                {t('courses.view_all', 'Xem chi tiết')}
                                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                              </Link>
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-900/30 mb-6">
                  <BookOpen className="h-10 w-10 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h3 className="text-2xl font-bold mb-4">{t("courses.no_results", "Không tìm thấy khóa học phù hợp")}</h3>
                <p className="text-muted-foreground max-w-md mx-auto mb-8">
                  Hãy thử tìm kiếm với từ khóa khác hoặc xem tất cả các khóa học của chúng tôi
                </p>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button 
                    className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-8 py-3 rounded-xl shadow-lg"
                    onClick={() => setSearchTerm("")}
                  >
                    {t('courses.view_all', 'Xem tất cả khóa học')}
                  </Button>
                </motion.div>
              </motion.div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}