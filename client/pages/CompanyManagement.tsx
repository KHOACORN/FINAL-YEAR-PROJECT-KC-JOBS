import { useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { companiesApi, userApi } from '@/lib/api';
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
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Edit2,
  Save,
  X,
  Plus,
  Globe,
  MapPin,
  Users,
  Calendar,
  Loader2,
  Briefcase,
  CheckCircle,
  ArrowRight,
  MoreHorizontal,
  Upload,
  File,
} from 'lucide-react';

const companySchema = z.object({
  name: z.string().min(2, 'Tên công ty phải có ít nhất 2 ký tự'),
  website: z.string().url('URL không hợp lệ').optional().or(z.literal('')),
  location: z.string().optional(),
  description: z.string().optional(),
  size: z.string().optional(),
  founded: z.number().min(1800).max(new Date().getFullYear() + 5).optional().nullable(),
});

type CompanyFormData = z.infer<typeof companySchema>;

interface Company {
  id: string;
  name: string;
  website?: string;
  location?: string;
  description?: string;
  logoUrl?: string;
  size?: string;
  founded?: number;
}

export default function CompanyManagement() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [newlyCreatedCompany, setNewlyCreatedCompany] = useState<Company | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [createLogoFile, setCreateLogoFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const companyForm = useForm<CompanyFormData>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: '',
      website: '',
      location: '',
      description: '',
      size: '',
      founded: null,
    },
  });

  useEffect(() => {
    // Clear cached companies data
    localStorage.removeItem('cached_companies');
    fetchCompanies();
  }, [user?.id]); // Refetch when user changes

  const fetchCompanies = async () => {
    try {
      setIsLoading(true);
      // Get all companies the user has access to through UserCompany relationship
      const response = await userApi.getUserCompanies();
      
      if (response.companies && response.companies.length > 0) {
        setCompanies(response.companies);
        // Select the first company by default
        setSelectedCompany(response.companies[0]);
        companyForm.reset({
          name: response.companies[0].name,
          website: response.companies[0].website || '',
          location: response.companies[0].location || '',
          description: response.companies[0].description || '',
          size: response.companies[0].size || '',
          founded: response.companies[0].founded || null,
        });
      } else {
        setCompanies([]);
        setSelectedCompany(null);
      }
    } catch (error) {
      console.error('Failed to fetch companies:', error);
      toast.error('Không thể tải danh sách công ty');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCompany = async (data: CompanyFormData) => {
    try {
      const response: any = await fetch('/api/companies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(data)
      }).then(res => res.json());
      
      if (response.error) {
        throw new Error(response.error);
      }
      
      toast.success('Tạo công ty thành công!');
      
      if (response.company) {
        const createdCompany = response.company;
        
        // Nếu có logo được chọn khi tạo công ty, upload logo sau khi tạo công ty
        if (createLogoFile) {
          setIsUploading(true);
          try {
            const formData = new FormData();
            formData.append('logo', createLogoFile);
            
            const logoResponse = await fetch(`/api/companies/${createdCompany.id}/logo`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
              },
              body: formData
            });
            
            const logoResult = await logoResponse.json();
            
            if (logoResponse.ok && logoResult.company) {
              toast.success('Logo công ty đã được cập nhật thành công!');
              createdCompany.logoUrl = logoResult.company.logoUrl;
            } else {
              throw new Error(logoResult.error || 'Không thể tải lên logo');
            }
          } catch (error: any) {
            toast.error(error.message || 'Không thể tải lên logo công ty');
          } finally {
            setIsUploading(false);
          }
        }
        
        setNewlyCreatedCompany(createdCompany);
        setShowCreateDialog(false);
        setShowSuccessMessage(true);
        fetchCompanies();
        
        // Tự động ẩn thông báo sau 10 giây
        setTimeout(() => {
          setShowSuccessMessage(false);
        }, 10000);
      }
    } catch (error: any) {
      toast.error(error.message || 'Không thể tạo công ty');
    }
  };

  const handleUpdateCompany = async (data: CompanyFormData) => {
    if (!selectedCompany) return;
    
    try {
      // Nếu có logo file, upload logo trước
      let logoUrl = selectedCompany.logoUrl;
      if (logoFile) {
        setIsUploading(true);
        const formData = new FormData();
        formData.append('logo', logoFile);
        
        const logoResponse = await fetch(`/api/companies/${selectedCompany.id}/logo`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: formData
        });
        
        const logoResult = await logoResponse.json();
        
        if (logoResponse.ok && logoResult.company) {
          logoUrl = logoResult.company.logoUrl;
        } else {
          throw new Error(logoResult.error || 'Không thể tải lên logo');
        }
      }
      
      // Cập nhật thông tin công ty (không bao gồm logoUrl trong body)
      const { name, website, description, size, founded, location } = data;
      const response: any = await fetch(`/api/companies/${selectedCompany.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          name,
          website: website || null,
          description: description || null,
          size: size || null,
          founded: founded || null,
          location: location || null
        })
      }).then(res => res.json());
      
      if (response.error) {
        throw new Error(response.error);
      }
      
      toast.success('Cập nhật công ty thành công!');
      setIsEditing(false);
      setLogoFile(null);
      fetchCompanies();
    } catch (error: any) {
      toast.error(error.message || 'Không thể cập nhật công ty');
    } finally {
      setIsUploading(false);
    }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Kích thước logo không được vượt quá 5MB');
        return;
      }
      if (!file.type.startsWith('image/')) {
        toast.error('Vui lòng chọn file ảnh');
        return;
      }
      setLogoFile(file);
    }
  };

  const handleUploadLogo = async () => {
    if (!selectedCompany || !logoFile) return;
    
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('logo', logoFile);
      
      const response = await fetch(`/api/companies/${selectedCompany.id}/logo`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });
      
      const result = await response.json();
      
      if (response.ok && result.company) {
        toast.success('Logo công ty đã được cập nhật thành công!');
        // Cập nhật lại danh sách công ty để hiển thị logo mới
        fetchCompanies();
        setLogoFile(null);
      } else {
        throw new Error(result.error || 'Không thể tải lên logo');
      }
    } catch (error: any) {
      toast.error(error.message || 'Không thể tải lên logo công ty');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteLogo = async () => {
    if (!selectedCompany) return;
    
    if (!window.confirm('Bạn có chắc chắn muốn xóa logo công ty? Hành động này không thể hoàn tác.')) {
      return;
    }
    
    setIsUploading(true);
    try {
      const response = await fetch(`/api/companies/${selectedCompany.id}/logo`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
      });
      
      const result = await response.json();
      
      if (response.ok && result.company) {
        toast.success('Logo công ty đã được xóa thành công!');
        // Cập nhật lại danh sách công ty để hiển thị logo mới
        fetchCompanies();
        setLogoFile(null);
      } else {
        throw new Error(result.error || 'Không thể xóa logo');
      }
    } catch (error: any) {
      toast.error(error.message || 'Không thể xóa logo công ty');
    } finally {
      setIsUploading(false);
    }
  };

  const handleCreateJob = () => {
    if (newlyCreatedCompany) {
      navigate(`/post-job?companyId=${newlyCreatedCompany.id}`);
    } else if (selectedCompany) {
      navigate(`/post-job?companyId=${selectedCompany.id}`);
    }
  };

  const selectCompany = (company: Company) => {
    setSelectedCompany(company);
    companyForm.reset({
      name: company.name,
      website: company.website || '',
      location: company.location || '',
      description: company.description || '',
      size: company.size || '',
      founded: company.founded,
    });
    setIsEditing(false);
  };

  const handleDeleteCompany = async (companyId: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa công ty này? Hành động này không thể hoàn tác.')) {
      return;
    }
    
    try {
      const response = await fetch(`/api/companies/${companyId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
      });
      
      const result = await response.json();
      
      if (response.ok) {
        toast.success('Công ty đã được xóa thành công!');
        // Refresh the company list
        fetchCompanies();
        // If the deleted company was the selected one, clear the selection
        if (selectedCompany && selectedCompany.id === companyId) {
          setSelectedCompany(null);
        }
      } else {
        throw new Error(result.error || 'Không thể xóa công ty');
      }
    } catch (error: any) {
      toast.error(error.message || 'Không thể xóa công ty');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Function to check if user can edit/delete a company
  const canEditCompany = (companyId: string) => {
    return companies.some(c => c.id === companyId);
  };

  // Hiển thị thông báo thành công sau khi tạo công ty
  if (showSuccessMessage && newlyCreatedCompany) {
    return (
      <div className="container mx-auto py-8 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl mx-auto"
        >
          <Card className="border-green-200 bg-green-50">
            <CardHeader className="text-center">
              <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-600" />
              <CardTitle className="text-green-800">Tạo công ty thành công!</CardTitle>
              <CardDescription className="text-green-700">
                Công ty "{newlyCreatedCompany.name}" đã được tạo thành công. Bây giờ bạn có thể bắt đầu đăng tin tuyển dụng.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 pb-6">
              <Button onClick={handleCreateJob} size="lg" className="w-full">
                <Briefcase className="mr-2 h-5 w-5" />
                Tạo việc làm ngay
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowSuccessMessage(false);
                  fetchCompanies();
                }}
                className="w-full"
              >
                Quản lý công ty
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (companies.length === 0) {
    return (
      <div className="container mx-auto py-8 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl mx-auto"
        >
          <Card>
            <CardHeader className="text-center">
              <Building2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <CardTitle>Chưa có công ty</CardTitle>
              <CardDescription>
                Bạn chưa tạo thông tin công ty. Tạo ngay để bắt đầu đăng tin tuyển dụng!
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center pb-6">
              <Button onClick={() => setShowCreateDialog(true)} size="lg">
                <Plus className="mr-2 h-5 w-5" />
                Tạo công ty
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Create Company Dialog */}
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Tạo công ty mới</DialogTitle>
              <DialogDescription>
                Điền thông tin công ty của bạn để bắt đầu tuyển dụng
              </DialogDescription>
            </DialogHeader>

            <Form {...companyForm}>
              <form
                onSubmit={companyForm.handleSubmit(handleCreateCompany)}
                className="space-y-4"
              >
                <FormField
                  control={companyForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tên công ty *</FormLabel>
                      <FormControl>
                        <Input placeholder="VD: Công ty TNHH ABC" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={companyForm.control}
                  name="website"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Website</FormLabel>
                      <FormControl>
                        <Input placeholder="https://example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={companyForm.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Địa điểm</FormLabel>
                      <FormControl>
                        <Input placeholder="Hà Nội, Việt Nam" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={companyForm.control}
                    name="size"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quy mô</FormLabel>
                        <FormControl>
                          <Input placeholder="VD: 50-100 nhân viên" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={companyForm.control}
                    name="founded"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Năm thành lập</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="2020"
                            {...field}
                            onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={companyForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mô tả công ty</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Giới thiệu về công ty..."
                          className="min-h-[120px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-4">
                  {/* Upload logo when creating company */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Logo công ty</label>
                    <div className="flex items-center gap-4">
                      <label 
                        className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                        aria-label="Upload company logo"
                      >
                        <Upload className="h-4 w-4" />
                        Chọn logo
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              if (file.size > 5 * 1024 * 1024) {
                                toast.error('Kích thước logo không được vượt quá 5MB');
                                return;
                              }
                              if (!file.type.startsWith('image/')) {
                                toast.error('Vui lòng chọn file ảnh');
                                return;
                              }
                              setCreateLogoFile(file);
                            }
                          }}
                          aria-label="Select company logo file"
                        />
                      </label>
                      <p className="text-xs text-muted-foreground">
                        Chọn ảnh logo công ty (tối đa 5MB)
                      </p>
                    </div>
                    
                    {createLogoFile && (
                      <div className="p-3 border rounded-lg bg-muted/50 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <File className="h-5 w-5 text-muted-foreground" />
                          <span className="text-sm font-medium">{createLogoFile.name}</span>
                          <span className="text-xs text-muted-foreground">
                            ({(createLogoFile.size / 1024 / 1024).toFixed(2)} MB)
                          </span>
                        </div>
                        <Button 
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setCreateLogoFile(null)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex justify-end gap-2 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowCreateDialog(false);
                        setCreateLogoFile(null); // Clear logo file when closing dialog
                      }}
                    >
                      Hủy
                    </Button>
                    <Button type="submit" disabled={isUploading}>
                      {isUploading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Đang tạo...
                        </>
                      ) : (
                        <>
                          <Plus className="mr-2 h-4 w-4" />
                          Tạo công ty
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6"
        >
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Building2 className="h-8 w-8" />
              Quản lý công ty
            </h1>
            <p className="text-muted-foreground mt-1">
              Cập nhật thông tin và quản lý các công ty của bạn
            </p>
          </div>
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Thêm công ty
          </Button>
        </motion.div>

        {/* Company List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <Card>
            <CardHeader>
              <CardTitle>Danh sách công ty</CardTitle>
              <CardDescription>
                Bạn có {companies.length} công ty
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {companies.map((company) => (
                  <Card 
                    key={company.id} 
                    className={`cursor-pointer hover:shadow-md transition-shadow ${
                      selectedCompany?.id === company.id ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => selectCompany(company)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        {company.logoUrl ? (
                          <img
                            src={company.logoUrl}
                            alt={company.name}
                            className="h-12 w-12 rounded-lg object-cover border"
                          />
                        ) : (
                          <div className="h-12 w-12 rounded-lg border flex items-center justify-center bg-muted">
                            <Building2 className="h-6 w-6 text-muted-foreground" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold truncate">{company.name}</h3>
                          {company.location && (
                            <p className="text-sm text-muted-foreground truncate">
                              {company.location}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {selectedCompany?.id === company.id && (
                            <div className="h-6 w-6 rounded-full bg-primary flex items-center justify-center">
                              <CheckCircle className="h-4 w-4 text-primary-foreground" />
                            </div>
                          )}
                          {/* Delete button - only show for companies user owns */}
                          {canEditCompany(company.id) && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteCompany(company.id);
                            }}
                            aria-label="Xóa công ty"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Selected Company Info */}
        {selectedCompany && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    {/* Company Logo Upload */}
                    <div className="relative">
                      {selectedCompany.logoUrl ? (
                        <img
                          src={selectedCompany.logoUrl}
                          alt={selectedCompany.name}
                          className="h-20 w-20 rounded-lg object-cover border"
                        />
                      ) : (
                        <div className="h-20 w-20 rounded-lg border flex items-center justify-center bg-muted">
                          <Building2 className="h-10 w-10 text-muted-foreground" />
                        </div>
                      )}
                      
                      {/* Upload and delete buttons overlay - only for companies user owns */}
                      {canEditCompany(selectedCompany.id) && (
                      <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 rounded-lg opacity-0 hover:opacity-100 transition-opacity">
                        <label 
                          className="p-2 bg-primary/80 rounded-full cursor-pointer"
                          aria-label="Upload company logo"
                        >
                          <Upload className="h-4 w-4 text-white" />
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleLogoChange}
                            aria-label="Select company logo file"
                          />
                        </label>
                        {selectedCompany?.logoUrl && (
                          <button 
                            className="p-2 bg-red-500/80 rounded-full cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteLogo();
                            }}
                            aria-label="Delete company logo"
                          >
                            <X className="h-4 w-4 text-white" />
                          </button>
                        )}
                      </div>
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <CardTitle className="text-2xl">{selectedCompany.name}</CardTitle>
                      {selectedCompany.website && (
                        <a
                          href={selectedCompany.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-primary hover:underline flex items-center gap-1 mt-1"
                        >
                          <Globe className="h-3 w-3" />
                          {selectedCompany.website}
                        </a>
                      )}
                    </div>
                  </div>
                  
                  {!isEditing && (
                    canEditCompany(selectedCompany.id) ? (
                      <Button onClick={() => setIsEditing(true)}>
                        <Edit2 className="mr-2 h-4 w-4" />
                        Chỉnh sửa
                      </Button>
                    ) : (
                      <Button variant="outline" disabled>
                        <Edit2 className="mr-2 h-4 w-4" />
                        Chỉ xem
                      </Button>
                    )
                  )}
                </div>
              </CardHeader>

              <CardContent>
                {/* Logo Upload Section */}
                {logoFile && (
                  <div className="mb-6 p-4 border rounded-lg bg-muted/50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <File className="h-8 w-8 text-muted-foreground" />
                        <div>
                          <p className="font-medium text-sm">{logoFile.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {(logoFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <Button 
                        onClick={handleUploadLogo}
                        disabled={isUploading}
                        size="sm"
                      >
                        {isUploading ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Đang tải lên...
                          </>
                        ) : (
                          <>
                            <Upload className="mr-2 h-4 w-4" />
                            Tải lên
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}
                
                {isEditing ? (
                  <Form {...companyForm}>
                    <form
                      onSubmit={companyForm.handleSubmit(handleUpdateCompany)}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-4 mb-4">
                        <div className="relative">
                          {selectedCompany?.logoUrl ? (
                            <img
                              src={selectedCompany.logoUrl}
                              alt={selectedCompany.name}
                              className="h-16 w-16 rounded-lg object-cover border"
                            />
                          ) : (
                            <div className="h-16 w-16 rounded-lg border flex items-center justify-center bg-muted">
                              <Building2 className="h-8 w-8 text-muted-foreground" />
                            </div>
                          )}
                                                
                          {/* Delete button for existing logo - only for companies user owns */}
                          {canEditCompany(selectedCompany.id) && selectedCompany?.logoUrl && (
                            <button 
                              className="absolute -top-2 -right-2 p-1.5 bg-red-500 text-white rounded-full shadow-md hover:bg-red-600"
                              onClick={handleDeleteLogo}
                              aria-label="Delete company logo"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                                              
                        <div>
                          {canEditCompany(selectedCompany.id) ? (
                            <>
                              <label 
                                className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                                aria-label="Upload company logo"
                              >
                                <Upload className="h-4 w-4" />
                                Chọn logo
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={handleLogoChange}
                                  aria-label="Select company logo file"
                                />
                              </label>
                              <p className="text-xs text-muted-foreground mt-1">
                                Chọn ảnh logo công ty (tối đa 5MB)
                              </p>
                            </>
                          ) : (
                            <div className="text-sm text-muted-foreground">
                              Không có quyền chỉnh sửa logo
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {logoFile && (
                        <div className="p-3 border rounded-lg bg-muted/50">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <File className="h-5 w-5 text-muted-foreground" />
                              <span className="text-sm font-medium">{logoFile.name}</span>
                            </div>
                            <Button 
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setLogoFile(null)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      )}
                      
                      <FormField
                        control={companyForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Tên công ty</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={companyForm.control}
                        name="website"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Website</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={companyForm.control}
                        name="location"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Địa điểm</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={companyForm.control}
                          name="size"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Quy mô</FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={companyForm.control}
                          name="founded"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Năm thành lập</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  {...field}
                                  onChange={(e) =>
                                    field.onChange(e.target.value ? Number(e.target.value) : undefined)
                                  }
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={companyForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Mô tả công ty</FormLabel>
                            <FormControl>
                              <Textarea className="min-h-[120px]" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="flex justify-end gap-2 pt-4">
                        {canEditCompany(selectedCompany.id) ? (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                              setIsEditing(false);
                              if (selectedCompany) {
                                companyForm.reset({
                                  name: selectedCompany.name,
                                  website: selectedCompany.website || '',
                                  location: selectedCompany.location || '',
                                  description: selectedCompany.description || '',
                                  size: selectedCompany.size || '',
                                  founded: selectedCompany.founded || null,
                                });
                                setLogoFile(null); // Clear logo file when canceling
                              }
                            }}
                          >
                            <X className="mr-2 h-4 w-4" />
                            Hủy
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            disabled={true}
                          >
                            <X className="mr-2 h-4 w-4" />
                            Không thể hủy
                          </Button>
                        )}
                        {canEditCompany(selectedCompany.id) ? (
                          <Button 
                            type="submit"
                            disabled={isUploading}
                          >
                            {isUploading ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Đang tải lên...
                              </>
                            ) : (
                              <>
                                <Save className="mr-2 h-4 w-4" />
                                Lưu thay đổi
                              </>
                            )}
                          </Button>
                        ) : (
                          <Button 
                            type="button"
                            variant="outline"
                            disabled={true}
                          >
                            <Save className="mr-2 h-4 w-4" />
                            Không có quyền chỉnh sửa
                          </Button>
                        )}
                      </div>
                    </form>
                  </Form>
                ) : (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {selectedCompany.location && (
                        <div className="flex items-start gap-3">
                          <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                          <div>
                            <p className="text-sm text-muted-foreground">Địa điểm</p>
                            <p className="font-medium">{selectedCompany.location}</p>
                          </div>
                        </div>
                      )}

                      {selectedCompany.size && (
                        <div className="flex items-start gap-3">
                          <Users className="h-5 w-5 text-muted-foreground mt-0.5" />
                          <div>
                            <p className="text-sm text-muted-foreground">Quy mô</p>
                            <p className="font-medium">{selectedCompany.size}</p>
                          </div>
                        </div>
                      )}

                      {selectedCompany.founded && (
                        <div className="flex items-start gap-3">
                          <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                          <div>
                            <p className="text-sm text-muted-foreground">Năm thành lập</p>
                            <p className="font-medium">{selectedCompany.founded}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {selectedCompany.description && (
                      <div className="pt-4 border-t">
                        <p className="text-sm text-muted-foreground mb-2">Về công ty</p>
                        <p className="text-base leading-relaxed whitespace-pre-wrap">
                          {selectedCompany.description}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Quick Stats */}
        {selectedCompany && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6"
          >
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-500/10 rounded-lg">
                    <Briefcase className="h-6 w-6 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">0</p>
                    <p className="text-sm text-muted-foreground">Tin tuyển dụng</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-green-500/10 rounded-lg">
                    <Users className="h-6 w-6 text-green-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">0</p>
                    <p className="text-sm text-muted-foreground">Ứng viên</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-purple-500/10 rounded-lg">
                    <Building2 className="h-6 w-6 text-purple-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">0</p>
                    <p className="text-sm text-muted-foreground">Lượt xem</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>

      {/* Create Company Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Tạo công ty mới</DialogTitle>
            <DialogDescription>
              Điền thông tin công ty của bạn để bắt đầu tuyển dụng
            </DialogDescription>
          </DialogHeader>

          <Form {...companyForm}>
            <form
              onSubmit={companyForm.handleSubmit(handleCreateCompany)}
              className="space-y-4"
            >
              <FormField
                control={companyForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tên công ty *</FormLabel>
                    <FormControl>
                      <Input placeholder="VD: Công ty TNHH ABC" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={companyForm.control}
                name="website"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Website</FormLabel>
                    <FormControl>
                      <Input placeholder="https://example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={companyForm.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Địa điểm</FormLabel>
                    <FormControl>
                      <Input placeholder="Hà Nội, Việt Nam" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={companyForm.control}
                  name="size"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quy mô</FormLabel>
                      <FormControl>
                        <Input placeholder="VD: 50-100 nhân viên" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={companyForm.control}
                  name="founded"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Năm thành lập</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="2020"
                          {...field}
                          onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={companyForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mô tả công ty</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Giới thiệu về công ty..."
                        className="min-h-[120px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-4">
                {/* Upload logo when creating company */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Logo công ty</label>
                  <div className="flex items-center gap-4">
                    <label 
                      className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                      aria-label="Upload company logo"
                    >
                      <Upload className="h-4 w-4" />
                      Chọn logo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            if (file.size > 5 * 1024 * 1024) {
                              toast.error('Kích thước logo không được vượt quá 5MB');
                              return;
                            }
                            if (!file.type.startsWith('image/')) {
                              toast.error('Vui lòng chọn file ảnh');
                              return;
                            }
                            setCreateLogoFile(file);
                          }
                        }}
                        aria-label="Select company logo file"
                      />
                    </label>
                    <p className="text-xs text-muted-foreground">
                      Chọn ảnh logo công ty (tối đa 5MB)
                    </p>
                  </div>
                  
                  {createLogoFile && (
                    <div className="p-3 border rounded-lg bg-muted/50 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <File className="h-5 w-5 text-muted-foreground" />
                        <span className="text-sm font-medium">{createLogoFile.name}</span>
                        <span className="text-xs text-muted-foreground">
                          ({(createLogoFile.size / 1024 / 1024).toFixed(2)} MB)
                        </span>
                      </div>
                      <Button 
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setCreateLogoFile(null)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
                
                <div className="flex justify-end gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowCreateDialog(false);
                      setCreateLogoFile(null); // Clear logo file when closing dialog
                    }}
                  >
                    Hủy
                  </Button>
                  <Button type="submit" disabled={isUploading}>
                    {isUploading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Đang tạo...
                      </>
                    ) : (
                      <>
                        <Plus className="mr-2 h-4 w-4" />
                        Tạo công ty
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}