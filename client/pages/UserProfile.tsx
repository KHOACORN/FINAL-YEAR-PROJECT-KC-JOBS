import { useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { userApi, skillsApi } from '@/lib/api'; // Import API wrapper
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  Upload,
  Edit2,
  Save,
  X,
  Plus,
  Trash2,
  Award,
  FileText,
  Star,
  MapPin,
  Phone,
  Mail,
  Loader2,
  RefreshCw,
  Eye,
} from 'lucide-react';

const profileSchema = z.object({
  name: z.string().min(2, 'Tên phải có ít nhất 2 ký tự'),
  email: z.string().email('Email không hợp lệ'),
  phone: z.string().optional(),
  address: z.string().optional(),
  bio: z.string().optional(),
  // Extended fields for Candidate and Employer
  title: z.string().optional(), // Job title/position
  website: z.string().url('URL không hợp lệ').optional().or(z.literal('')),
  linkedin: z.string().optional(),
  github: z.string().optional(),
  education: z.string().optional(),
  experience: z.string().optional(), // Years of experience
  expectedSalary: z.string().optional(),
  availableDate: z.string().optional(),
});

const skillSchema = z.object({
  skillIds: z.array(z.string()).min(1, 'Vui lòng chọn ít nhất một kỹ năng'),
  proficiency: z.number().min(1).max(5, 'Xếp hạng từ 1-5'),
  yearsOfExperience: z.number().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;
type SkillFormData = z.infer<typeof skillSchema>;

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  bio?: string;
  avatarUrl?: string;
  role: string;
  // Extended fields for Candidate and Employer
  title?: string;
  website?: string;
  linkedin?: string;
  github?: string;
  education?: string;
  experience?: string;
  expectedSalary?: string;
  availableDate?: string;
}

interface SkillData {
  id: string;
  name: string;
  category?: string;
}

interface UserSkillData {
  skill: SkillData;
  proficiency?: number;
  yearsOfExperience?: number;
}

interface CVData {
  id: string;
  fileName?: string;
  filePath: string;
  createdAt: string;
}

export default function UserProfile() {
  const { user: authUser, logout } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [skills, setSkills] = useState<UserSkillData[]>([]);
  const [cvs, setCvs] = useState<CVData[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isLoadingSkills, setIsLoadingSkills] = useState(true);
  const [showAddSkill, setShowAddSkill] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [availableSkills, setAvailableSkills] = useState<
    Array<{ id: string; name: string }>
  >([]);

  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      address: '',
      bio: '',
      title: '',
      website: '',
      linkedin: '',
      github: '',
      education: '',
      experience: '',
      expectedSalary: '',
      availableDate: '',
    },
  });

  const skillForm = useForm<SkillFormData>({
    resolver: zodResolver(skillSchema),
    defaultValues: {
      skillIds: [],
      proficiency: 3,
      yearsOfExperience: 0,
    },
  });

  // Lấy thông tin profile
  useEffect(() => {
    fetchProfile();
    fetchSkills();
    fetchCVs();
    fetchAvailableSkills();
  }, []);

  // Save profile data to localStorage for offline access
  const saveProfileToLocalStorage = (data: any) => {
    try {
      localStorage.setItem('userProfile', JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save profile to localStorage:', error);
    }
  };

  // Load profile data from localStorage
  const loadProfileFromLocalStorage = () => {
    try {
      const data = localStorage.getItem('userProfile');
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Failed to load profile from localStorage:', error);
      return null;
    }
  };

  const fetchProfile = async () => {
    try {
      setIsLoadingProfile(true);
      
      // Always try to get cached data first for immediate display
      const cachedProfile = loadProfileFromLocalStorage();
      if (cachedProfile) {
        setProfile(cachedProfile);
        profileForm.reset({
          name: cachedProfile.name || '',
          email: cachedProfile.email || '',
          phone: cachedProfile.phone || '',
          address: cachedProfile.address || '',
          bio: cachedProfile.bio || '',
          title: cachedProfile.title || '',
          website: cachedProfile.website || '',
          linkedin: cachedProfile.linkedin || '',
          github: cachedProfile.github || '',
          education: cachedProfile.education || '',
          experience: cachedProfile.experience || '',
          expectedSalary: cachedProfile.expectedSalary || '',
          availableDate: cachedProfile.availableDate || '',
        });
      }
      
      // Try to fetch fresh data from API
      try {
        const response = await userApi.getProfile();
        console.log('Profile response:', response); // Debug log
        setProfile(response.data);
        
        // Save to localStorage for offline access
        saveProfileToLocalStorage(response.data);
        
        // Reset form with all data fields
        profileForm.reset({
          name: response.data.name || '',
          email: response.data.email || '',
          phone: response.data.phone || '',
          address: response.data.address || '',
          bio: response.data.bio || '',
          title: response.data.title || '',
          website: response.data.website || '',
          linkedin: response.data.linkedin || '',
          github: response.data.github || '',
          education: response.data.education || '',
          experience: response.data.experience || '',
          expectedSalary: response.data.expectedSalary || '',
          availableDate: response.data.availableDate || '',
        });
      } catch (apiError) {
        // If API fails but we have cached data, use it
        if (cachedProfile) {
          toast.info('Đang hiển thị thông tin hồ sơ đã lưu. Vui lòng tắt các tiện ích chặn quảng cáo và kiểm tra kết nối mạng.');
        } else {
          // Set default profile data to prevent complete failure
          const defaultProfile = {
            id: '',
            name: authUser?.name || '',
            email: authUser?.email || '',
            role: authUser?.role || 'CANDIDATE',
          };
          setProfile(defaultProfile);
          saveProfileToLocalStorage(defaultProfile);
          toast.error('Không thể tải thông tin hồ sơ. Vui lòng tắt các tiện ích chặn quảng cáo và kiểm tra kết nối mạng.');
        }
        console.error('Profile API error:', apiError);
      }
    } catch (error) {
      console.error('Profile fetch error:', error);
      toast.error('Đã xảy ra lỗi khi tải thông tin hồ sơ. Vui lòng thử lại sau.');
    } finally {
      setIsLoadingProfile(false);
    }
  };

  // Save skills to localStorage
  const saveSkillsToLocalStorage = (data: any[]) => {
    try {
      localStorage.setItem('userSkills', JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save skills to localStorage:', error);
    }
  };

  // Load skills from localStorage
  const loadSkillsFromLocalStorage = () => {
    try {
      const data = localStorage.getItem('userSkills');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to load skills from localStorage:', error);
      return [];
    }
  };

  const fetchSkills = async () => {
    try {
      setIsLoadingSkills(true);
      
      // Always try to get cached data first for immediate display
      const cachedSkills = loadSkillsFromLocalStorage();
      if (cachedSkills.length > 0) {
        setSkills(cachedSkills);
      }
      
      // Try to fetch fresh data from API
      try {
        const response = await userApi.getMySkills();
        setSkills(response.data || []);
        
        // Save to localStorage
        saveSkillsToLocalStorage(response.data || []);
      } catch (apiError) {
        // If API fails but we have cached data, use it
        if (cachedSkills.length > 0) {
          toast.info('Đang hiển thị kỹ năng đã lưu. Vui lòng tắt các tiện ích chặn quảng cáo và kiểm tra kết nối mạng.');
        } else {
          setSkills([]);
          toast.error('Không thể tải danh sách kỹ năng. Vui lòng tắt các tiện ích chặn quảng cáo và kiểm tra kết nối mạng.');
        }
        console.error('Skills API error:', apiError);
      }
    } catch (error) {
      console.error('Skills fetch error:', error);
      toast.error('Đã xảy ra lỗi khi tải danh sách kỹ năng. Vui lòng thử lại sau.');
    } finally {
      setIsLoadingSkills(false);
    }
  };

  // Save CVs to localStorage
  const saveCVsToLocalStorage = (data: any[]) => {
    try {
      localStorage.setItem('userCVs', JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save CVs to localStorage:', error);
    }
  };

  // Load CVs from localStorage
  const loadCVsFromLocalStorage = () => {
    try {
      const data = localStorage.getItem('userCVs');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to load CVs from localStorage:', error);
      return [];
    }
  };

  const fetchCVs = async () => {
    try {
      // Always try to get cached data first for immediate display
      const cachedCVs = loadCVsFromLocalStorage();
      if (cachedCVs.length > 0) {
        setCvs(cachedCVs);
      }
      
      // Try to fetch fresh data from API
      try {
        const response = await userApi.getMyCVs();
        setCvs(response.data || []);
        
        // Save to localStorage
        saveCVsToLocalStorage(response.data || []);
      } catch (apiError) {
        // If API fails but we have cached data, use it
        if (cachedCVs.length > 0) {
          toast.info('Đang hiển thị CV đã lưu. Vui lòng tắt các tiện ích chặn quảng cáo và kiểm tra kết nối mạng.');
        } else {
          setCvs([]);
          toast.error('Không thể tải danh sách CV. Vui lòng tắt các tiện ích chặn quảng cáo và kiểm tra kết nối mạng.');
        }
        console.error('CVs API error:', apiError);
      }
    } catch (error) {
      console.error('CVs fetch error:', error);
      toast.error('Đã xảy ra lỗi khi tải danh sách CV. Vui lòng thử lại sau.');
    }
  };

  // Save available skills to localStorage
  const saveAvailableSkillsToLocalStorage = (data: any[]) => {
    try {
      localStorage.setItem('availableSkills', JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save available skills to localStorage:', error);
    }
  };

  // Load available skills from localStorage
  const loadAvailableSkillsFromLocalStorage = () => {
    try {
      const data = localStorage.getItem('availableSkills');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to load available skills from localStorage:', error);
      return [];
    }
  };

  const fetchAvailableSkills = async () => {
    try {
      // Always try to get cached data first for immediate display
      const cachedAvailableSkills = loadAvailableSkillsFromLocalStorage();
      if (cachedAvailableSkills.length > 0) {
        setAvailableSkills(cachedAvailableSkills);
        return;
      }
      
      // Try to fetch fresh data from API
      try {
        const response = await skillsApi.getAll();
        console.log('Available skills response:', response); // Debug log
        
        // API trả về { data: skills }, nên cần truy cập response.data
        const skills = response.data || [];
        console.log('Available skills data:', skills); // Debug log
        
        if (skills.length === 0) {
          // Danh sách kỹ năng mẫu nếu database trống
          const sampleSkills = [
            { id: '1', name: 'JavaScript', category: 'Frontend' },
            { id: '2', name: 'React', category: 'Frontend' },
            { id: '3', name: 'Node.js', category: 'Backend' },
            { id: '4', name: 'Python', category: 'Backend' },
            { id: '5', name: 'SQL', category: 'Database' },
            { id: '6', name: 'MongoDB', category: 'Database' },
            { id: '7', name: 'AWS', category: 'Cloud & DevOps' },
            { id: '8', name: 'Docker', category: 'Cloud & DevOps' },
          ];
          setAvailableSkills(sampleSkills);
          saveAvailableSkillsToLocalStorage(sampleSkills);
          console.log('Using sample skills:', sampleSkills);
        } else {
          setAvailableSkills(skills);
          saveAvailableSkillsToLocalStorage(skills);
          console.log('Available skills set:', skills);
        }
      } catch (apiError) {
        // If API fails but we have cached data, use it
        if (cachedAvailableSkills.length > 0) {
          setAvailableSkills(cachedAvailableSkills);
          toast.info('Đang hiển thị danh sách kỹ năng đã lưu. Vui lòng tắt các tiện ích chặn quảng cáo và kiểm tra kết nối mạng.');
          return;
        }
        
        console.error('API Error fetching available skills:', apiError);
        // Trong trường hợp lỗi, sử dụng danh sách mẫu
        const sampleSkills = [
          { id: '1', name: 'JavaScript', category: 'Frontend' },
          { id: '2', name: 'React', category: 'Frontend' },
          { id: '3', name: 'Node.js', category: 'Backend' },
          { id: '4', name: 'Python', category: 'Backend' },
          { id: '5', name: 'SQL', category: 'Database' },
          { id: '6', name: 'MongoDB', category: 'Database' },
          { id: '7', name: 'AWS', category: 'Cloud & DevOps' },
          { id: '8', name: 'Docker', category: 'Cloud & DevOps' },
        ];
        setAvailableSkills(sampleSkills);
        saveAvailableSkillsToLocalStorage(sampleSkills);
        toast.error('Không thể tải danh sách kỹ năng. Vui lòng tắt các tiện ích chặn quảng cáo và kiểm tra kết nối mạng.');
        console.log('Using sample skills due to error:', sampleSkills);
      }
    } catch (error) {
      console.error('Error fetching available skills:', error);
      toast.error('Đã xảy ra lỗi khi tải danh sách kỹ năng. Vui lòng thử lại sau.');
    }
  };

  // Clear cached data
  const clearCachedData = () => {
    try {
      localStorage.removeItem('userProfile');
      localStorage.removeItem('userSkills');
      localStorage.removeItem('userCVs');
      localStorage.removeItem('availableSkills');
    } catch (error) {
      console.error('Failed to clear cached data:', error);
    }
  };

  // Clear cached data when component unmounts or user logs out
  useEffect(() => {
    // Cleanup function when component unmounts
    return () => {
      clearCachedData();
    };
  }, []);

  const handleLogout = () => {
    clearCachedData();
    logout();
  };

  // Add a refresh function to force reload from server
  const refreshProfileData = async () => {
    clearCachedData();
    toast.info('Đang cập nhật dữ liệu từ máy chủ...');
    
    try {
      // Try to fetch all data from server
      await Promise.all([
        fetchProfile(),
        fetchSkills(),
        fetchCVs(),
        fetchAvailableSkills()
      ]);
      toast.success('Đã cập nhật thông tin hồ sơ mới nhất');
    } catch (error) {
      console.error('Refresh error:', error);
      // Even if refresh fails, try to load from cache
      const cachedProfile = loadProfileFromLocalStorage();
      const cachedSkills = loadSkillsFromLocalStorage();
      const cachedCVs = loadCVsFromLocalStorage();
      const cachedAvailableSkills = loadAvailableSkillsFromLocalStorage();
      
      if (cachedProfile || cachedSkills.length > 0 || cachedCVs.length > 0 || cachedAvailableSkills.length > 0) {
        // Load cached data
        if (cachedProfile) setProfile(cachedProfile);
        if (cachedSkills.length > 0) setSkills(cachedSkills);
        if (cachedCVs.length > 0) setCvs(cachedCVs);
        if (cachedAvailableSkills.length > 0) setAvailableSkills(cachedAvailableSkills);
        
        toast.info('Đã tải dữ liệu từ bộ nhớ cache. Vui lòng tắt các tiện ích chặn quảng cáo và kiểm tra kết nối mạng.');
      } else {
        toast.error('Không thể cập nhật dữ liệu. Vui lòng tắt các tiện ích chặn quảng cáo và kiểm tra kết nối mạng.');
      }
    }
  };

  const onProfileSubmit = async (data: ProfileFormData) => {
    try {
      console.log('Submitting profile data:', data); // Debug log
      const result = await userApi.updateProfile(data, avatarFile || undefined);
      console.log('Update result:', result); // Debug log
      setProfile(result.data);
      
      // Update localStorage with the new data
      saveProfileToLocalStorage(result.data);
      
      setIsEditing(false);
      setAvatarFile(null);
      toast.success('Cập nhật hồ sơ thành công');
    } catch (error) {
      // Handle offline scenario
      if (error instanceof Error && error.message.includes('Network error')) {
        // Save data locally and notify user
        const updatedProfile = { ...profile, ...data };
        setProfile(updatedProfile);
        saveProfileToLocalStorage(updatedProfile);
        
        setIsEditing(false);
        setAvatarFile(null);
        toast.info('Hồ sơ đã được lưu cục bộ. Sẽ đồng bộ khi có kết nối mạng.');
      } else {
        toast.error('Lỗi cập nhật hồ sơ');
        console.error(error);
      }
    }
  };

  // Trong UserProfile.tsx, tìm hàm onAddSkill
const onAddSkill = async (data: SkillFormData) => {
  try {
    // Thêm từng kỹ năng một
    const promises = data.skillIds.map(skillId => 
      userApi.addSkill({
        skillId,
        proficiency: data.proficiency,
        yearsOfExperience: data.yearsOfExperience || undefined,
      })
    );
    
    await Promise.all(promises);
    await fetchSkills(); // This will update localStorage
    skillForm.reset();
    setShowAddSkill(false);
    toast.success(`Thêm ${data.skillIds.length} kỹ năng thành công`);
  } catch (error) {
    toast.error('Lỗi thêm kỹ năng');
    console.error(error);
  }
};

  // Group skills by category for better display
  const groupSkillsByCategory = (skills: SkillData[]) => {
    const grouped: Record<string, SkillData[]> = {};
    
    skills.forEach(skill => {
      const category = skill.category || 'Khác';
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(skill);
    });
    
    return grouped;
  };

  const deleteSkill = async (skillId: string) => {
    try {
      await userApi.deleteSkill(skillId);
      await fetchSkills(); // This will update localStorage
      toast.success('Xóa kỹ năng thành công');
    } catch (error) {
      toast.error('Lỗi xóa kỹ năng');
      console.error(error);
    }
  };

  const uploadCV = async (file: File) => {
    try {
      await userApi.uploadCV(file);
      await fetchCVs(); // This will update localStorage
      toast.success('Upload CV thành công');
    } catch (error) {
      toast.error('Lỗi upload CV');
      console.error(error);
    }
  };

  const deleteCV = async (cvId: string) => {
    try {
      await userApi.deleteCV(cvId);
      await fetchCVs(); // This will update localStorage
      toast.success('Xóa CV thành công');
    } catch (error) {
      toast.error('Lỗi xóa CV');
      console.error(error);
    }
  };

  if (isLoadingProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container max-w-4xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center gap-4">
              {profile?.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  className="h-16 w-16 rounded-full object-cover border-2 border-primary"
                />
              ) : (
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center border-2 border-primary/20">
                  <span className="text-2xl font-bold text-primary">
                    {profile?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                </div>
              )}
              <div>
                <h1 className="text-2xl md:text-3xl font-bold">{profile?.name || 'Hồ sơ cá nhân'}</h1>
                <p className="text-muted-foreground mt-1">
                  {profile?.title || 'Chưa cập nhật vị trí'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {!isEditing && (
                <Button
                  onClick={refreshProfileData}
                  className="gap-2"
                  variant="outline"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span className="hidden sm:inline">Làm mới</span>
                </Button>
              )}
              {!isEditing && (
                <Button
                  onClick={() => setIsEditing(true)}
                  className="gap-2"
                  variant="default"
                >
                  <Edit2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Chỉnh sửa</span>
                </Button>
              )}
              <Button
                onClick={handleLogout}
                variant="outline"
                className="gap-2 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
              >
                <X className="h-4 w-4" />
                <span className="hidden sm:inline">Đăng xuất</span>
              </Button>
            </div>
          </div>
          <p className="text-muted-foreground mt-4">
            Quản lý thông tin và kỹ năng của bạn
          </p>
        </motion.div>

        {/* Tabs */}
        <Tabs defaultValue="info" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6 h-14 bg-card border border-border shadow-sm">
            <TabsTrigger value="info" className="text-base font-semibold transition-all">
              Thông tin
            </TabsTrigger>
            {profile?.role === 'CANDIDATE' && (
              <>
                <TabsTrigger value="skills" className="text-base font-semibold transition-all">
                  Kỹ năng <Badge variant="secondary" className="ml-2 h-5 text-xs">{skills.length}</Badge>
                </TabsTrigger>
                <TabsTrigger value="cvs" className="text-base font-semibold transition-all">
                  CV <Badge variant="secondary" className="ml-2 h-5 text-xs">{cvs.length}</Badge>
                </TabsTrigger>
              </>
            )}
          </TabsList>

          {/* Tab: Thông tin */}
          <TabsContent value="info" className="mt-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              {isEditing ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Chỉnh sửa thông tin</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Form {...profileForm}>
                      <form
                        onSubmit={profileForm.handleSubmit(onProfileSubmit)}
                        className="space-y-6"
                      >
                        {/* Avatar Upload */}
                        <FormItem>
                          <FormLabel>Avatar</FormLabel>
                          <FormControl>
                            <div className="flex items-center gap-4">
                              {profile?.avatarUrl && (
                                <img
                                  src={profile.avatarUrl}
                                  alt={profile.name}
                                  className="h-20 w-20 rounded-lg object-cover"
                                />
                              )}
                              <div>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) setAvatarFile(file);
                                  }}
                                  className="hidden"
                                  id="avatar-upload"
                                />
                                <label
                                  htmlFor="avatar-upload"
                                  className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-accent transition-colors"
                                >
                                  <Upload className="h-4 w-4" />
                                  Tải ảnh lên
                                </label>
                                {avatarFile && (
                                  <p className="text-sm text-muted-foreground mt-2">
                                    {avatarFile.name}
                                  </p>
                                )}
                              </div>
                            </div>
                          </FormControl>
                        </FormItem>

                        <FormField
                          control={profileForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Tên</FormLabel>
                              <FormControl>
                                <Input placeholder="Nhập tên..." {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={profileForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email</FormLabel>
                              <FormControl>
                                <Input
                                  type="email"
                                  placeholder="email@example.com"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={profileForm.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Số điện thoại</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="0123456789"
                                  {...field}
                                  value={field.value || ''}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={profileForm.control}
                          name="address"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Địa chỉ</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Thành phố, Quốc gia"
                                  {...field}
                                  value={field.value || ''}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={profileForm.control}
                          name="bio"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Tiểu sử chuyên môn</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="Mô tả về bạn, kinh nghiệm, thành tích..."
                                  className="resize-none min-h-32"
                                  {...field}
                                  value={field.value || ''}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {/* Extended Fields - Always show for both Candidate and Employer */}
                        <>
                          <div className="border-t pt-6 mt-6">
                            <h3 className="text-lg font-semibold mb-4">
                              {profile?.role === 'CANDIDATE' 
                                ? 'Thông tin nghề nghiệp' 
                                : profile?.role === 'EMPLOYER'
                                ? 'Thông tin công ty'
                                : 'Thông tin mở rộng'}
                            </h3>
                          </div>

                          <FormField
                            control={profileForm.control}
                            name="title"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>
                                  {profile?.role === 'CANDIDATE' 
                                    ? 'Vị trí hiện tại / Mong muốn' 
                                    : profile?.role === 'EMPLOYER'
                                    ? 'Vị trí công việc'
                                    : 'Chức danh'}
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder={
                                      profile?.role === 'CANDIDATE' 
                                        ? 'VD: Senior Frontend Developer' 
                                        : profile?.role === 'EMPLOYER'
                                        ? 'VD: Quản lý nhân sự'
                                        : 'VD: Chức danh của bạn'
                                    }
                                    {...field}
                                    value={field.value || ''}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={profileForm.control}
                              name="experience"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>
                                    {profile?.role === 'CANDIDATE' 
                                      ? 'Kinh nghiệm làm việc' 
                                      : profile?.role === 'EMPLOYER'
                                      ? 'Kinh nghiệm quản lý'
                                      : 'Kinh nghiệm'}
                                  </FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder={
                                        profile?.role === 'CANDIDATE' 
                                          ? 'VD: 5 năm' 
                                          : profile?.role === 'EMPLOYER'
                                          ? 'VD: 3 năm'
                                          : 'VD: Số năm kinh nghiệm'}
                                      {...field}
                                      value={field.value || ''}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={profileForm.control}
                              name="education"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>
                                    {profile?.role === 'CANDIDATE' 
                                      ? 'Học vấn' 
                                      : profile?.role === 'EMPLOYER'
                                      ? 'Trình độ'
                                      : 'Trình độ học vấn'}
                                  </FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder={
                                        profile?.role === 'CANDIDATE' 
                                          ? 'VD: Đại học Bách Khoa Hà Nội' 
                                          : profile?.role === 'EMPLOYER'
                                          ? 'VD: Đại học'
                                          : 'VD: Trình độ học vấn của bạn'}
                                      {...field}
                                      value={field.value || ''}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={profileForm.control}
                              name="expectedSalary"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>
                                    {profile?.role === 'CANDIDATE' 
                                      ? 'Mức lương mong muốn' 
                                      : profile?.role === 'EMPLOYER'
                                      ? 'Ngân sách tuyển dụng'
                                      : 'Mức lương kỳ vọng'}
                                  </FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder={
                                        profile?.role === 'CANDIDATE' 
                                          ? 'VD: 20-30 triệu VNĐ' 
                                          : profile?.role === 'EMPLOYER'
                                          ? 'VD: 15-25 triệu VNĐ'
                                          : 'VD: Mức lương mong muốn'}
                                      {...field}
                                      value={field.value || ''}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={profileForm.control}
                              name="availableDate"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>
                                    {profile?.role === 'CANDIDATE' 
                                      ? 'Sẵn sàng làm việc' 
                                      : profile?.role === 'EMPLOYER'
                                      ? 'Thời gian tuyển dụng'
                                      : 'Ngày có thể bắt đầu'}
                                  </FormLabel>
                                  <FormControl>
                                    <Input
                                      type="date"
                                      {...field}
                                      value={field.value || ''}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="border-t pt-6 mt-6">
                            <h3 className="text-lg font-semibold mb-4">Liên kết mạng xã hội</h3>
                          </div>

                          <FormField
                            control={profileForm.control}
                            name="website"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Website cá nhân</FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="https://yourwebsite.com"
                                    {...field}
                                    value={field.value || ''}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={profileForm.control}
                              name="linkedin"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>LinkedIn</FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder="linkedin.com/in/yourprofile"
                                      {...field}
                                      value={field.value || ''}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={profileForm.control}
                              name="github"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>GitHub</FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder="github.com/yourusername"
                                      {...field}
                                      value={field.value || ''}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </>

                        <div className="flex gap-3 pt-4">
                          <Button type="submit" className="gap-2">
                            <Save className="h-4 w-4" />
                            Lưu thay đổi
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                              setIsEditing(false);
                              setAvatarFile(null);
                              profileForm.reset(profile || undefined);
                            }}
                          >
                            Hủy
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle>Thông tin cá nhân</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      {profile?.avatarUrl && (
                        <div>
                          <img
                            src={profile.avatarUrl}
                            alt={profile.name}
                            className="h-24 w-24 rounded-lg object-cover"
                          />
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Tên</p>
                          <p className="text-lg font-medium">{profile?.name || 'Chưa cập nhật'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground flex items-center gap-2">
                            <Mail className="h-4 w-4" />
                            Email
                          </p>
                          <p className="text-lg font-medium">
                            {profile?.email || 'Chưa cập nhật'}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground flex items-center gap-2">
                            <Phone className="h-4 w-4" />
                            Số điện thoại
                          </p>
                          <p className="text-lg font-medium">
                            {profile?.phone || 'Chưa cập nhật'}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            Địa chỉ
                          </p>
                          <p className="text-lg font-medium">
                            {profile?.address || 'Chưa cập nhật'}
                          </p>
                        </div>
                      </div>

                      {profile?.bio && (
                        <div className="border-t pt-4">
                          <p className="text-sm text-muted-foreground">Tiểu sử</p>
                          <p className="text-base mt-2">{profile.bio}</p>
                        </div>
                      )}

                      {/* Extended info - Always show for both Candidate and Employer */}
                      <>
                        <div className="border-t pt-4 mt-4">
                          <h3 className="text-lg font-semibold mb-4">
                            {profile?.role === 'CANDIDATE' 
                              ? 'Thông tin nghề nghiệp' 
                              : profile?.role === 'EMPLOYER'
                              ? 'Thông tin công ty'
                              : 'Thông tin mở rộng'}
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-muted-foreground">
                                {profile?.role === 'CANDIDATE' 
                                  ? 'Vị trí' 
                                  : profile?.role === 'EMPLOYER'
                                  ? 'Vị trí công việc'
                                  : 'Chức danh'}
                              </p>
                              <p className="text-base font-medium">
                                {profile?.title || 'Chưa cập nhật'}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">
                                {profile?.role === 'CANDIDATE' 
                                  ? 'Kinh nghiệm' 
                                  : profile?.role === 'EMPLOYER'
                                  ? 'Kinh nghiệm quản lý'
                                  : 'Kinh nghiệm'}
                              </p>
                              <p className="text-base font-medium">
                                {profile?.experience || 'Chưa cập nhật'}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">
                                {profile?.role === 'CANDIDATE' 
                                  ? 'Học vấn' 
                                  : profile?.role === 'EMPLOYER'
                                  ? 'Trình độ'
                                  : 'Trình độ học vấn'}
                              </p>
                              <p className="text-base font-medium">
                                {profile?.education || 'Chưa cập nhật'}
                              </p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">
                                {profile?.role === 'CANDIDATE' 
                                  ? 'Mức lương mong muốn' 
                                  : profile?.role === 'EMPLOYER'
                                  ? 'Ngân sách tuyển dụng'
                                  : 'Mức lương kỳ vọng'}
                              </p>
                              <p className="text-base font-medium">
                                {profile?.expectedSalary || 'Chưa cập nhật'}
                              </p>
                            </div>
                            {(profile?.availableDate || profile?.role) && (
                              <div>
                                <p className="text-sm text-muted-foreground">
                                  {profile?.role === 'CANDIDATE' 
                                    ? 'Sẵn sàng làm việc' 
                                    : profile?.role === 'EMPLOYER'
                                    ? 'Thời gian tuyển dụng'
                                    : 'Ngày có thể bắt đầu'}
                                </p>
                                <p className="text-base font-medium">
                                  {profile?.availableDate 
                                    ? new Date(profile.availableDate).toLocaleDateString('vi-VN')
                                    : 'Chưa cập nhật'}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="border-t pt-4 mt-4">
                          <h3 className="text-lg font-semibold mb-4">Liên kết</h3>
                          <div className="space-y-3">
                            <div className="flex items-start gap-3">
                              <span className="text-sm text-muted-foreground w-20 flex-shrink-0 mt-1">Website:</span>
                              {profile?.website ? (
                                <a 
                                  href={profile.website} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-primary hover:underline text-sm break-all"
                                >
                                  {profile.website}
                                </a>
                              ) : (
                                <span className="text-sm text-muted-foreground">Chưa cập nhật</span>
                              )}
                            </div>
                            <div className="flex items-start gap-3">
                              <span className="text-sm text-muted-foreground w-20 flex-shrink-0 mt-1">LinkedIn:</span>
                              {profile?.linkedin ? (
                                <a 
                                  href={`https://${profile.linkedin}`} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-primary hover:underline text-sm break-all"
                                >
                                  {profile.linkedin}
                                </a>
                              ) : (
                                <span className="text-sm text-muted-foreground">Chưa cập nhật</span>
                              )}
                            </div>
                            <div className="flex items-start gap-3">
                              <span className="text-sm text-muted-foreground w-20 flex-shrink-0 mt-1">GitHub:</span>
                              {profile?.github ? (
                                <a 
                                  href={`https://${profile.github}`} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-primary hover:underline text-sm break-all"
                                >
                                  {profile.github}
                                </a>
                              ) : (
                                <span className="text-sm text-muted-foreground">Chưa cập nhật</span>
                              )}
                            </div>
                          </div>
                        </div>

                      </>
                    </div>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          </TabsContent>

          {/* Tab: Kỹ năng - Cải thiện giao diện */}
          {profile?.role === 'CANDIDATE' && (
            <TabsContent value="skills" className="mt-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="space-y-6"
            >
              {isLoadingSkills ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <>
                  {skills.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {skills.map((skill, idx) => (
                        <Card key={idx} className="hover:shadow-lg transition-all duration-300 border-l-4 border-l-primary group">
                          <CardContent className="pt-6">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <h3 className="font-semibold text-lg text-primary">
                                    {skill.skill.name}
                                  </h3>
                                  <Badge variant="outline" className="text-xs font-medium">
                                    {skill.skill.category}
                                  </Badge>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => deleteSkill(skill.skill.id)}
                                className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                            <div className="flex flex-wrap gap-3">
                              {skill.proficiency && (
                                <div className="flex items-center gap-2 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-900/20 px-3 py-2 rounded-lg">
                                  <Star className="h-4 w-4 text-yellow-500 fill-current" />
                                  <span className="text-sm font-medium">
                                    {skill.proficiency}/5
                                  </span>
                                  <div className="flex gap-0.5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                      <Star
                                        key={star}
                                        className={`h-2.5 w-2.5 ${
                                          star <= skill.proficiency
                                            ? 'text-yellow-500 fill-current'
                                            : 'text-gray-300 dark:text-gray-600'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                </div>
                              )}
                              {skill.yearsOfExperience && (
                                <div className="flex items-center gap-2 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-900/20 px-3 py-2 rounded-lg">
                                  <Award className="h-4 w-4 text-green-500" />
                                  <span className="text-sm font-medium">
                                    {skill.yearsOfExperience} năm
                                  </span>
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <Card className="border-2 border-dashed border-muted-foreground/20 bg-muted/30">
                      <CardContent className="pt-16 text-center pb-16">
                        <div className="flex flex-col items-center gap-4">
                          <div className="bg-primary/10 p-4 rounded-full">
                            <Award className="h-12 w-12 text-primary" />
                          </div>
                          <div className="space-y-2">
                            <h3 className="text-xl font-semibold">Chưa có kỹ năng nào</h3>
                            <p className="text-muted-foreground max-w-md">
                              Thêm kỹ năng để giúp nhà tuyển dụng hiểu rõ hơn về năng lực của bạn. 
                              Kỹ năng sẽ hiển thị trong hồ sơ cá nhân.
                            </p>
                          </div>
                          <Button onClick={() => setShowAddSkill(true)} size="lg" className="gap-2 mt-4">
                            <Plus className="h-5 w-5" />
                            Thêm kỹ năng đầu tiên
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20 shadow-sm">
                    <CardContent className="pt-8 pb-8">
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                          <div className="bg-primary/20 p-3 rounded-lg">
                            <Award className="h-10 w-10 text-primary" />
                          </div>
                          <div className="space-y-1">
                            <h3 className="font-semibold text-lg">Thêm kỹ năng mới</h3>
                            <p className="text-sm text-muted-foreground">
                              Cập nhật hồ sơ của bạn với các kỹ năng mới nhất
                            </p>
                          </div>
                        </div>
                        <Button onClick={() => setShowAddSkill(true)} size="lg" className="gap-2 shadow-md">
                          <Plus className="h-5 w-5" />
                          Thêm kỹ năng
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Dialog thêm kỹ năng */}
                  <Dialog open={showAddSkill} onOpenChange={setShowAddSkill}>
                    <DialogContent className="max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Thêm kỹ năng mới</DialogTitle>
                        <DialogDescription>
                          Thêm kỹ năng và đánh giá mức độ của bạn
                        </DialogDescription>
                      </DialogHeader>

                      <Form {...skillForm}>
                        <form
                          onSubmit={skillForm.handleSubmit(onAddSkill)}
                          className="space-y-4"
                        >
                          <FormField
                            control={skillForm.control}
                            name="skillIds"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Kỹ năng</FormLabel>
                                <FormControl>
                                  <div className="space-y-2">
                                    <select
                                      {...field}
                                      multiple
                                      className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm h-40"
                                      onChange={(e) => {
                                        const selectedOptions = Array.from(e.target.selectedOptions);
                                        const values = selectedOptions.map(option => option.value);
                                        field.onChange(values);
                                      }}
                                    >
                                      <option value="">Chọn kỹ năng...</option>
                                      {Object.entries(groupSkillsByCategory(availableSkills))
                                        .sort(([a], [b]) => a.localeCompare(b))
                                        .map(([category, skills]) => (
                                          <optgroup key={category} label={category}>
                                            {skills
                                              .sort((a, b) => a.name.localeCompare(b.name))
                                              .map((s) => (
                                                <option key={s.id} value={s.id}>
                                                  {s.name}
                                                </option>
                                              ))}
                                          </optgroup>
                                        ))}
                                    </select>
                                    <p className="text-xs text-muted-foreground">
                                      Giữ Ctrl (Cmd trên Mac) để chọn nhiều kỹ năng
                                    </p>
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={skillForm.control}
                            name="proficiency"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Mức độ thành thạo (1-5)</FormLabel>
                                <FormControl>
                                  <div className="space-y-2">
                                    <Input
                                      type="range"
                                      min="1"
                                      max="5"
                                      step="1"
                                      {...field}
                                      onChange={(e) =>
                                        field.onChange(parseInt(e.target.value))
                                      }
                                      className="w-full"
                                    />
                                    <div className="flex justify-between text-sm text-muted-foreground">
                                      <span>1 - Cơ bản</span>
                                      <span>3 - Trung bình</span>
                                      <span>5 - Thành thạo</span>
                                    </div>
                                    <div className="text-center font-medium">
                                      {field.value === 1 && 'Cơ bản'}
                                      {field.value === 2 && 'Dưới trung bình'}
                                      {field.value === 3 && 'Trung bình'}
                                      {field.value === 4 && 'Khá tốt'}
                                      {field.value === 5 && 'Thành thạo'}
                                    </div>
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={skillForm.control}
                            name="yearsOfExperience"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Năm kinh nghiệm (tùy chọn)</FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    min="0"
                                    {...field}
                                    onChange={(e) =>
                                      field.onChange(
                                        parseInt(e.target.value) || undefined
                                      )
                                    }
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <div className="flex gap-3 pt-4">
                            <Button type="submit" className="flex-1">
                              Thêm kỹ năng
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setShowAddSkill(false)}
                            >
                              Hủy
                            </Button>
                          </div>
                        </form>
                      </Form>
                    </DialogContent>
                  </Dialog>
                </>
              )}
            </motion.div>
          </TabsContent>
          )}

          {/* Tab: CV */}
          {profile?.role === 'CANDIDATE' && (
            <TabsContent value="cvs" className="mt-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="space-y-4"
            >
              {cvs.length > 0 && (
                <div className="grid gap-3">
                  {cvs.map((cv) => (
                    <Card key={cv.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 flex-1">
                            <FileText className="h-6 w-6 text-primary" />
                            <div>
                              <h3 className="font-semibold">
                                {cv.fileName || 'CV'}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {new Date(cv.createdAt).toLocaleDateString('vi-VN')}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" asChild>
                              <a
                                href={cv.filePath}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Xem
                              </a>
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteCV(cv.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              <Card className="border-2 border-dashed">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) uploadCV(file);
                      }}
                      className="hidden"
                      id="cv-upload"
                    />
                    <label
                      htmlFor="cv-upload"
                      className="cursor-pointer inline-flex flex-col items-center gap-2"
                    >
                      <Upload className="h-8 w-8 text-muted-foreground" />
                      <span className="font-medium">
                        Kéo thả hoặc click để tải CV
                      </span>
                      <span className="text-sm text-muted-foreground">
                        PDF, DOC, DOCX (Tối đa 10MB)
                      </span>
                    </label>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
}