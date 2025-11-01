import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Briefcase, 
  MapPin, 
  DollarSign,
  Building2,
  ArrowLeft,
  Calendar,
  TrendingUp,
  CheckCircle2,
  Upload,
  FileText,
  Loader2
} from 'lucide-react';
import { jobsApi, authApi, userApi, applicationsApi } from '@/lib/api';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface Skill {
  id: string;
  name: string;
}

interface Company {
  id: string;
  name: string;
  logoUrl?: string;
  description?: string;
  website?: string;
  location?: string;
}

interface Industry {
  id: string;
  name: string;
}

interface Job {
  id: string;
  title: string;
  description: string;
  location: string;
  type: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP' | 'REMOTE';
  experienceLevel?: 'ENTRY' | 'JUNIOR' | 'MID' | 'SENIOR' | 'LEAD' | 'EXECUTIVE';
  salaryMin?: number;
  salaryMax?: number;
  deadline?: string | Date;
  companyId: string;
  industryId?: string;
  company: Company;
  industry?: Industry;
  skills: Skill[];
  createdAt: string;
  isActive: boolean;
}

interface CV {
  id: string;
  fileName: string;
  createdAt: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "EMPLOYER" | "CANDIDATE";
}

const jobTypeLabels = {
  FULL_TIME: 'Toàn thời gian',
  PART_TIME: 'Bán thời gian',
  CONTRACT: 'Hợp đồng',
  INTERNSHIP: 'Thực tập',
  REMOTE: 'Làm từ xa',
};

const experienceLevelLabels = {
  ENTRY: 'Mới bắt đầu',
  JUNIOR: 'Junior',
  MID: 'Middle',
  SENIOR: 'Senior',
  LEAD: 'Lead',
  EXECUTIVE: 'Điều hành',
};

export default function JobDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [cvs, setCvs] = useState<CV[]>([]);

  const [showApplyDialog, setShowApplyDialog] = useState(false);
  const [selectedCvId, setSelectedCvId] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [showUploadCV, setShowUploadCV] = useState(false);
  const [uploadingCV, setUploadingCV] = useState(false);

  const [jobImage, setJobImage] = useState<string | null>(null);
  const [companyImage, setCompanyImage] = useState<string | null>(null);

  // Fetch job details
  useEffect(() => {
    const fetchJobDetail = async () => {
      if (!id) {
        setError('Job ID not found');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await jobsApi.getById(id);
        setJob(response);
        
        // Load job image from localStorage
        const storedJobImage = localStorage.getItem(`jobImage_${id}`);
        if (storedJobImage) {
          setJobImage(storedJobImage);
        }
        
        // Load company image from localStorage using company name as key
        const storedCompanyImage = localStorage.getItem(`companyImage_${response.company.name}`);
        if (storedCompanyImage) {
          setCompanyImage(storedCompanyImage);
        }
      } catch (err) {
        console.error('Error fetching job:', err);
        setError(err instanceof Error ? err.message : 'Failed to load job');
      } finally {
        setLoading(false);
      }
    };

    fetchJobDetail();
  }, [id]);

  // Fetch current user
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await authApi.getMe();
        setUser(response as User);
      } catch (err) {
        console.error('Error fetching user:', err);
      }
    };

    fetchUser();
  }, []);

  // Fetch user's CVs
  useEffect(() => {
    const fetchCVs = async () => {
      try {
        const response = await userApi.getMyCVs();
        setCvs(response.data || []);
      } catch (err) {
        console.error('Error fetching CVs:', err);
      }
    };

    if (user) {
      fetchCVs();
    }
  }, [user]);

  const handleApplyClick = () => {
    // Check if user is logged in
    if (!user) {
      alert('Vui lòng đăng nhập để ứng tuyển!');
      // navigate('/login')
      return;
    }

    // Check if user has CVs
    if (!cvs || cvs.length === 0) {
      alert('Vui lòng upload CV trước khi ứng tuyển!');
      // navigate('/profile/cv')
      return;
    }

    // Open apply dialog
    setShowApplyDialog(true);
  };

  const handleSubmitApplication = async () => {
    if (!selectedCvId) {
      alert('Vui lòng chọn CV!');
      return;
    }

    if (!job) return;

    setApplying(true);

    try {
      const response = await applicationsApi.create({
        jobId: job.id,
        cvId: selectedCvId,
        coverNote: coverNote.trim() || undefined,
      });

      setApplied(true);
      setShowApplyDialog(false);
      alert('✅ Ứng tuyển thành công! Chúc bạn may mắn!');
      
      // Reset form
      setSelectedCvId('');
      setCoverNote('');
    } catch (error) {
      console.error('Error submitting application:', error);
      alert(`❌ ${error instanceof Error ? error.message : 'Có lỗi xảy ra. Vui lòng thử lại!'}`);
    } finally {
      setApplying(false);
    }
  };

  const handleUploadCV = async (file: File) => {
    setUploadingCV(true);
    try {
      const result = await userApi.uploadCV(file);
      const newCV = result.data || result;
      setCvs([...cvs, newCV]);
      setSelectedCvId(newCV.id);
      
      alert('✅ Upload CV thành công!');
      setShowUploadCV(false);
    } catch (error) {
      console.error('Error uploading CV:', error);
      alert('❌ Upload thất bại. Vui lòng thử lại!');
    } finally {
      setUploadingCV(false);
    }
  };

  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return 'Thỏa thuận';
    if (min && max) {
      return `${min.toLocaleString('vi-VN')} - ${max.toLocaleString('vi-VN')} VND`;
    }
    if (min) return `Từ ${min.toLocaleString('vi-VN')} VND`;
    if (max) return `Đến ${max.toLocaleString('vi-VN')} VND`;
  };

  const formatDate = (dateString?: string | Date) => {
    if (!dateString) return null;
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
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
  if (error || !job) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <Button 
          variant="ghost" 
          className="mb-6"
          onClick={() => navigate('/jobs')}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Quay lại danh sách
        </Button>
        <Card>
          <CardContent className="py-12 text-center">
            <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">
              {error || 'Không tìm thấy công việc'}
            </h3>
            <Button onClick={() => navigate('/jobs')} className="mt-4">
              Xem danh sách công việc
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <Button 
        variant="ghost" 
        className="mb-6"
        onClick={() => navigate('/jobs')}
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Quay lại danh sách
      </Button>

      <Card className="mb-6 border border-slate-200/50 dark:border-slate-700">
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            {companyImage ? (
              <Avatar className="w-20 h-20 rounded-lg border border-slate-200/50 dark:border-slate-700">
                <AvatarImage 
                  src={companyImage} 
                  alt={job.company.name}
                  className="object-cover rounded-lg"
                />
                <AvatarFallback className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg border border-slate-200/50 dark:border-slate-700">
                  {job.company.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            ) : jobImage ? (
              <Avatar className="w-20 h-20 rounded-lg border border-slate-200/50 dark:border-slate-700">
                <AvatarImage 
                  src={jobImage} 
                  alt={job.company.name}
                  className="object-cover rounded-lg"
                />
                <AvatarFallback className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg border border-slate-200/50 dark:border-slate-700">
                  {job.company.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            ) : job.company.logoUrl ? (
              <img 
                src={job.company.logoUrl} 
                alt={job.company.name}
                className="w-20 h-20 rounded-lg object-cover border border-slate-200/50 dark:border-slate-700"
              />
            ) : (
              <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center border border-slate-200/50 dark:border-slate-700">
                <Building2 className="h-8 w-8 text-primary" />
              </div>
            )}
            <div className="flex-1">
              <CardTitle className="text-3xl mb-3">{job.title}</CardTitle>
              <div className="flex flex-wrap gap-4 text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  <span className="hover:text-primary cursor-pointer">
                    {job.company.name}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  <span>{job.location}</span>
                </div>
              </div>
            </div>
            <Button 
              size="lg" 
              onClick={handleApplyClick}
              disabled={applied}
            >
              {applied ? (
                <>
                  <CheckCircle2 className="mr-2 h-5 w-5" />
                  Đã ứng tuyển
                </>
              ) : (
                'Ứng tuyển ngay'
              )}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Job Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-muted/50 border border-slate-200/50 dark:border-slate-700">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <Briefcase className="h-5 w-5 text-primary" />
                  <span className="text-sm text-muted-foreground">Loại hình</span>
                </div>
                <p className="font-semibold">{jobTypeLabels[job.type]}</p>
              </CardContent>
            </Card>

            <Card className="bg-muted/50 border border-slate-200/50 dark:border-slate-700">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  <span className="text-sm text-muted-foreground">Kinh nghiệm</span>
                </div>
                <p className="font-semibold">
                  {job.experienceLevel ? experienceLevelLabels[job.experienceLevel] : 'Không yêu cầu'}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-muted/50 border border-slate-200/50 dark:border-slate-700">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="h-5 w-5 text-primary" />
                  <span className="text-sm text-muted-foreground">Mức lương</span>
                </div>
                <p className="font-semibold text-sm">
                  {formatSalary(job.salaryMin, job.salaryMax)}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-muted/50 border border-slate-200/50 dark:border-slate-700">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  <span className="text-sm text-muted-foreground">Hạn nộp</span>
                </div>
                <p className="font-semibold text-sm">
                  {formatDate(job.deadline) || 'Không giới hạn'}
                </p>
              </CardContent>
            </Card>
          </div>

          <Separator />

          {/* Skills */}
          {job.skills && job.skills.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5" />
                Kỹ năng yêu cầu
              </h3>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((skill) => (
                  <Badge key={skill.id} variant="secondary">
                    {skill.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Industry */}
          {job.industry && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Ngành nghề</h3>
              <Badge variant="outline">{job.industry.name}</Badge>
            </div>
          )}

          <Separator />

          {/* Description */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Mô tả công việc</h3>
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <p className="whitespace-pre-wrap text-muted-foreground leading-relaxed">
                {job.description}
              </p>
            </div>
          </div>

          <Separator />

          {/* Company Info */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Về công ty</h3>
            <div className="bg-muted/50 rounded-lg p-4 border border-slate-200/50 dark:border-slate-700">
              <div className="flex items-start gap-4 mb-3">
                {companyImage ? (
                  <Avatar className="w-16 h-16 rounded-lg border border-slate-200/50 dark:border-slate-700">
                    <AvatarImage 
                      src={companyImage} 
                      alt={job.company.name}
                      className="object-cover rounded-lg"
                    />
                    <AvatarFallback className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg border border-slate-200/50 dark:border-slate-700">
                      {job.company.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                ) : job.company.logoUrl ? (
                  <img 
                    src={job.company.logoUrl} 
                    alt={job.company.name}
                    className="w-16 h-16 rounded object-cover border border-slate-200/50 dark:border-slate-700"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center border border-slate-200/50 dark:border-slate-700">
                    <Building2 className="h-8 w-8 text-primary" />
                  </div>
                )}
                <div>
                  <h4 className="font-semibold text-lg mb-1">{job.company.name}</h4>
                  {job.company.website && (
                    <a 
                      href={job.company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline"
                    >
                      {job.company.website}
                    </a>
                  )}
                </div>
              </div>
              {job.company.description && (
                <p className="text-sm text-muted-foreground">
                  {job.company.description}
                </p>
              )}
            </div>
          </div>

          {/* Apply Button */}
          <div className="flex justify-center pt-4">
            <Button 
              size="lg" 
              className="w-full md:w-auto" 
              onClick={handleApplyClick}
              disabled={applied}
            >
              {applied ? (
                <>
                  <CheckCircle2 className="mr-2 h-5 w-5" />
                  Đã ứng tuyển
                </>
              ) : (
                'Ứng tuyển ngay'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Apply Dialog */}
      <Dialog open={showApplyDialog} onOpenChange={setShowApplyDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Ứng tuyển: {job.title}</DialogTitle>
            <DialogDescription>
              Vui lòng chọn CV và nhập thư giới thiệu (không bắt buộc)
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* CV Selection */}
            <div className="space-y-2">
              <Label htmlFor="cv-select">
                <FileText className="inline h-4 w-4 mr-1" />
                Chọn CV <span className="text-destructive">*</span>
              </Label>
              <Select value={selectedCvId} onValueChange={setSelectedCvId}>
                <SelectTrigger id="cv-select">
                  <SelectValue placeholder="-- Chọn CV --" />
                </SelectTrigger>
                <SelectContent>
                  {cvs.map((cv) => (
                    <SelectItem key={cv.id} value={cv.id}>
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        <span>{cv.fileName}</span>
                        <span className="text-xs text-muted-foreground">
                          ({formatDate(cv.createdAt)})
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Chưa có CV?{' '}
                <button
                  type="button"
                  onClick={() => setShowUploadCV(true)}
                  className="text-primary hover:underline focus:outline-none"
                >
                  Upload CV mới
                </button>
              </p>
            </div>

            {/* Cover Letter */}
            <div className="space-y-2">
              <Label htmlFor="cover-note">
                Thư giới thiệu (không bắt buộc)
              </Label>
              <Textarea
                id="cover-note"
                placeholder="Giới thiệu về bản thân, kinh nghiệm và lý do bạn phù hợp với vị trí này..."
                value={coverNote}
                onChange={(e) => setCoverNote(e.target.value)}
                rows={5}
                maxLength={1000}
              />
              <p className="text-xs text-muted-foreground text-right">
                {coverNote.length}/1000 ký tự
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowApplyDialog(false)}
              disabled={applying}
            >
              Hủy
            </Button>
            <Button
              onClick={handleSubmitApplication}
              disabled={!selectedCvId || applying}
            >
              {applying ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Đang gửi...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Gửi hồ sơ
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Posted Date */}
      <p className="text-sm text-muted-foreground text-center">
        Đăng ngày: {formatDate(job.createdAt)}
      </p>

      {/* Upload CV Dialog */}
      <Dialog open={showUploadCV} onOpenChange={setShowUploadCV}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Upload CV mới</DialogTitle>
            <DialogDescription>
              Chọn file CV của bạn (PDF, DOC, DOCX - Tối đa 5MB)
            </DialogDescription>
          </DialogHeader>

          <div className="py-6">
            <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-primary/50 transition-colors dark:border-slate-600 dark:hover:border-slate-500">
              <input
                type="file"
                id="cv-upload"
                className="hidden"
                accept=".pdf,.doc,.docx"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    if (file.size > 5 * 1024 * 1024) {
                      alert('File quá lớn! Vui lòng chọn file nhỏ hơn 5MB');
                      return;
                    }
                    handleUploadCV(file);
                  }
                }}
                disabled={uploadingCV}
              />
              <label
                htmlFor="cv-upload"
                className="cursor-pointer flex flex-col items-center gap-2"
              >
                {uploadingCV ? (
                  <>
                    <Loader2 className="h-12 w-12 text-primary animate-spin" />
                    <p className="text-sm font-medium">Đang upload...</p>
                  </>
                ) : (
                  <>
                    <Upload className="h-12 w-12 text-muted-foreground" />
                    <p className="text-sm font-medium">Click để chọn file</p>
                    <p className="text-xs text-muted-foreground">
                      hoặc kéo thả file vào đây
                    </p>
                  </>
                )}
              </label>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowUploadCV(false)}
              disabled={uploadingCV}
            >
              Hủy
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}