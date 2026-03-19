import { useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { coursesApi } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BookOpen, Clock, Users, Star, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';

interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  level: string;
  price: number;
  duration: string;
  students: number;
  rating: number;
  image: string;
  instructor: string;
  skills: string[];
  facebookUrl?: string;
}

export default function CourseRecommendationPopup() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);
  const [recommendedCourse, setRecommendedCourse] = useState<Course | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Always show popup to authenticated users
    if (user) {
      fetchRecommendedCourse();
      setIsOpen(true);
    }
  }, [user]);

  const fetchRecommendedCourse = async () => {
    try {
      setIsLoading(true);
      // Get recommended courses
      const response = await coursesApi.getRecommended();
      
      // Select the first recommended course or a random one if multiple exist
      if (response.courses && response.courses.length > 0) {
        const course = response.courses[0];
        setRecommendedCourse({
          ...course,
          image: course.image || 'https://images.unsplash.com/photo-1633356122102-3fe601e05bd2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80',
          facebookUrl: 'https://www.facebook.com/share/v/1Geubo9faK/'
        });
      } else {
        // If no recommended courses, get all courses and pick a random one
        const allCoursesResponse = await coursesApi.getAll();
        if (allCoursesResponse.courses && allCoursesResponse.courses.length > 0) {
          // Pick a random course
          const randomIndex = Math.floor(Math.random() * allCoursesResponse.courses.length);
          const course = allCoursesResponse.courses[randomIndex];
          setRecommendedCourse({
            ...course,
            image: course.image || 'https://images.unsplash.com/photo-1633356122102-3fe601e05bd2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80',
            facebookUrl: 'https://www.facebook.com/share/v/1Geubo9faK/'
          });
        }
      }
    } catch (error) {
      console.error('Failed to fetch recommended course:', error);
      // Show a default course as fallback
      setRecommendedCourse({
        id: 'default',
        title: t("course.react.title", 'Khóa học lập trình React cho người mới bắt đầu'),
        slug: 'react-beginner',
        description: t("course.react.description", 'Khóa học toàn diện về React, từ cơ bản đến nâng cao, giúp bạn xây dựng ứng dụng web hiện đại.'),
        level: t("course.level.beginner", 'Cơ bản'),
        price: 0,
        duration: t("course.duration.weeks", '8 tuần'),
        students: 1250,
        rating: 4.8,
        image: 'https://images.unsplash.com/photo-1633356122102-3fe601e05bd2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80',
        instructor: t("course.instructor.default", 'Nguyễn Văn A'),
        skills: ['React', 'JavaScript', 'Frontend'],
        facebookUrl: 'https://www.facebook.com/share/v/1Geubo9faK/'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    // For persistent popup, we don't mark it as shown
    // localStorage.setItem('courseRecommendationPopupShown', 'true');
  };

  const handleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  const handleViewCourse = () => {
    if (recommendedCourse?.facebookUrl) {
      window.open(recommendedCourse.facebookUrl, '_blank');
    }
    handleClose();
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Cơ bản':
        return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'Nâng cao':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'Chuyên gia':
        return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      default:
        return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  if (!isOpen || isLoading) {
    return null;
  }

  // If no course is available even after fallback, don't show popup
  if (!recommendedCourse) {
    return null;
  }

  // If minimized, show a small header only
  if (isMinimized) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed bottom-4 right-4 z-50"
      >
        <Card className="overflow-hidden border-0 bg-gradient-to-r from-blue-600 to-purple-600 shadow-xl rounded-2xl w-72 sm:w-80">
          <div 
            onClick={handleMinimize}
            className="p-3 sm:p-4 flex items-center justify-between text-white cursor-pointer hover:bg-white/10 transition-all duration-300 rounded-2xl"
          >
            <div className="flex items-center min-w-0">
              <div className="flex-shrink-0 bg-white/30 rounded-xl p-2 mr-3 transition-all duration-300 hover:scale-110">
                <BookOpen className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <span className="text-xs sm:text-sm font-medium truncate">{recommendedCourse.title}</span>
            </div>
            <div className="flex gap-1 sm:gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleMinimize();
                }}
                className="rounded-full p-1 sm:p-1.5 hover:bg-white/30 transition-all duration-300 transform hover:scale-110"
                aria-label={t("course.popup.expand", "Mở rộng")}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 3 21 3 21 9"></polyline>
                  <polyline points="9 21 3 21 3 15"></polyline>
                  <line x1="21" y1="3" x2="14" y2="10"></line>
                  <line x1="3" y1="21" x2="10" y2="14"></line>
                </svg>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleClose();
                }}
                className="rounded-full p-1 sm:p-1.5 hover:bg-white/30 transition-all duration-300 transform hover:scale-110"
                aria-label={t("course.popup.close", "Đóng")}
              >
                <X className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </div>
          </div>
        </Card>
      </motion.div>
    );
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-md max-h-[90vh] overflow-y-auto"
          >
            <Card className="overflow-hidden border-0 bg-gradient-to-br from-white to-gray-50 shadow-2xl rounded-2xl sm:rounded-3xl dark:from-background dark:to-muted">
              {/* Header with decorative elements */}
              <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 p-4 sm:p-6 text-white rounded-t-2xl sm:rounded-t-3xl">
                <div className="absolute -top-6 -right-6 h-16 w-16 sm:h-24 sm:w-24 rounded-full bg-white/20 animate-pulse" />
                <div className="absolute -bottom-4 -left-4 h-12 w-12 sm:h-16 sm:w-16 rounded-full bg-white/20 animate-pulse" />
                
                <div className="relative z-10">
                  <div className="flex items-start justify-between">
                    <div>
                      <Badge className="mb-1 sm:mb-2 bg-white/30 hover:bg-white/40 text-[10px] sm:text-xs px-2 py-0.5 sm:px-3 sm:py-1.5 rounded-full transition-all duration-300 transform hover:scale-105">
                        <BookOpen className="mr-1 h-3 w-3 sm:mr-1.5 sm:h-3.5 sm:w-3.5" />
                        Khóa học đề xuất
                      </Badge>
                      <h2 className="text-base sm:text-xl font-bold leading-tight">{recommendedCourse.title}</h2>
                    </div>
                    <div className="flex gap-1 sm:gap-1.5">
                      <button
                        onClick={handleMinimize}
                        className="rounded-full p-1.5 sm:p-2 hover:bg-white/30 transition-all duration-300 transform hover:scale-110"
                        aria-label="Thu nhỏ"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="5" y1="12" x2="19" y2="12"></line>
                        </svg>
                      </button>
                      <button
                        onClick={handleClose}
                        className="rounded-full p-1.5 sm:p-2 hover:bg-white/30 transition-all duration-300 transform hover:scale-110"
                        aria-label="Đóng"
                      >
                        <X className="h-4 w-4 sm:h-5 sm:w-5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 sm:mt-3 text-xs sm:text-sm opacity-90 line-clamp-2 leading-relaxed">
                    {recommendedCourse.description}
                  </p>
                </div>
              </div>

              {/* Course Image */}
              <div className="relative h-32 sm:h-48 overflow-hidden rounded-b-2xl sm:rounded-b-3xl">
                <motion.img
                  src={recommendedCourse.image}
                  alt={recommendedCourse.title}
                  className="h-full w-full object-cover transition-all duration-700 hover:scale-110"
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.3 }}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = 'https://images.unsplash.com/photo-1633356122102-3fe601e05bd2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <Badge
                  className={`absolute top-3 sm:top-4 right-3 sm:right-4 ${getLevelColor(recommendedCourse.level)} font-medium rounded-full px-2.5 py-1 sm:px-3 sm:py-1.5 shadow-lg text-xs sm:text-sm`}
                  variant="outline"
                >
                  {recommendedCourse.level}
                </Badge>
              </div>

              {/* Course Details */}
              <CardContent className="p-4 sm:p-6">
                <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-4 sm:mb-6">
                  <div className="bg-gray-100 rounded-lg p-2 sm:p-3 text-center dark:bg-muted/50">
                    <div className="flex items-center justify-center text-gray-500 mb-1 dark:text-muted-foreground">
                      <Clock className="mr-1 h-3 w-3 sm:mr-1.5 sm:h-4 sm:w-4" />
                      <span className="text-xs font-medium">Thời lượng</span>
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-gray-900 dark:text-foreground">{recommendedCourse.duration}</p>
                  </div>
                  <div className="bg-gray-100 rounded-lg p-2 sm:p-3 text-center dark:bg-muted/50">
                    <div className="flex items-center justify-center text-gray-500 mb-1 dark:text-muted-foreground">
                      <Users className="mr-1 h-3 w-3 sm:mr-1.5 sm:h-4 sm:w-4" />
                      <span className="text-xs font-medium">Học viên</span>
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-gray-900 dark:text-foreground">{recommendedCourse.students.toLocaleString()}</p>
                  </div>
                  <div className="bg-gray-100 rounded-lg p-2 sm:p-3 text-center dark:bg-muted/50">
                    <div className="flex items-center justify-center text-gray-500 mb-1 dark:text-muted-foreground">
                      <Star className="mr-1 h-3 w-3 sm:mr-1.5 sm:h-4 sm:w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-xs font-medium">Đánh giá</span>
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-gray-900 dark:text-foreground">{recommendedCourse.rating}</p>
                  </div>
                </div>

                {/* Skills */}
                {recommendedCourse.skills && recommendedCourse.skills.length > 0 && (
                  <div className="mb-4 sm:mb-6">
                    <h3 className="text-xs sm:text-sm font-semibold text-muted-foreground mb-2 sm:mb-3">Kỹ năng bạn sẽ học:</h3>
                    <div className="flex flex-wrap gap-1.5 sm:gap-2">
                      {recommendedCourse.skills.slice(0, 4).map((skill, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs px-2 py-0.5 sm:px-2.5 sm:py-1">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Instructor */}
                <div className="mb-4 sm:mb-6">
                  <h3 className="text-xs sm:text-sm font-semibold text-muted-foreground mb-2 sm:mb-3">Giảng viên:</h3>
                  <div className="flex items-center">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs sm:text-sm font-semibold mr-2 sm:mr-3">
                      {recommendedCourse.instructor.charAt(0)}
                    </div>
                    <p className="text-sm sm:text-base font-medium">{recommendedCourse.instructor}</p>
                  </div>
                </div>

                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <Button
                    variant="outline"
                    onClick={handleClose}
                    className="w-full h-10 sm:h-12 font-medium rounded-xl transition-all duration-300 hover:shadow-lg text-sm sm:text-base"
                  >
                    <span className="hidden xs:inline">Đóng</span>
                    <span className="xs:hidden">Hủy</span>
                  </Button>
                  <Button
                    onClick={handleViewCourse}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 hover:opacity-90 h-10 sm:h-12 font-medium rounded-xl transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 text-sm sm:text-base"
                  >
                    <span className="hidden xs:inline">Xem khóa học</span>
                    <span className="xs:hidden">Đăng ký</span>
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}