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
  ExternalLink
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
      // In a real app, this would call an API to get matched candidates
      // For demo purposes, we'll use sample data
      const sampleCandidates: Candidate[] = [
        {
          id: '1',
          name: 'Nguyễn Văn An',
          title: 'Senior Frontend Developer',
          location: 'Hà Nội',
          experience: '5 năm',
          skills: ['React', 'JavaScript', 'TypeScript', 'CSS'],
          matchScore: 95
        },
        {
          id: '2',
          name: 'Trần Thị Bình',
          title: 'Fullstack Developer',
          location: 'Hồ Chí Minh',
          experience: '3 năm',
          skills: ['React', 'Node.js', 'MongoDB', 'AWS'],
          matchScore: 88
        },
        {
          id: '3',
          name: 'Lê Văn Cường',
          title: 'Frontend Developer',
          location: 'Đà Nẵng',
          experience: '2 năm',
          skills: ['Vue.js', 'JavaScript', 'CSS', 'HTML'],
          matchScore: 82
        },
        {
          id: '4',
          name: 'Phạm Thị Dung',
          title: 'UI/UX Designer',
          location: 'Hà Nội',
          experience: '4 năm',
          skills: ['Figma', 'Adobe XD', 'Prototyping', 'User Research'],
          matchScore: 91
        }
      ];
      
      setCandidates(sampleCandidates);
    } catch (error) {
      console.error('Error fetching candidates:', error);
      setCandidates([]);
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
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Users className="h-6 w-6 text-primary" />
          {t("employer.suggestions.title", "Gợi ý ứng viên phù hợp")}
        </h2>
        <Badge variant="secondary" className="text-sm">
          {t("employer.suggestions.candidates_count", "{{count}} ứng viên", { count: candidates.length })}
        </Badge>
      </div>

      {jobs.length > 0 ? (
        <div className="space-y-6">
          {/* Job Selection Tabs */}
          <div className="flex flex-wrap gap-2">
            {jobs.map((job) => (
              <Button
                key={job.id}
                variant={activeJobId === job.id ? "default" : "outline"}
                size="sm"
                onClick={() => handleJobChange(job.id)}
                className="flex items-center gap-2"
              >
                <Briefcase className="h-4 w-4" />
                {job.title}
              </Button>
            ))}
          </div>

          {/* Candidates List */}
          <div className="grid gap-4 md:grid-cols-2">
            {candidates.map((candidate, index) => (
              <motion.div
                key={candidate.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="hover:shadow-md transition-shadow">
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
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>{candidate.location}</span>
                        <GraduationCap className="h-4 w-4 ml-2" />
                        <span>{candidate.experience}</span>
                      </div>
                      
                      {candidate.skills && candidate.skills.length > 0 && (
                        <div className="flex flex-wrap gap-2">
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
                      
                      <Button 
                        onClick={() => handleViewCandidate(candidate.id.toString())}
                        variant="outline" 
                        size="sm" 
                        className="w-full mt-2"
                      >
                        Xem chi tiết ứng viên
                        <ExternalLink className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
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