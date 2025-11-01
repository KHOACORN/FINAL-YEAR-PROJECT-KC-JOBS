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
  skillId: z.string().min(1, 'Vui lòng chọn kỹ năng'),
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

interface UserSkillData {
  skill: { id: string; name: string };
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
  const { user: authUser } = useAuth();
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
      skillId: '',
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

  const fetchProfile = async () => {
    try {
      setIsLoadingProfile(true);
      const response = await userApi.getProfile();
      console.log('Profile response:', response); // Debug log
      setProfile(response.data);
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
    } catch (error) {
      toast.error('Không thể tải thông tin hồ sơ');
      console.error(error);
    } finally {
      setIsLoadingProfile(false);
    }
  };

  const fetchSkills = async () => {
    try {
      setIsLoadingSkills(true);
      const response = await userApi.getMySkills();
      setSkills(response.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoadingSkills(false);
    }
  };

  const fetchCVs = async () => {
    try {
      const response = await userApi.getMyCVs();
      setCvs(response.data || []);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchAvailableSkills = async () => {
    try {
      const response = await skillsApi.getAll();
      setAvailableSkills(response.skills || []);
    } catch (error) {
      console.error(error);
    }
  };

  const onProfileSubmit = async (data: ProfileFormData) => {
    try {
      console.log('Submitting profile data:', data); // Debug log
      const result = await userApi.updateProfile(data, avatarFile || undefined);
      console.log('Update result:', result); // Debug log
      setProfile(result.data);
      setIsEditing(false);
      setAvatarFile(null);
      toast.success('Cập nhật hồ sơ thành công');
    } catch (error) {
      toast.error('Lỗi cập nhật hồ sơ');
      console.error(error);
    }
  };

  // Trong UserProfile.tsx, tìm hàm onAddSkill
const onAddSkill = async (data: SkillFormData) => {
  try {
    // Đảm bảo data đúng format
    const payload = {
      skillId: data.skillId,
      proficiency: data.proficiency,
      yearsOfExperience: data.yearsOfExperience || undefined,
    };
    
    await userApi.addSkill(payload);
    fetchSkills();
    skillForm.reset();
    setShowAddSkill(false);
    toast.success('Thêm kỹ năng thành công');
  } catch (error) {
    toast.error('Lỗi thêm kỹ năng');
    console.error(error);
  }
};

  const deleteSkill = async (skillId: string) => {
    try {
      await userApi.deleteSkill(skillId);
      fetchSkills();
      toast.success('Xóa kỹ năng thành công');
    } catch (error) {
      toast.error('Lỗi xóa kỹ năng');
      console.error(error);
    }
  };

  const uploadCV = async (file: File) => {
    try {
      await userApi.uploadCV(file);
      fetchCVs();
      toast.success('Upload CV thành công');
    } catch (error) {
      toast.error('Lỗi upload CV');
      console.error(error);
    }
  };

  const deleteCV = async (cvId: string) => {
    try {
      await userApi.deleteCV(cvId);
      fetchCVs();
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
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold">Hồ sơ cá nhân</h1>
              <p className="text-muted-foreground mt-1">
                Quản lý thông tin và kỹ năng của bạn
              </p>
            </div>
            {!isEditing && (
              <Button
                onClick={() => setIsEditing(true)}
                className="gap-2"
                variant="default"
              >
                <Edit2 className="h-4 w-4" />
                Chỉnh sửa
              </Button>
            )}
          </div>
        </motion.div>

        {/* Tabs */}
        <Tabs defaultValue="info" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="info">Thông tin</TabsTrigger>
            <TabsTrigger value="skills">Kỹ năng ({skills.length})</TabsTrigger>
            <TabsTrigger value="cvs">CV ({cvs.length})</TabsTrigger>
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
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground w-24">Website:</span>
                              {profile?.website ? (
                                <a 
                                  href={profile.website} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-primary hover:underline text-sm"
                                >
                                  {profile.website}
                                </a>
                              ) : (
                                <span className="text-sm">Chưa cập nhật</span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground w-24">LinkedIn:</span>
                              {profile?.linkedin ? (
                                <a 
                                  href={`https://${profile.linkedin}`} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-primary hover:underline text-sm"
                                >
                                  {profile.linkedin}
                                </a>
                              ) : (
                                <span className="text-sm">Chưa cập nhật</span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground w-24">GitHub:</span>
                              {profile?.github ? (
                                <a 
                                  href={`https://${profile.github}`} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-primary hover:underline text-sm"
                                >
                                  {profile.github}
                                </a>
                              ) : (
                                <span className="text-sm">Chưa cập nhật</span>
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

          {/* Tab: Kỹ năng */}
          <TabsContent value="skills" className="mt-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="space-y-4"
            >
              {isLoadingSkills ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (
                <>
                  {skills.length > 0 ? (
                    <div className="grid gap-3">
                      {skills.map((skill, idx) => (
                        <Card key={idx}>
                          <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <h3 className="font-semibold">
                                  {skill.skill.name}
                                </h3>
                                <div className="flex gap-4 mt-2 text-sm text-muted-foreground">
                                  {skill.proficiency && (
                                    <span className="flex items-center gap-1">
                                      <Star className="h-4 w-4" />
                                      {skill.proficiency}/5
                                    </span>
                                  )}
                                  {skill.yearsOfExperience && (
                                    <span>
                                      {skill.yearsOfExperience} năm kinh nghiệm
                                    </span>
                                  )}
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => deleteSkill(skill.skill.id)}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <Card>
                      <CardContent className="pt-6 text-center">
                        <p className="text-muted-foreground">Chưa có kỹ năng nào. Thêm kỹ năng đầu tiên của bạn!</p>
                      </CardContent>
                    </Card>
                  )}

                  <Dialog open={showAddSkill} onOpenChange={setShowAddSkill}>
                    <Button
                      onClick={() => setShowAddSkill(true)}
                      className="w-full gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      Thêm kỹ năng
                    </Button>

                    <DialogContent>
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
                            name="skillId"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Kỹ năng</FormLabel>
                                <FormControl>
                                  <select
                                    {...field}
                                    className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm"
                                  >
                                    <option value="">Chọn kỹ năng...</option>
                                    {availableSkills.map((s) => (
                                      <option key={s.id} value={s.id}>
                                        {s.name}
                                      </option>
                                    ))}
                                  </select>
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
                                  <Input
                                    type="number"
                                    min="1"
                                    max="5"
                                    {...field}
                                    onChange={(e) =>
                                      field.onChange(parseInt(e.target.value))
                                    }
                                  />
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

          {/* Tab: CV */}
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
        </Tabs>
      </div>
    </div>
  );
}