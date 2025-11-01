import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Building2, 
  MapPin, 
  Users, 
  Calendar,
  Briefcase,
  ArrowLeft,
  Loader2,
  Globe,
  Mail,
  Phone,
  Heart,
  Share2,
  TrendingUp,
  UserCheck,
  Clock
} from 'lucide-react';
import { companiesApi } from '@/lib/api';
import { toast } from 'sonner';

interface Skill {
  id: string;
  name: string;
  category?: string;
}

interface Job {
  id: string;
  title: string;
  description: string;
  location: string;
  type: string;
  experienceLevel?: string;
  salaryMin?: number;
  salaryMax?: number;
  deadline?: string;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  skills: Skill[];
  applications?: Array<{ id: string }>;
}

interface Industry {
  id: string;
  name: string;
  description?: string;
}

interface Company {
  id: string;
  name: string;
  website?: string;
  logoUrl?: string;
  description?: string;
  size?: string;
  founded?: number;
  location?: string;
  industryId?: string;
  createdAt: string;
  updatedAt: string;
  industry?: Industry;
  jobs?: Job[];
}

const jobTypeLabels: Record<string, string> = {
  FULL_TIME: 'Toàn thời gian',
  PART_TIME: 'Bán thời gian',
  CONTRACT: 'Hợp đồng',
  INTERNSHIP: 'Thực tập',
  REMOTE: 'Làm từ xa',
};

const experienceLevelLabels: Record<string, string> = {
  ENTRY: 'Mới bắt đầu',
  JUNIOR: 'Junior',
  MID: 'Middle',
  SENIOR: 'Senior',
  LEAD: 'Lead',
  EXECUTIVE: 'Điều hành',
};

export default function CompanyDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch company details
  useEffect(() => {
    const fetchCompanyDetail = async () => {
      if (!id) {
        setError('Company ID not found');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await companiesApi.getById(id);
        // Fix: Access the company property from the response
        setCompany(response.company || response);
      } catch (err) {
        console.error('Error fetching company:', err);
        setError(err instanceof Error ? err.message : 'Failed to load company');
        toast.error('Không thể tải thông tin công ty');
      } finally {
        setLoading(false);
      }
    };

    fetchCompanyDetail();
  }, [id]);

  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return 'Thỏa thuận';
    if (min && max) {
      return `${min.toLocaleString('vi-VN')} - ${max.toLocaleString('vi-VN')} VND`;
    }
    if (min) return `Từ ${min.toLocaleString('vi-VN')} VND`;
    if (max) return `Đến ${max.toLocaleString('vi-VN')} VND`;
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
    toast.success(isFavorite ? 'Đã bỏ yêu thích công ty' : 'Đã thêm công ty vào yêu thích');
  };

  const shareCompany = () => {
    if (navigator.share && company) {
      navigator.share({
        title: company.name,
        text: `Xem thông tin công ty ${company.name} trên ConnectJobs`,
        url: window.location.href,
      }).catch(() => {
        // Fallback nếu trình duyệt không hỗ trợ share
        copyToClipboard();
      });
    } else {
      copyToClipboard();
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Đã sao chép đường dẫn vào clipboard');
  };

  // Loading state
  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex justify-center items-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2 text-muted-foreground">Đang tải...</span>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !company) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <Button 
          variant="ghost" 
          className="mb-6"
          onClick={() => navigate('/companies')}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Quay lại danh sách
        </Button>
        <Card>
          <CardContent className="py-12 text-center">
            <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">
              {error || 'Không tìm thấy công ty'}
            </h3>
            <Button onClick={() => navigate('/companies')} className="mt-4">
              Xem danh sách công ty
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Calculate statistics
  const totalJobs = company.jobs?.length || 0;
  const recentJobs = company.jobs?.slice(0, 5) || [];
  const totalApplications = company.jobs?.reduce((sum, job) => sum + (job.applications?.length || 0), 0) || 0;

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <Button 
        variant="ghost" 
        className="mb-6"
        onClick={() => navigate('/companies')}
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Quay lại danh sách
      </Button>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="h-24 w-24 rounded-lg overflow-hidden bg-muted flex items-center justify-center">
              {company.logoUrl ? (
                <img 
                  src={company.logoUrl} 
                  alt={company.name} 
                  className="h-full w-full object-cover" 
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center bg-muted">
                  <Building2 className="h-12 w-12 text-muted-foreground" />
                </div>
              )}
            </div>
            <div className="flex-1">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div>
                  <CardTitle className="text-3xl mb-2">{company.name}</CardTitle>
                  <CardDescription className="text-base">
                    {company.industry?.name || 'Chưa cập nhật ngành nghề'}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="icon"
                    onClick={toggleFavorite}
                    className={isFavorite ? "text-red-500 hover:text-red-600" : ""}
                  >
                    <Heart className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`} />
                  </Button>
                  <Button variant="outline" size="icon" onClick={shareCompany}>
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="flex flex-wrap gap-4 mt-4 text-muted-foreground">
                {company.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    <span>{company.location}</span>
                  </div>
                )}
                {company.founded && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>Thành lập: {company.founded}</span>
                  </div>
                )}
                {company.size && (
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    <span>Quy mô: {company.size}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Tổng quan</TabsTrigger>
              <TabsTrigger value="jobs">Việc làm ({totalJobs})</TabsTrigger>
              <TabsTrigger value="stats">Thống kê</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="space-y-6 mt-6">
              {/* Company Contact Info */}
              {(company.website) && (
                <>
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Thông tin liên hệ</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {company.website && (
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4 text-muted-foreground" />
                          <a 
                            href={company.website} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-primary hover:underline"
                          >
                            {company.website}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                  <Separator />
                </>
              )}

              {/* Description */}
              {company.description && (
                <div>
                  <h3 className="text-lg font-semibold mb-3">Giới thiệu công ty</h3>
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <p className="whitespace-pre-wrap text-muted-foreground leading-relaxed">
                      {company.description}
                    </p>
                  </div>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="jobs" className="mt-6">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">
                    {totalJobs > 0 
                      ? `${totalJobs} vị trí đang tuyển dụng` 
                      : 'Vị trí tuyển dụng'}
                  </h3>
                  {totalJobs > 0 && (
                    <Button 
                      variant="link" 
                      onClick={() => navigate(`/jobs?companyId=${company.id}`)}
                      className="text-primary"
                    >
                      Xem tất cả
                    </Button>
                  )}
                </div>
                
                {totalJobs > 0 ? (
                  <div className="space-y-4 mt-4">
                    {recentJobs.map((job) => (
                      <Card key={job.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                              <h4 className="font-semibold text-lg mb-1">
                                <Button 
                                  variant="link" 
                                  className="p-0 h-auto font-semibold"
                                  onClick={() => navigate(`/jobs/${job.id}`)}
                                >
                                  {job.title}
                                </Button>
                              </h4>
                              <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <MapPin className="h-4 w-4" />
                                  {job.location}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Briefcase className="h-4 w-4" />
                                  {jobTypeLabels[job.type] || job.type}
                                </span>
                                {job.salaryMin || job.salaryMax ? (
                                  <span className="flex items-center gap-1">
                                    <span className="font-medium text-primary">
                                      {formatSalary(job.salaryMin, job.salaryMax)}
                                    </span>
                                  </span>
                                ) : null}
                                {job.experienceLevel && (
                                  <span className="flex items-center gap-1">
                                    <span>{experienceLevelLabels[job.experienceLevel] || job.experienceLevel}</span>
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-2">
                                {job.deadline && (
                                  <span>
                                    Hạn nộp: {formatDate(job.deadline)}
                                  </span>
                                )}
                                <span>
                                  Đăng ngày: {formatDate(job.createdAt)}
                                </span>
                              </div>
                              {job.skills && job.skills.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-2">
                                  {job.skills.slice(0, 3).map((skill) => (
                                    <Badge key={skill.id} variant="secondary" className="text-xs">
                                      {skill.name}
                                    </Badge>
                                  ))}
                                  {job.skills.length > 3 && (
                                    <Badge variant="secondary" className="text-xs">
                                      +{job.skills.length - 3}
                                    </Badge>
                                  )}
                                </div>
                              )}
                            </div>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => navigate(`/jobs/${job.id}`)}
                            >
                              Xem chi tiết
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Công ty này hiện chưa có vị trí tuyển dụng nào
                    </p>
                  </div>
                )}
              </div>
            </TabsContent>
            
            <TabsContent value="stats" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2 mb-2">
                      <Briefcase className="h-5 w-5 text-primary" />
                      <span className="text-sm text-muted-foreground">Việc làm</span>
                    </div>
                    <p className="text-2xl font-bold">{totalJobs}</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2 mb-2">
                      <UserCheck className="h-5 w-5 text-primary" />
                      <span className="text-sm text-muted-foreground">Ứng viên</span>
                    </div>
                    <p className="text-2xl font-bold">{totalApplications}</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="h-5 w-5 text-primary" />
                      <span className="text-sm text-muted-foreground">Tỷ lệ phản hồi</span>
                    </div>
                    <p className="text-2xl font-bold">
                      {totalJobs > 0 ? `${Math.round((totalApplications / totalJobs) * 100)}%` : '0%'}
                    </p>
                  </CardContent>
                </Card>
              </div>
              
              <div className="mt-6">
                <h3 className="text-lg font-semibold mb-3">Thống kê việc làm</h3>
                {totalJobs > 0 ? (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span>Việc làm mới nhất</span>
                      <span className="font-medium">
                        {recentJobs.length > 0 ? formatDate(recentJobs[0].createdAt) : 'Không có'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Loại việc làm phổ biến</span>
                      <span className="font-medium">
                        {(() => {
                          const typeCounts: Record<string, number> = {};
                          company.jobs?.forEach(job => {
                            typeCounts[job.type] = (typeCounts[job.type] || 0) + 1;
                          });
                          const mostCommonType = Object.entries(typeCounts)
                            .sort(([,a], [,b]) => b - a)[0]?.[0] || 'Không xác định';
                          return jobTypeLabels[mostCommonType] || mostCommonType;
                        })()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Mức lương trung bình</span>
                      <span className="font-medium">
                        {(() => {
                          const jobsWithSalary = company.jobs?.filter(job => job.salaryMin || job.salaryMax) || [];
                          if (jobsWithSalary.length === 0) return 'Chưa cập nhật';
                          
                          const totalSalary = jobsWithSalary.reduce((sum, job) => {
                            const avg = ((job.salaryMin || 0) + (job.salaryMax || job.salaryMin || 0)) / 2;
                            return sum + avg;
                          }, 0);
                          
                          const avgSalary = totalSalary / jobsWithSalary.length;
                          return `${Math.round(avgSalary).toLocaleString('vi-VN')} VND`;
                        })()}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <Clock className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">
                      Chưa có dữ liệu thống kê
                    </p>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}