import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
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
import { Search, Clock, Users, BookOpen, Star, TrendingUp, Award, Filter, Heart, Share2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";
import { useTouchFriendly } from "@/hooks/use-touch-friendly";

// Giả lập dữ liệu khóa học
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

export default function Courses() {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const touch = useTouchFriendly();
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredCourses, setFilteredCourses] = useState(MOCK_COURSES);
  const [favorites, setFavorites] = useState<Set<number>>(new Set());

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
        alert(t('course.popup.close', 'Link đã được sao chép vào clipboard!'));
      }
    } catch (err) {
      console.error('Error sharing:', err);
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(shareData.url);
        alert(t('course.popup.close', 'Link đã được sao chép vào clipboard!'));
      } catch (copyErr) {
        console.error('Error copying to clipboard:', copyErr);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background">
      <div className="container py-8">
        {/* Header Section */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            {t("courses.title", "Khóa học nâng cao kỹ năng")}
          </h1>
          <p className="text-muted-foreground mt-2">
            {t("feat.courses.desc", "Nâng cao kỹ năng chuyên môn, mở rộng cơ hội nghề nghiệp")}
          </p>
        </motion.div>
        {/* Search Section */}
        <motion.div
          className="bg-card/50 backdrop-blur-sm rounded-xl p-6 mb-8 shadow-lg border border-primary/10"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          whileHover={{ scale: 1.01 }}
        >
          <form onSubmit={(e) => e.preventDefault()}>
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Input
                  placeholder={t("courses.search_placeholder", "Tìm kiếm khóa học theo tên, giảng viên, chủ đề...")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 h-12 bg-background/50 border-primary/20 focus:border-primary transition-colors"
                />
                <Search className="h-5 w-5 absolute left-3 top-3.5 text-muted-foreground" />
              </div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button variant="outline" className="h-12 border-primary/20 bg-gradient-to-r from-primary/10 to-secondary/10">
                  <Filter className="h-4 w-4 mr-2" />
                  {t("courses.search", "Tìm kiếm")}
                </Button>
              </motion.div>
            </div>
          </form>
        </motion.div>
        {/* Course Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.length > 0 ? (
            filteredCourses.map((course, index) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                whileHover={{ y: -10 }}
                className="transition-all duration-300"
              >
                <Card className="overflow-hidden flex flex-col h-full hover:shadow-xl transition-all duration-300 group border-primary/10 hover:border-primary/30 bg-gradient-to-br from-white to-muted/10 dark:from-background dark:to-muted/5 rounded-2xl">
                  <div className="h-48 bg-gradient-to-br from-primary/20 to-primary/5 relative overflow-hidden">
                    <motion.img 
                      src={course.image} 
                      alt={course.title} 
                      className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-300"
                      whileHover={{ scale: 1.1 }}
                    />
                    <div className="absolute top-4 right-4">
                      <motion.div
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <Badge className="bg-background/90 backdrop-blur-sm bg-gradient-to-r from-primary to-secondary text-white shadow-lg">
                          {course.level}
                        </Badge>
                      </motion.div>
                    </div>
                  </div>
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start mb-2">
                      <CardTitle className="text-lg line-clamp-2 group-hover:text-primary transition-colors bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                        <Link to={`/courses/${course.id}`}>
                          {course.title}
                        </Link>
                      </CardTitle>
                    </div>
                    <CardDescription className="flex items-center gap-2">
                      <Award className="h-3 w-3" />
                      {course.instructor}
                      <div className="flex items-center text-amber-500 ml-auto">
                        <Star className="h-4 w-4 fill-current" />
                        <span className="text-sm ml-1 font-semibold">{course.rating}</span>
                      </div>
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{course.description}</p>
                    <div className="grid grid-cols-2 gap-y-3 text-sm mb-4">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-primary" />
                        <span>{course.duration}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-primary" />
                        <span>{course.students} {t('courses.students', 'học viên')}</span>
                      </div>
                      <div className="flex items-center gap-2 col-span-2">
                        <BookOpen className="h-4 w-4 text-primary" />
                        <span>{course.level}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {course.tags.slice(0, isMobile ? 3 : course.tags.length).map((tag, index) => (
                        <motion.div
                          key={`${tag}-${index}`}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <Badge variant="secondary" className="bg-primary/10 hover:bg-primary/20 transition-colors">
                            {tag}
                          </Badge>
                        </motion.div>
                      ))}
                      {isMobile && course.tags.length > 3 && (
                        <Badge variant="secondary" className="bg-primary/10 hover:bg-primary/20 transition-colors">
                          +{course.tags.length - 3}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between border-t pt-4 mt-auto bg-muted/30">
                    <div className="text-center">
                      <div className="font-extrabold text-2xl text-primary transform transition-transform hover:scale-105">{course.price}</div>
                      <div className="text-xs text-muted-foreground mt-1">{t('admin.courses.form.price', 'Discounted Price')}</div>
                    </div>
                    {isMobile ? (
                      // Mobile layout - vertical stacking for better touch interaction
                      <div className="w-full space-y-2">
                        <div className="flex gap-2 justify-end">
                          <motion.div
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className={`border-primary/20 ${favorites.has(course.id) ? 'text-primary bg-primary/10' : ''}`}
                              onClick={() => toggleFavorite(course.id)}
                            >
                              <Heart className={`h-4 w-4 ${favorites.has(course.id) ? 'fill-current' : ''}`} />
                            </Button>
                          </motion.div>
                          <motion.div
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="border-primary/20"
                              onClick={() => handleShare(course)}
                            >
                              <Share2 className="h-4 w-4" />
                            </Button>
                          </motion.div>
                        </div>
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="w-full"
                        >
                          <Button 
                            asChild 
                            className="group-hover:shadow-lg transition-shadow bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white w-full min-h-[44px]"
                            size="sm"
                          >
                            <Link to={`/courses/${course.id}`}>
                              {t('courses.view_all', 'Xem chi tiết khóa học')}
                            </Link>
                          </Button>
                        </motion.div>
                      </div>
                    ) : (
                      // Desktop layout - horizontal arrangement
                      <div className="flex gap-2">
                        <motion.div
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className={`border-primary/20 ${favorites.has(course.id) ? 'text-primary bg-primary/10' : ''}`}
                            onClick={() => toggleFavorite(course.id)}
                          >
                            <Heart className={`h-4 w-4 ${favorites.has(course.id) ? 'fill-current' : ''}`} />
                          </Button>
                        </motion.div>
                        <motion.div
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="border-primary/20"
                            onClick={() => handleShare(course)}
                          >
                            <Share2 className="h-4 w-4" />
                          </Button>
                        </motion.div>
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Button asChild className="group-hover:shadow-lg transition-shadow bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white w-full sm:w-auto min-h-[44px]" size="sm">
                            <Link to={`/courses/${course.id}`}>
                              {t('courses.view_all', 'Xem chi tiết khóa học')}
                            </Link>
                          </Button>
                        </motion.div>
                      </div>
                    )}
                  </CardFooter>
                </Card>
              </motion.div>
            ))
          ) : (
            <div className="col-span-3 text-center py-16">
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                  <BookOpen className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{t("courses.no_results", "Không tìm thấy khóa học phù hợp")}</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  {t('courses.no_results', 'Không tìm thấy khóa học phù hợp')}
                </p>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button className="mt-6 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white" onClick={() => setSearchTerm("")}>
                    {t('courses.view_all', 'Xem chi tiết khóa học')}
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