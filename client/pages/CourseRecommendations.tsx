import { useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { coursesApi, userApi } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  TrendingUp,
  Clock,
  Users,
  Star,
  ArrowRight,
  Loader2,
  AlertCircle,
  BookOpen,
  Target,
} from 'lucide-react';
import { toast } from 'sonner';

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
}

interface UserSkill {
  skill: {
    id: string;
    name: string;
    category?: string;
  };
  proficiency?: number;
}

export default function CourseRecommendations() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recommendedCourses, setRecommendedCourses] = useState<Course[]>([]);
  const [userSkills, setUserSkills] = useState<UserSkill[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      setIsLoading(true);
      
      // Fetch user skills
      const skillsResponse = await userApi.getMySkills();
      setUserSkills(skillsResponse.data || []);

      // Fetch recommended courses
      const coursesResponse = await coursesApi.getRecommended();
      setRecommendedCourses(coursesResponse.courses || []);
    } catch (error: any) {
      console.error('Failed to fetch recommendations:', error);
      toast.error('Không thể tải khóa học đề xuất');
    } finally {
      setIsLoading(false);
    }
  };

  const getMissingSkills = () => {
    // Find skills mentioned in recommended courses that user doesn't have
    const currentSkillNames = new Set(userSkills.map(us => us.skill.name.toLowerCase()));
    const missingSkills = new Set<string>();

    recommendedCourses.forEach(course => {
      course.skills?.forEach(skill => {
        if (!currentSkillNames.has(skill.toLowerCase())) {
          missingSkills.add(skill);
        }
      });
    });

    return Array.from(missingSkills);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const missingSkills = getMissingSkills();

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold flex items-center gap-3 mb-2">
            <GraduationCap className="h-10 w-10 text-primary" />
            Khóa học đề xuất
          </h1>
          <p className="text-lg text-muted-foreground">
            Các khóa học được chọn lọc dựa trên kỹ năng và mục tiêu nghề nghiệp của bạn
          </p>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-500/10 rounded-lg">
                  <BookOpen className="h-6 w-6 text-blue-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{recommendedCourses.length}</p>
                  <p className="text-sm text-muted-foreground">Khóa học đề xuất</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-500/10 rounded-lg">
                  <Target className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{userSkills.length}</p>
                  <p className="text-sm text-muted-foreground">Kỹ năng hiện tại</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-500/10 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-purple-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{missingSkills.length}</p>
                  <p className="text-sm text-muted-foreground">Kỹ năng cần học</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Missing Skills Alert */}
        {missingSkills.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <Card className="border-orange-500/20 bg-orange-500/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-500">
                  <AlertCircle className="h-5 w-5" />
                  Kỹ năng đang thiếu
                </CardTitle>
                <CardDescription>
                  Các kỹ năng này đang được yêu cầu trong các công việc phù hợp với bạn
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {missingSkills.map((skill, index) => (
                    <Badge
                      key={index}
                      variant="outline"
                      className="border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-300"
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Recommended Courses */}
        {recommendedCourses.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {recommendedCourses.map((course, index) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
              >
                <Card className="h-full flex flex-col hover:shadow-lg transition-shadow cursor-pointer group">
                  <div className="relative overflow-hidden">
                    <img
                      src={course.image}
                      alt={course.title}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <Badge
                      className={`absolute top-3 left-3 ${getLevelColor(course.level)}`}
                      variant="outline"
                    >
                      {course.level}
                    </Badge>
                  </div>

                  <CardHeader>
                    <CardTitle className="line-clamp-2 group-hover:text-primary transition-colors">
                      {course.title}
                    </CardTitle>
                    <CardDescription className="line-clamp-2">
                      {course.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="flex-1 flex flex-col justify-between">
                    <div className="space-y-3 mb-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>{course.duration}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Users className="h-4 w-4" />
                        <span>{course.students.toLocaleString()} học viên</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-medium">{course.rating}</span>
                      </div>

                      {/* Skills */}
                      {course.skills && course.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-2">
                          {course.skills.slice(0, 3).map((skill, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                          {course.skills.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{course.skills.length - 3}
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3 pt-3 border-t">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Giá</span>
                        <span className="text-lg font-bold text-primary">
                          {formatPrice(course.price)}
                        </span>
                      </div>
                      <Button
                        className="w-full group"
                        onClick={() => navigate(`/courses/${course.slug}`)}
                      >
                        Xem chi tiết
                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <GraduationCap className="h-16 w-16 text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">
                  Chưa có khóa học đề xuất
                </h3>
                <p className="text-muted-foreground text-center mb-6 max-w-md">
                  Hãy cập nhật kỹ năng và thông tin hồ sơ để nhận được các khóa học phù hợp
                </p>
                <div className="flex gap-3">
                  <Button onClick={() => navigate('/profile')} variant="outline">
                    Cập nhật hồ sơ
                  </Button>
                  <Button onClick={() => navigate('/courses')}>
                    Xem tất cả khóa học
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
