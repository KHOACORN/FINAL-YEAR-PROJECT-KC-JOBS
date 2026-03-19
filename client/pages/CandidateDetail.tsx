import { useParams, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  MapPin,
  Briefcase,
  GraduationCap,
  Star,
  Mail,
  Phone,
  Calendar,
  Award,
  FileText,
  MessageSquare,
  BookmarkPlus,
  ArrowLeft,
  Download,
  Globe,
  Linkedin,
  Github,
  Loader2,
  XCircle,
  CheckCircle2,
  Clock,
  DollarSign,
} from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useToast } from "@/hooks/use-toast";
import { applicationsApi, userApi } from "@/lib/api";

interface Application {
  id: string;
  jobId: string;
  userId: string;
  status: 'PENDING' | 'REVIEWING' | 'INTERVIEW' | 'OFFER' | 'REJECTED';
  coverNote?: string;
  feedback?: string;
  interviewDate?: string;
  createdAt: string;
  updatedAt: string;
  job: {
    id: string;
    title: string;
    company: {
      id: string;
      name: string;
      logoUrl?: string;
    };
  };
  user: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    avatarUrl?: string;
    bio?: string;
    title?: string;
    address?: string;
    website?: string;
    linkedin?: string;
    github?: string;
    education?: string;
    experience?: string;
    expectedSalary?: string;
    availableDate?: string;
    userSkills?: {
      skill: {
        id: string;
        name: string;
        category?: string;
      };
      proficiency?: number;
      yearsOfExperience?: number;
    }[];
    skills?: {
      id: string;
      name: string;
      category?: string;
      proficiency?: number;
      yearsOfExperience?: number;
    }[];
  };
  cv?: {
    id: string;
    fileName: string;
    filePath: string;
  };
}

export default function CandidateDetail() {
  const { id } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<Application['status']>('PENDING');
  const [feedback, setFeedback] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  // Fetch applications for this candidate
  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        console.log('Fetching applications for candidate ID:', id);
        
        // Fetch applications for this candidate
        const applicationsResponse = await applicationsApi.getAll({ userId: id });
        console.log('Applications response:', applicationsResponse);
        
        const applicationsData = applicationsResponse.applications || [];
        setApplications(applicationsData);
        console.log('Applications data:', applicationsData);
        
        // Set the first application as selected by default
        if (applicationsData.length > 0) {
          const firstApplication = applicationsData[0];
          console.log('First application:', firstApplication);
          
          setSelectedApplication(firstApplication);
          setNewStatus(firstApplication.status);
          
          // Transform userSkills to skills if they exist in the application data
          if (firstApplication.user.userSkills) {
            const transformedUser = {
              ...firstApplication.user,
              skills: firstApplication.user.userSkills.map((us: any) => ({
                ...us.skill,
                proficiency: us.proficiency,
                yearsOfExperience: us.yearsOfExperience,
              }))
            };
            
            setSelectedApplication(prev => ({
              ...prev,
              user: transformedUser
            }));
            console.log('Transformed user with skills:', transformedUser);
          } else {
            console.log('No userSkills found in application data');
            // If userSkills don't exist in application data, fetch full user profile
            try {
              console.log('Fetching full user profile for ID:', id || firstApplication.userId);
              const userResponse = await userApi.getById(id || firstApplication.userId);
              console.log('User profile response:', userResponse);
              
              // Transform userSkills to skills in the fetched user data
              const transformedUser = {
                ...userResponse.user,
                skills: userResponse.user.userSkills?.map((us: any) => ({
                  ...us.skill,
                  proficiency: us.proficiency,
                  yearsOfExperience: us.yearsOfExperience,
                })) || []
              };
              
              setSelectedApplication(prev => ({
                ...prev,
                user: {
                  ...prev.user,
                  ...transformedUser,
                  // Ensure we preserve the id from the application user data
                  id: transformedUser.id || prev.user.id
                }
              }));
              console.log('Transformed user from profile fetch:', transformedUser);
            } catch (userError) {
              console.error('Error fetching user data:', userError);
            }
          }
        } else {
          console.log('No applications found for candidate, fetching user profile directly');
          // If no applications, fetch user profile directly
          try {
            const userResponse = await userApi.getById(id!);
            console.log('User profile response:', userResponse);
            
            // Create a minimal application object with user data
            const minimalApplication: Application = {
              id: 'no-applications',
              jobId: '',
              userId: userResponse.user.id,
              status: 'PENDING',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              job: {
                id: '',
                title: '',
                company: {
                  id: '',
                  name: '',
                }
              },
              user: {
                ...userResponse.user,
                skills: userResponse.user.userSkills?.map((us: any) => ({
                  ...us.skill,
                  proficiency: us.proficiency,
                  yearsOfExperience: us.yearsOfExperience,
                })) || []
              }
            };
            
            setSelectedApplication(minimalApplication);
            setError(null);
            console.log('Created minimal application with user data:', minimalApplication);
          } catch (userError) {
            console.error('Error fetching user data:', userError);
            setError('Không thể tải thông tin ứng viên');
          }
        }
      } catch (err: any) {
        console.error('Error fetching applications:', err);
        setError(err.message || 'Có lỗi xảy ra khi tải dữ liệu');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchApplications();
    } else {
      setError('Không tìm thấy ID ứng viên');
    }
  }, [id]);

  const handleUpdateStatus = async () => {
    if (!selectedApplication) return;

    try {
      setIsUpdating(true);

      // Update application status using API service
      const response = await applicationsApi.update(selectedApplication.id, {
        status: newStatus,
        feedback: feedback || undefined,
      });
      
      // Update the applications list
      setApplications(prev => 
        prev.map(app => 
          app.id === selectedApplication.id 
            ? { ...app, status: newStatus, feedback: feedback || app.feedback }
            : app
        )
      );
      
      // Update selected application
      setSelectedApplication(prev => 
        prev ? { ...prev, status: newStatus, feedback: feedback || prev.feedback } : null
      );

      toast({
        title: 'Thành công!',
        description: 'Đã cập nhật trạng thái hồ sơ ứng tuyển. Thông báo đã được gửi đến ứng viên.',
      });

      setIsStatusDialogOpen(false);
      setFeedback('');
    } catch (err: any) {
      console.error('Error updating status:', err);
      toast({
        title: 'Lỗi!',
        description: err.message || 'Không thể cập nhật trạng thái',
        variant: 'destructive',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleContactCandidate = () => {
    if (!selectedApplication) return;
    
    // Create contact message to candidate
    const subject = `Liên hệ từ nhà tuyển dụng về hồ sơ ứng tuyển`;
    const message = `Xin chào ${selectedApplication.user.name},

Tôi là nhà tuyển dụng từ ${selectedApplication.job.company.name}. Tôi đã xem hồ sơ của bạn và muốn liên hệ để trao đổi thêm về vị trí ${selectedApplication.job.title}.

Trân trọng,`;
    
    // Open email client with pre-filled message
    const mailtoLink = `mailto:${selectedApplication.user.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    window.open(mailtoLink, '_blank');
  };

  const handleSendMessage = async () => {
    if (!selectedApplication || !feedback.trim()) return;

    try {
      setIsUpdating(true);
      
      // Send message to candidate via API
      const token = localStorage.getItem('token');
      const response = await fetch('/api/applications/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          applicationId: selectedApplication.id,
          message: feedback
        })
      });

      if (response.ok) {
        toast({
          title: 'Thành công!',
          description: 'Đã gửi tin nhắn đến ứng viên',
        });
        setIsStatusDialogOpen(false);
        setFeedback('');
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Có lỗi xảy ra khi gửi tin nhắn');
      }
    } catch (err: any) {
      console.error('Error sending message:', err);
      toast({
        title: 'Lỗi',
        description: err.message || 'Có lỗi xảy ra khi gửi tin nhắn',
        variant: 'destructive',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusColor = (status: Application['status']) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
      case "REVIEWING":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
      case "INTERVIEW":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400";
      case "OFFER":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      case "REJECTED":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400";
    }
  };

  const getStatusText = (status: Application['status']) => {
    switch (status) {
      case "PENDING":
        return "Chờ xét duyệt";
      case "REVIEWING":
        return "Đang xem xét";
      case "INTERVIEW":
        return "Phỏng vấn";
      case "OFFER":
        return "Đã chấp nhận";
      case "REJECTED":
        return "Từ chối";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="container py-8 flex items-center justify-center min-h-[60vh]">
        <div className="text-center px-4">
          <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Đang tải thông tin ứng viên...</p>
        </div>
      </div>
    );
  }

  if (error || (!loading && !selectedApplication)) {
    return (
      <div className="container py-8">
        <Card>
          <CardContent className="pt-6 text-center">
            <XCircle className="h-12 w-12 mx-auto mb-4 text-destructive" />
            <h3 className="text-lg font-semibold mb-2">Không tìm thấy thông tin ứng viên</h3>
            <p className="text-muted-foreground mb-4 px-4">{error || 'Không thể tải thông tin ứng viên'}</p>
            <Button onClick={() => navigate(-1)} className="mx-auto">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Quay lại
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show a different message when there are no applications but we have user data
  if (selectedApplication && selectedApplication.id === 'no-applications') {
    return (
      <div className="container py-8">
        {/* Back Button */}
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Quay lại
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Sidebar */}
          <motion.div
            className="lg:col-span-1"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Card>
              <CardHeader className="text-center">
                <Avatar className="h-24 w-24 sm:h-32 sm:w-32 mx-auto mb-4 border-4 border-primary/20">
                  <AvatarImage src={selectedApplication.user.avatarUrl || undefined} alt={selectedApplication.user.name} />
                  <AvatarFallback className="text-xl sm:text-2xl">{selectedApplication.user.name[0]}</AvatarFallback>
                </Avatar>
                <CardTitle className="text-xl sm:text-2xl">{selectedApplication.user.name}</CardTitle>
                {selectedApplication.user.title && <CardDescription className="text-base">{selectedApplication.user.title}</CardDescription>}
              </CardHeader>
              <CardContent className="space-y-4">
                <Separator />
                
                {/* Contact Info */}
                <div className="space-y-3">
                  {selectedApplication.user.address && (
                    <div className="flex items-start gap-3 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                      <span>{selectedApplication.user.address}</span>
                    </div>
                  )}
                  <div className="flex items-start gap-3 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <a href={`mailto:${selectedApplication.user.email}`} className="text-primary hover:underline break-all">
                      {selectedApplication.user.email}
                    </a>
                  </div>
                  {selectedApplication.user.phone && (
                    <div className="flex items-start gap-3 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                      <a href={`tel:${selectedApplication.user.phone}`} className="hover:text-primary">
                        {selectedApplication.user.phone}
                      </a>
                    </div>
                  )}
                </div>

                {/* Social Links */}
                {(selectedApplication.user.website || selectedApplication.user.linkedin || selectedApplication.user.github) && (
                  <>
                    <Separator />
                    <div className="space-y-2">
                      <h4 className="font-semibold text-sm">Liên kết</h4>
                      {selectedApplication.user.website && (
                        <div className="flex items-start gap-3 text-sm">
                          <Globe className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                          <a href={selectedApplication.user.website.startsWith('http') ? selectedApplication.user.website : `https://${selectedApplication.user.website}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline break-all">
                            Website
                          </a>
                        </div>
                      )}
                      {selectedApplication.user.linkedin && (
                        <div className="flex items-start gap-3 text-sm">
                          <Linkedin className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                          <a href={selectedApplication.user.linkedin.startsWith('http') ? selectedApplication.user.linkedin : `https://${selectedApplication.user.linkedin}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                            LinkedIn
                          </a>
                        </div>
                      )}
                      {selectedApplication.user.github && (
                        <div className="flex items-start gap-3 text-sm">
                          <Github className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                          <a href={selectedApplication.user.github.startsWith('http') ? selectedApplication.user.github : `https://${selectedApplication.user.github}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                            GitHub
                          </a>
                        </div>
                      )}
                    </div>
                  </>
                )}

                <Separator />

                {/* Actions */}
                <div className="space-y-2">
                  <div className="grid grid-cols-3 gap-2">
                    <Button 
                      onClick={() => {
                        const mailtoLink = `mailto:${selectedApplication.user.email}`;
                        window.open(mailtoLink, '_blank');
                      }} 
                      className="flex flex-col items-center justify-center h-16"
                      size="sm"
                    >
                      <Mail className="h-4 w-4" />
                      <span className="text-xs mt-1">Email</span>
                    </Button>
                    {selectedApplication.user.phone && (
                      <Button 
                        variant="outline" 
                        asChild 
                        className="flex flex-col items-center justify-center h-16"
                        size="sm"
                      >
                        <a href={`tel:${selectedApplication.user.phone}`}>
                          <Phone className="h-4 w-4" />
                          <span className="text-xs mt-1">Gọi</span>
                        </a>
                      </Button>
                    )}
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        // For now, just show an alert since there's no application to update
                        alert('Người dùng này chưa ứng tuyển vị trí nào nên không thể cập nhật trạng thái.');
                      }}
                      className="flex flex-col items-center justify-center h-16"
                      size="sm"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span className="text-xs mt-1">Trạng thái</span>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Main Content */}
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="overview">Tổng quan</TabsTrigger>
                <TabsTrigger value="skills">Kỹ năng</TabsTrigger>
              </TabsList>

              {/* Overview Tab */}
              <TabsContent value="overview" className="space-y-6">
                {selectedApplication.user.bio && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Giới thiệu</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground leading-relaxed break-words">{selectedApplication.user.bio}</p>
                    </CardContent>
                  </Card>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {selectedApplication.user.experience && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Briefcase className="h-5 w-5" />
                          Kinh nghiệm
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap break-words">{selectedApplication.user.experience}</p>
                      </CardContent>
                    </Card>
                  )}

                  {selectedApplication.user.education && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <GraduationCap className="h-5 w-5" />
                          Học vấn
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap break-words">{selectedApplication.user.education}</p>
                      </CardContent>
                    </Card>
                  )}

                  {selectedApplication.user.expectedSalary && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <DollarSign className="h-5 w-5" />
                          Mức lương mong muốn
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground break-words">{selectedApplication.user.expectedSalary}</p>
                      </CardContent>
                    </Card>
                  )}

                  {selectedApplication.user.availableDate && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Clock className="h-5 w-5" />
                          Có thể làm việc
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground break-words">{selectedApplication.user.availableDate}</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>

              {/* Skills Tab */}
              <TabsContent value="skills" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Kỹ năng</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedApplication.user.skills && selectedApplication.user.skills.length > 0 ? (
                      <div className="space-y-4">
                        {selectedApplication.user.skills.map((skill) => (
                          <div key={skill.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 border rounded-lg">
                            <div className="flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-medium">{skill.name}</span>
                                {skill.category && (
                                  <Badge variant="outline" className="text-xs">{skill.category}</Badge>
                                )}
                              </div>
                              {skill.yearsOfExperience && (
                                <p className="text-xs text-muted-foreground mt-1">
                                  {skill.yearsOfExperience} năm kinh nghiệm
                                </p>
                              )}
                            </div>
                            {skill.proficiency && (
                              <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-4 w-4 ${
                                      i < skill.proficiency!
                                        ? 'fill-yellow-400 text-yellow-400'
                                        : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-8">
                        Ứng viên chưa cập nhật kỹ năng
                      </p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </div>
    );
  }

  const candidate = selectedApplication.user;

  return (
    <div className="container py-8">
      {/* Back Button */}
      <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Quay lại
      </Button>

      {/* Application Selector - If candidate has multiple applications */}
      {applications.length > 1 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Chọn hồ sơ ứng tuyển</CardTitle>
            <CardDescription>Ứng viên này đã ứng tuyển {applications.length} vị trí</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {applications.map((app) => (
                <div
                  key={app.id}
                  onClick={() => {
                    setSelectedApplication(app);
                    setNewStatus(app.status);
                  }}
                  className={`p-4 border rounded-lg cursor-pointer transition-all ${
                    selectedApplication.id === app.id
                      ? 'border-primary bg-primary/5'
                      : 'hover:border-primary/50'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <h4 className="font-semibold text-sm sm:text-base">{app.job.title}</h4>
                    <Badge className={getStatusColor(app.status)}>{getStatusText(app.status)}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{app.job.company.name}</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Ứng tuyển: {new Date(app.createdAt).toLocaleDateString('vi-VN')}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Show message when there are no applications */}
      {applications.length === 0 && selectedApplication && selectedApplication.id !== 'no-applications' && (
        <Card className="mb-6">
          <CardContent className="pt-6 text-center">
            <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">Chưa có hồ sơ ứng tuyển</h3>
            <p className="text-muted-foreground mb-4">Ứng viên này chưa ứng tuyển vị trí nào</p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Sidebar */}
        <motion.div
          className="lg:col-span-1"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card>
            <CardHeader className="text-center">
              <Avatar className="h-24 w-24 sm:h-32 sm:w-32 mx-auto mb-4 border-4 border-primary/20">
                <AvatarImage src={candidate.avatarUrl || undefined} alt={candidate.name} />
                <AvatarFallback className="text-xl sm:text-2xl">{candidate.name[0]}</AvatarFallback>
              </Avatar>
              <CardTitle className="text-xl sm:text-2xl">{candidate.name}</CardTitle>
              {candidate.title && <CardDescription className="text-base">{candidate.title}</CardDescription>}
              
              {/* Application Status */}
              <div className="mt-3">
                <Badge className={getStatusColor(selectedApplication.status)}>
                  {getStatusText(selectedApplication.status)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Separator />
              
              {/* Contact Info */}
              <div className="space-y-3">
                {candidate.address && (
                  <div className="flex items-start gap-3 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <span>{candidate.address}</span>
                  </div>
                )}
                <div className="flex items-start gap-3 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <a href={`mailto:${candidate.email}`} className="text-primary hover:underline break-all">
                    {candidate.email}
                  </a>
                </div>
                {candidate.phone && (
                  <div className="flex items-start gap-3 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <a href={`tel:${candidate.phone}`} className="hover:text-primary">
                      {candidate.phone}
                    </a>
                  </div>
                )}
                {selectedApplication.createdAt && (
                  <div className="flex items-start gap-3 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">
                      Ứng tuyển: {new Date(selectedApplication.createdAt).toLocaleDateString('vi-VN')}
                    </span>
                  </div>
                )}
              </div>

              {/* Social Links */}
              {(candidate.website || candidate.linkedin || candidate.github) && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm">Liên kết</h4>
                    {candidate.website && (
                      <div className="flex items-start gap-3 text-sm">
                        <Globe className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                        <a href={candidate.website.startsWith('http') ? candidate.website : `https://${candidate.website}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline break-all">
                          Website
                        </a>
                      </div>
                    )}
                    {candidate.linkedin && (
                      <div className="flex items-start gap-3 text-sm">
                        <Linkedin className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                        <a href={candidate.linkedin.startsWith('http') ? candidate.linkedin : `https://${candidate.linkedin}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline break-all">
                          LinkedIn
                        </a>
                      </div>
                    )}
                    {candidate.github && (
                      <div className="flex items-start gap-3 text-sm">
                        <Github className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                        <a href={candidate.github.startsWith('http') ? candidate.github : `https://${candidate.github}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline break-all">
                          GitHub
                        </a>
                      </div>
                    )}
                  </div>
                </>
              )}

              <Separator />

              {/* Actions */}
              <div className="space-y-2">
                <div className="grid grid-cols-4 gap-2">
                  <Button 
                    onClick={handleContactCandidate} 
                    className="flex flex-col items-center justify-center h-16 sm:h-20"
                    size="sm"
                  >
                    <Mail className="h-4 w-4 sm:h-5 sm:w-5" />
                    <span className="text-xs sm:text-sm mt-1">Email</span>
                  </Button>
                  {selectedApplication.user.phone && (
                    <Button 
                      variant="outline" 
                      asChild 
                      className="flex flex-col items-center justify-center h-16 sm:h-20"
                      size="sm"
                    >
                      <a href={`tel:${selectedApplication.user.phone}`}>
                        <Phone className="h-4 w-4 sm:h-5 sm:w-5" />
                        <span className="text-xs sm:text-sm mt-1">Gọi</span>
                      </a>
                    </Button>
                  )}
                  <Button 
                    variant="outline" 
                    onClick={() => setIsStatusDialogOpen(true)}
                    className="flex flex-col items-center justify-center h-16 sm:h-20"
                    size="sm"
                  >
                    <MessageSquare className="h-4 w-4 sm:h-5 sm:w-5" />
                    <span className="text-xs sm:text-sm mt-1">Tin nhắn</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setIsStatusDialogOpen(true)}
                    className="flex flex-col items-center justify-center h-16 sm:h-20"
                    size="sm"
                  >
                    <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5" />
                    <span className="text-xs sm:text-sm mt-1">Trạng thái</span>
                  </Button>
                </div>
                {selectedApplication.cv && (
                  <Button variant="outline" className="w-full" asChild size="sm">
                    <a href={selectedApplication.cv.filePath} target="_blank" rel="noopener noreferrer">
                      <Download className="h-4 w-4 mr-2" />
                      Tải CV
                    </a>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Main Content */}
        <motion.div
          className="lg:col-span-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Tổng quan</TabsTrigger>
              <TabsTrigger value="application">Hồ sơ ứng tuyển</TabsTrigger>
              <TabsTrigger value="skills">Kỹ năng</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              {candidate.bio && (
                <Card>
                  <CardHeader>
                    <CardTitle>Giới thiệu</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed break-words">{candidate.bio}</p>
                  </CardContent>
                </Card>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {candidate.experience && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Briefcase className="h-5 w-5" />
                        Kinh nghiệm
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap break-words">{candidate.experience}</p>
                    </CardContent>
                  </Card>
                )}

                {candidate.education && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <GraduationCap className="h-5 w-5" />
                        Học vấn
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap break-words">{candidate.education}</p>
                    </CardContent>
                  </Card>
                )}

                {candidate.expectedSalary && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <DollarSign className="h-5 w-5" />
                        Mức lương mong muốn
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground break-words">{candidate.expectedSalary}</p>
                    </CardContent>
                  </Card>
                )}

                {candidate.availableDate && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Clock className="h-5 w-5" />
                        Có thể làm việc
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground break-words">{candidate.availableDate}</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            {/* Application Tab */}
            <TabsContent value="application" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Thông tin ứng tuyển</CardTitle>
                  <CardDescription>
                    Vị trí: {selectedApplication.job.title} tại {selectedApplication.job.company.name}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Trạng thái:</span>
                      <div className="mt-1">
                        <Badge className={getStatusColor(selectedApplication.status)}>
                          {getStatusText(selectedApplication.status)}
                        </Badge>
                      </div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Ngày ứng tuyển:</span>
                      <p className="mt-1">{new Date(selectedApplication.createdAt).toLocaleDateString('vi-VN')}</p>
                    </div>
                  </div>

                  {selectedApplication.coverNote && (
                    <div>
                      <h4 className="font-semibold mb-2">Thư xin việc</h4>
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap bg-muted p-4 rounded-lg break-words">
                        {selectedApplication.coverNote}
                      </p>
                    </div>
                  )}

                  {selectedApplication.feedback && (
                    <div>
                      <h4 className="font-semibold mb-2">Phản hồi từ nhà tuyển dụng</h4>
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap bg-primary/5 p-4 rounded-lg border border-primary/20 break-words">
                        {selectedApplication.feedback}
                      </p>
                    </div>
                  )}

                  {selectedApplication.cv && (
                    <div className="pt-4 border-t">
                      <Button asChild className="w-full">
                        <a href={selectedApplication.cv.filePath} target="_blank" rel="noopener noreferrer">
                          <FileText className="h-4 w-4 mr-2" />
                          Xem CV: {selectedApplication.cv.fileName}
                        </a>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Skills Tab */}
            <TabsContent value="skills" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Kỹ năng</CardTitle>
                </CardHeader>
                <CardContent>
                  {candidate.skills && candidate.skills.length > 0 ? (
                    <div className="space-y-4">
                      {candidate.skills.map((skill) => (
                        <div key={skill.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 border rounded-lg">
                          <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-medium">{skill.name}</span>
                              {skill.category && (
                                <Badge variant="outline" className="text-xs">{skill.category}</Badge>
                              )}
                            </div>
                            {skill.yearsOfExperience && (
                              <p className="text-xs text-muted-foreground mt-1">
                                {skill.yearsOfExperience} năm kinh nghiệm
                              </p>
                            )}
                          </div>
                          {skill.proficiency && (
                            <div className="flex items-center gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-4 w-4 ${
                                    i < skill.proficiency!
                                      ? 'fill-yellow-400 text-yellow-400'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      Ứng viên chưa cập nhật kỹ năng
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>

      {/* Status Update Dialog */}
      <Dialog open={isStatusDialogOpen} onOpenChange={setIsStatusDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cập nhật trạng thái hồ sơ</DialogTitle>
            <DialogDescription>
              Thay đổi trạng thái hồ sơ ứng tuyển của {candidate.name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="status">Trạng thái</Label>
              <Select value={newStatus} onValueChange={(value) => setNewStatus(value as Application['status'])}>
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PENDING">Chờ xét duyệt</SelectItem>
                  <SelectItem value="REVIEWING">Đang xem xét</SelectItem>
                  <SelectItem value="INTERVIEW">Phỏng vấn</SelectItem>
                  <SelectItem value="OFFER">Chấp nhận</SelectItem>
                  <SelectItem value="REJECTED">Từ chối</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="feedback">Phản hồi (tùy chọn)</Label>
              <Textarea
                id="feedback"
                placeholder="Nhập phản hồi cho ứng viên..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                rows={4}
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:space-x-0">
            <Button
              variant="outline"
              onClick={() => setIsStatusDialogOpen(false)}
              disabled={isUpdating}
            >
              Hủy
            </Button>
            <Button onClick={handleSendMessage} disabled={isUpdating || !feedback.trim()}>
              {isUpdating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Đang gửi...
                </>
              ) : (
                'Gửi tin nhắn'
              )}
            </Button>
          </DialogFooter>

        </DialogContent>
      </Dialog>
    </div>
  );
}
