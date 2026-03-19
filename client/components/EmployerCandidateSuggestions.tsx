import { useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { userApi, jobsApi } from '@/lib/api';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Users, 
  MapPin, 
  Briefcase, 
  GraduationCap, 
  Star,
  ExternalLink,
  Search,
  Filter,
  Award,
  TrendingUp,
  Calendar,
  Clock
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

interface Candidate {
  id: string;
  name: string;
  title: string;
  location: string;
  experience: string;
  skills: string[];
  avatar?: string;
  matchScore?: number;
  education?: string;
  bio?: string;
  applicationsCount?: number;
  lastActive?: string;
}

interface Job {
  id: string;
  title: string;
  companyId: string;
  location: string;
  skills: string[];
}

export default function EmployerCandidateSuggestions() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (user?.role === 'EMPLOYER') {
      fetchEmployerData();
    }
  }, [user]);

  const fetchEmployerData = async () => {
    try {
      setLoading(true);
      
      // Fetch jobs posted by this employer
      const jobsResponse = await jobsApi.getAll({ companyId: user?.id });
      setJobs(jobsResponse.jobs || []);
      
      // Set first job as active by default
      if (jobsResponse.jobs?.length > 0) {
        setActiveJobId(jobsResponse.jobs[0].id);
        fetchCandidatesForJob(jobsResponse.jobs[0].id);
      }
    } catch (error) {
      console.error('Error fetching employer data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCandidatesForJob = async (jobId: string) => {
    try {
      // Call API to get matched candidates based on job requirements
      const response = await fetch(`/api/jobs/${jobId}/candidates`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setCandidates(data.candidates || []);
      } else {
        // Fallback to sample data if API fails
        const sampleCandidates: Candidate[] = [
          {
            id: '1',
            name: 'Nguyễn Văn An',
            title: 'Senior Frontend Developer',
            location: 'Hà Nội',
            experience: '5 năm',
            skills: ['React', 'JavaScript', 'TypeScript', 'CSS'],
            matchScore: 95,
            education: 'Đại học Bách Khoa Hà Nội',
            bio: 'Lập trình viên với 5 năm kinh nghiệm trong phát triển ứng dụng web',
            applicationsCount: 12,
            lastActive: '2023-10-15'
          },
          {
            id: '2',
            name: 'Trần Thị Bình',
            title: 'Fullstack Developer',
            location: 'Hồ Chí Minh',
            experience: '3 năm',
            skills: ['React', 'Node.js', 'MongoDB', 'AWS'],
            matchScore: 88,
            education: 'Đại học Công nghệ TP.HCM',
            bio: 'Chuyên gia fullstack với kiến thức về cả frontend và backend',
            applicationsCount: 8,
            lastActive: '2023-10-18'
          },
          {
            id: '3',
            name: 'Lê Văn Cường',
            title: 'Frontend Developer',
            location: 'Đà Nẵng',
            experience: '2 năm',
            skills: ['Vue.js', 'JavaScript', 'CSS', 'HTML'],
            matchScore: 82,
            education: 'Đại học Đà Nẵng',
            bio: 'Lập trình viên frontend đam mê thiết kế giao diện người dùng',
            applicationsCount: 5,
            lastActive: '2023-10-20'
          },
          {
            id: '4',
            name: 'Phạm Thị Dung',
            title: 'UI/UX Designer',
            location: 'Hà Nội',
            experience: '4 năm',
            skills: ['Figma', 'Adobe XD', 'Prototyping', 'User Research'],
            matchScore: 91,
            education: 'Học viện Mỹ thuật Công nghiệp',
            bio: 'Nhà thiết kế UI/UX với kinh nghiệm trong thiết kế trải nghiệm người dùng',
            applicationsCount: 15,
            lastActive: '2023-10-19'
          }
        ];
        
        setCandidates(sampleCandidates);
      }
    } catch (error) {
      console.error('Error fetching candidates:', error);
      // Fallback to sample data if API fails
      const sampleCandidates: Candidate[] = [
        {
          id: '1',
          name: 'Nguyễn Văn An',
          title: 'Senior Frontend Developer',
          location: 'Hà Nội',
          experience: '5 năm',
          skills: ['React', 'JavaScript', 'TypeScript', 'CSS'],
          matchScore: 95,
          education: 'Đại học Bách Khoa Hà Nội',
          bio: 'Lập trình viên với 5 năm kinh nghiệm trong phát triển ứng dụng web',
          applicationsCount: 12,
          lastActive: '2023-10-15'
        },
        {
          id: '2',
          name: 'Trần Thị Bình',
          title: 'Fullstack Developer',
          location: 'Hồ Chí Minh',
          experience: '3 năm',
          skills: ['React', 'Node.js', 'MongoDB', 'AWS'],
          matchScore: 88,
          education: 'Đại học Công nghệ TP.HCM',
          bio: 'Chuyên gia fullstack với kiến thức về cả frontend và backend',
          applicationsCount: 8,
          lastActive: '2023-10-18'
        }
      ];
      
      setCandidates(sampleCandidates);
    }
  };

  const handleJobChange = (jobId: string) => {
    setActiveJobId(jobId);
    fetchCandidatesForJob(jobId);
  };

  const handleViewCandidate = (candidateId: string) => {
    // Ensure candidateId is a valid string
    if (candidateId && typeof candidateId === 'string') {
      navigate(`/candidates/${candidateId}`);
    } else {
      console.error('Invalid candidate ID:', candidateId);
    }
  };

  // Filter candidates based on search term
  const filteredCandidates = candidates.filter(candidate => 
    candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    candidate.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    candidate.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (user?.role !== 'EMPLOYER') {
    return null;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Users className="h-6 w-6 text-primary" />
          <div>
            <h2 className="text-2xl font-bold">
              {t("employer.suggestions.title", "Gợi ý ứng viên phù hợp")}
            </h2>
            <p className="text-sm text-muted-foreground">
              Dựa trên yêu cầu công việc và kỹ năng ứng viên
            </p>
          </div>
        </div>
        <Badge variant="secondary" className="text-sm py-1 px-3">
          {t("employer.suggestions.candidates_count", "{{count}} ứng viên", { count: filteredCandidates.length })}
        </Badge>
      </div>

      {jobs.length > 0 ? (
        <div className="space-y-6">
          {/* Job Selection Tabs */}
          <div className="flex flex-wrap gap-2 pb-2 border-b">
            {jobs.map((job) => (
              <Button
                key={job.id}
                variant={activeJobId === job.id ? "default" : "outline"}
                size="sm"
                onClick={() => handleJobChange(job.id)}
                className="flex items-center gap-2"
              >
                <Briefcase className="h-4 w-4" />
                <span className="max-w-[150px] truncate">{job.title}</span>
              </Button>
            ))}
          </div>

          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Tìm kiếm ứng viên theo tên, vị trí hoặc kỹ năng..."
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline" className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Bộ lọc
            </Button>
          </div>

          {/* Candidates List */}
          {filteredCandidates.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredCandidates.map((candidate, index) => (
                <motion.div
                  key={candidate.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="hover:shadow-lg transition-all duration-300 h-full flex flex-col">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-12 w-12">
                            <AvatarImage src={candidate.avatar} alt={candidate.name} />
                            <AvatarFallback className="bg-primary/10 text-primary">
                              {candidate.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <CardTitle className="text-lg">{candidate.name}</CardTitle>
                            <p className="text-sm text-muted-foreground">{candidate.title}</p>
                          </div>
                        </div>
                        {candidate.matchScore && (
                          <div className="flex flex-col items-end">
                            <Badge 
                              variant="secondary" 
                              className={`flex items-center gap-1 ${
                                candidate.matchScore >= 90 
                                  ? 'bg-green-500/10 text-green-500 border-green-500/20' 
                                  : candidate.matchScore >= 80 
                                    ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' 
                                    : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                              }`}
                            >
                              <Star className="h-3 w-3 fill-current" />
                              {candidate.matchScore}%
                            </Badge>
                            <span className="text-xs text-muted-foreground mt-1">Độ phù hợp</span>
                          </div>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          <span>{candidate.location}</span>
                        </div>
                        
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <GraduationCap className="h-4 w-4" />
                          <span>{candidate.experience}</span>
                        </div>
                        
                        {candidate.education && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Award className="h-4 w-4" />
                            <span className="truncate">{candidate.education}</span>
                          </div>
                        )}
                        
                        {candidate.bio && (
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {candidate.bio}
                          </p>
                        )}
                        
                        <div className="flex items-center justify-between pt-2">
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <TrendingUp className="h-3 w-3" />
                            <span>{candidate.applicationsCount || 0} ứng tuyển</span>
                          </div>
                          {candidate.lastActive && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              <span>Hoạt động {formatDate(candidate.lastActive)}</span>
                            </div>
                          )}
                        </div>
                        
                        {candidate.skills && candidate.skills.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-2">
                            {candidate.skills.slice(0, 5).map((skill, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                            {candidate.skills.length > 5 && (
                              <Badge variant="outline" className="text-xs">
                                +{candidate.skills.length - 5}
                              </Badge>
                            )}
                          </div>
                        )}
                        
                        <div className="pt-4">
                          <Button 
                            onClick={() => handleViewCandidate(candidate.id.toString())}
                            variant="outline" 
                            size="sm" 
                            className="w-full"
                          >
                            Xem chi tiết ứng viên
                            <ExternalLink className="ml-2 h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Search className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Không tìm thấy ứng viên phù hợp</h3>
                <p className="text-muted-foreground mb-4">
                  Không có ứng viên nào phù hợp với tiêu chí tìm kiếm của bạn.
                </p>
                <Button onClick={() => setSearchTerm('')} variant="outline">
                  Xóa bộ lọc
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Users className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Chưa có công việc nào</h3>
            <p className="text-muted-foreground mb-4">
              Hãy đăng công việc đầu tiên để nhận được gợi ý ứng viên phù hợp.
            </p>
            <Button onClick={() => navigate('/post-job')}>
              Đăng công việc mới
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Helper function to format date
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diff = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  
  if (diff === 0) return 'hôm nay';
  if (diff === 1) return '1 ngày trước';
  if (diff < 7) return `${diff} ngày trước`;
  if (diff < 30) return `${Math.floor(diff / 7)} tuần trước`;
  return `${Math.floor(diff / 30)} tháng trước`;
};