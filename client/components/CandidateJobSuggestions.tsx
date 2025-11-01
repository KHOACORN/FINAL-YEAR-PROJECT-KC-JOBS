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
  ExternalLink
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

interface Job {
  id: string;
  title: string;
  company: {
    id: string;
    name: string;
    logo?: string;
  };
  location: string;
  salaryRange: string;
  type: string;
  experienceLevel: string;
  skills: string[];
  postedAt: string;
  matchScore?: number;
}

export default function CandidateJobSuggestions() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [userSkills, setUserSkills] = useState<string[]>([]);

  useEffect(() => {
    if (user?.role === 'CANDIDATE') {
      fetchCandidateData();
    }
  }, [user]);

  const fetchCandidateData = async () => {
    try {
      setLoading(true);
      
      // Fetch user skills
      const skillsResponse = await userApi.getMySkills();
      const skills = skillsResponse.data?.map((skill: any) => skill.skill.name) || [];
      setUserSkills(skills);
      
      // Fetch recommended jobs
      const jobsResponse = await jobsApi.getAll({});
      // In a real app, this would be a recommendation API
      // For demo, we'll use sample data
      const sampleJobs: Job[] = [
        {
          id: '1',
          title: 'Senior Frontend Developer',
          company: {
            id: '1',
            name: 'TechCorp Việt Nam',
            logo: ''
          },
          location: 'Hà Nội',
          salaryRange: '25-35 triệu',
          type: t("job.type.full_time", "Toàn thời gian"),
          experienceLevel: 'Senior',
          skills: ['React', 'JavaScript', 'TypeScript', 'CSS'],
          postedAt: '2 ngày trước',
          matchScore: 95
        },
        {
          id: '2',
          title: 'Fullstack Developer',
          company: {
            id: '2',
            name: 'Startup HCM',
            logo: ''
          },
          location: 'Hồ Chí Minh',
          salaryRange: '20-30 triệu',
          type: t("job.type.full_time", "Toàn thời gian"),
          experienceLevel: 'Mid-level',
          skills: ['React', 'Node.js', 'MongoDB', 'AWS'],
          postedAt: '1 tuần trước',
          matchScore: 88
        },
        {
          id: '3',
          title: 'Frontend Developer',
          company: {
            id: '3',
            name: 'Design Studio Đà Nẵng',
            logo: ''
          },
          location: 'Đà Nẵng',
          salaryRange: '18-25 triệu',
          type: t("job.type.full_time", "Toàn thời gian"),
          experienceLevel: 'Junior',
          skills: ['Vue.js', 'JavaScript', 'CSS', 'HTML'],
          postedAt: '3 ngày trước',
          matchScore: 82
        },
        {
          id: '4',
          title: 'UI/UX Designer',
          company: {
            id: '4',
            name: 'Creative Agency',
            logo: ''
          },
          location: 'Hà Nội',
          salaryRange: '22-28 triệu',
          type: t("job.type.full_time", "Toàn thời gian"),
          experienceLevel: 'Mid-level',
          skills: ['Figma', 'Adobe XD', 'Prototyping', 'User Research'],
          postedAt: '5 ngày trước',
          matchScore: 91
        }
      ];
      
      setJobs(sampleJobs);
    } catch (error) {
      console.error('Error fetching candidate data:', error);
      setJobs([]);
    } finally {
      setLoading(false);
    }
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
        <Badge variant="secondary" className="text-sm">
          {t("candidate.suggestions.jobs_count", "{{count}} công việc", { count: jobs.length })}
        </Badge>
      </div>

      {jobs.length > 0 ? (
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
                        <span>{job.salaryRange}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>{job.postedAt}</span>
                      </div>
                    </div>
                    
                    {job.skills && job.skills.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {job.skills.slice(0, 5).map((skill, idx) => (
                          <Badge 
                            key={idx} 
                            variant={userSkills.includes(skill) ? "default" : "outline"} 
                            className="text-xs"
                          >
                            {skill}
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
                          handleViewJob(job.id.toString());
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
            <Button onClick={() => navigate('/profile')}>
              Cập nhật hồ sơ
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}