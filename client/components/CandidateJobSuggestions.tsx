import { useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { jobsApi, userApi } from '@/lib/api';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Briefcase, 
  MapPin, 
  DollarSign, 
  Clock, 
  Star,
  ExternalLink,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

interface Job {
  id: string;
  title: string;
  company: {
    id: string;
    name: string;
    logoUrl?: string;
  };
  location: string;
  salaryMin?: number;
  salaryMax?: number;
  type: string;
  experienceLevel: string;
  skills: Array<{name: string}>;
  createdAt: string;
  matchScore?: number;
}

export default function CandidateJobSuggestions() {
  const { t } = useTranslation();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [userSkills, setUserSkills] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.role === 'CANDIDATE') {
      fetchCandidateData();
    }
  }, [user]);

  const fetchCandidateData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('[CandidateJobSuggestions] Fetching candidate data for user:', user?.id);
      
      // Fetch user skills
      const skillsResponse = await userApi.getMySkills();
      const skills = skillsResponse.data?.map((skill: any) => skill.skill.name) || [];
      setUserSkills(skills);
      console.log('[CandidateJobSuggestions] User skills:', skills);
      
      // Fetch recommended jobs from API
      console.log('[CandidateJobSuggestions] Fetching recommendations from /api/user/recommendations');
      const response = await fetch('/api/user/recommendations', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      console.log('[CandidateJobSuggestions] Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('[CandidateJobSuggestions] Recommended jobs from API:', data.data?.length || 0);
        console.log('[CandidateJobSuggestions] Raw job data:', JSON.stringify(data.data, null, 2));
        
        // Format jobs data to match our interface - use backend's matchScore
        const formattedJobs: Job[] = data.data.map((job: any) => ({
          id: job.id,
          title: job.title,
          company: {
            id: job.company.id,
            name: job.company.name,
            logoUrl: job.company.logoUrl,
          },
          location: job.location,
          salaryMin: job.salaryMin,
          salaryMax: job.salaryMax,
          type: job.type,
          experienceLevel: job.experienceLevel,
          skills: job.skills || [],
          createdAt: job.createdAt,
          // Use backend's matchScore (includes both skill and location matching)
          matchScore: job.matchScore || calculateMatchScore(job.skills || [], skills),
        }));
        setJobs(formattedJobs);
        console.log('[CandidateJobSuggestions] Formatted jobs count:', formattedJobs.length);
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('[CandidateJobSuggestions] API error:', response.status, errorData);
        throw new Error(errorData.error || 'Failed to fetch recommendations');
      }
    } catch (error) {
      console.error('[CandidateJobSuggestions] Error fetching candidate data:', error);
      const errorMessage = error instanceof Error ? error.message : 'Không thể tải đề xuất công việc';
      setError(errorMessage);
      toast.error(errorMessage);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  // Simple function to calculate match score based on skills
  const calculateMatchScore = (jobSkills: Array<{name: string}>, userSkills: string[]): number => {
    if (jobSkills.length === 0) return 0;
    
    const matchingSkills = jobSkills.filter(skill => 
      userSkills.includes(skill.name)
    ).length;
    
    return Math.round((matchingSkills / jobSkills.length) * 100);
  };

  const formatSalary = (min?: number, max?: number): string => {
    if (!min && !max) return 'Thỏa thuận';
    
    if (min && max) {
      const minFormatted = (min / 1000000).toFixed(0);
      const maxFormatted = (max / 1000000).toFixed(0);
      return `${minFormatted} - ${maxFormatted} triệu`;
    }
    
    if (min) {
      return `Từ ${(min / 1000000).toFixed(0)} triệu`;
    }
    
    return `Đến ${(max! / 1000000).toFixed(0)} triệu`;
  };

  const formatDate = (dateString: string): string => {
    const now = new Date();
    const created = new Date(dateString);
    const diffInDays = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Hôm nay';
    if (diffInDays === 1) return '1 ngày trước';
    if (diffInDays < 7) return `${diffInDays} ngày trước`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} tuần trước`;
    return `${Math.floor(diffInDays / 30)} tháng trước`;
  };

  const handleViewJob = (jobId: string) => {
    console.log('Navigating to job:', jobId);
    // Ensure jobId is a valid string
    if (jobId && typeof jobId === 'string') {
      navigate(`/jobs/${jobId}`);
    } else {
      console.error('Invalid job ID:', jobId);
    }
  };

  const handleViewAllJobs = () => {
    navigate('/jobs');
  };

  if (user?.role !== 'CANDIDATE') {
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
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Briefcase className="h-6 w-6 text-primary" />
          {t("candidate.suggestions.title", "Công việc phù hợp với bạn")}
        </h2>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-sm">
            {t("candidate.suggestions.jobs_count", "{{count}} công việc", { count: jobs.length })}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchCandidateData}
            disabled={loading}
            title="Làm mới danh sách gợi ý"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {error && jobs.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mb-4" />
            <h3 className="text-lg font-semibold mb-2">Không thể tải dữ liệu</h3>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={fetchCandidateData}>
              Thử lại
            </Button>
          </CardContent>
        </Card>
      ) : jobs.length === 0 && !loading ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Briefcase className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Chưa có công việc phù hợp</h3>
            <p className="text-muted-foreground mb-4">
              Có thể do một trong các nguyên nhân sau:
            </p>
            <div className="text-left space-y-2 mb-6 max-w-md">
              <div className="flex items-start gap-2">
                <span className="text-red-500 font-bold">•</span>
                <p className="text-sm">Bạn chưa cập nhật kỹ năng trong hồ sơ</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-red-500 font-bold">•</span>
                <p className="text-sm">Chưa có công việc nào phù hợp với kỹ năng của bạn</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-red-500 font-bold">•</span>
                <p className="text-sm">Tất cả công việc phù hợp bạn đã ứng tuyển rồi</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => navigate('/profile')}>
                Cập nhật hồ sơ và kỹ năng
              </Button>
              <Button variant="outline" onClick={fetchCandidateData}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Làm mới
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : jobs.length > 0 ? (
        <div className="space-y-4">
          {jobs.map((job, index) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{job.title}</CardTitle>
                      <p className="text-sm text-muted-foreground">{job.company.name}</p>
                    </div>
                    {job.matchScore && (
                      <Badge 
                        variant="secondary" 
                        className={`flex items-center gap-1 ${
                          job.matchScore >= 90 
                            ? 'bg-green-500/10 text-green-500 border-green-500/20' 
                            : job.matchScore >= 80 
                              ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' 
                              : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                        }`}
                      >
                        <Star className="h-3 w-3 fill-current" />
                        {job.matchScore}%
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>{job.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <DollarSign className="h-4 w-4" />
                        <span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>{formatDate(job.createdAt)}</span>
                      </div>
                    </div>
                    
                    {job.skills && job.skills.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {job.skills.slice(0, 5).map((skill, idx) => (
                          <Badge 
                            key={idx} 
                            variant={userSkills.includes(skill.name) ? "default" : "outline"} 
                            className="text-xs"
                          >
                            {skill.name}
                          </Badge>
                        ))}
                        {job.skills.length > 5 && (
                          <Badge variant="outline" className="text-xs">
                            +{job.skills.length - 5}
                          </Badge>
                        )}
                      </div>
                    )}
                    
                    <div className="flex gap-2">
                      <Button 
                        onClick={() => {
                          console.log('View job button clicked, job id:', job.id);
                          handleViewJob(job.id);
                        }}
                        size="sm"
                        className="flex-1"
                      >
                        Xem chi tiết công việc
                        <ExternalLink className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          
          <div className="text-center pt-4">
            <Button variant="outline" onClick={handleViewAllJobs}>
              Xem tất cả công việc
            </Button>
          </div>
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Briefcase className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Chưa có công việc phù hợp</h3>
            <p className="text-muted-foreground mb-4">
              Hãy cập nhật hồ sơ và kỹ năng của bạn để nhận được công việc phù hợp.
            </p>
            <div className="flex gap-2">
              <Button onClick={() => navigate('/profile')}>
                Cập nhật hồ sơ
              </Button>
              <Button variant="outline" onClick={fetchCandidateData}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Làm mới
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}