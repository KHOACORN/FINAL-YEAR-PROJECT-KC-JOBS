import { useAuth } from "@/components/AuthProvider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Briefcase, Plus, Trash2, MapPin, Users, DollarSign, Calendar, Eye, Loader2, Search, Edit3, CheckCircle2, XCircle, Filter, Image as ImageIcon, X, Building, Upload
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Job {
  id: string;
  title: string;
  type: string;
  isActive: boolean;
  createdAt: string;
  location: string;
  salaryMin?: number;
  salaryMax?: number;
  description?: string;
 requirements?: string;
  benefits?: string;
 imageUrl?: string;
  _count?: { applications: number };
  company?: {
    id: string;
    name: string;
    logoUrl?: string;
  };
  skills?: Array<{name: string}>;
}

interface Company {
  id: string;
  name: string;
  logoUrl?: string;
  description?: string;
  location?: string;
  website?: string;
}

export default function ManageJobsComplete() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [editFormData, setEditFormData] = useState({
    title: "", location: "", type: "Full-time", salaryMin: "", salaryMax: "",
    description: "", requirements: "", benefits: "", isActive: true,
    skills: ""
  });
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [activeTab, setActiveTab] = useState<'jobs' | 'companies'>('jobs');
  
  // Company edit states
  const [isEditCompanyDialogOpen, setIsEditCompanyDialogOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [editCompanyFormData, setEditCompanyFormData] = useState({
    name: "", description: "", location: "", website: ""
  });
  const [companyLogoFile, setCompanyLogoFile] = useState<File | null>(null);
  const [isUploadingCompanyLogo, setIsUploadingCompanyLogo] = useState(false);
  const companyLogoInputRef = useRef<HTMLInputElement>(null);

  const fetchJobs = async () => {
    try {
      setLoading(true);
     const token = localStorage.getItem('token');
     const response = await fetch('/api/jobs', { headers: { Authorization: `Bearer ${token}` } });
      if (response.ok) {
       const data = await response.json();
        setJobs(data.jobs || []);
      }
    } catch (error) {
      toast.error('Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/user/companies', { headers: { Authorization: `Bearer ${token}` } });
      if (response.ok) {
        const data = await response.json();
        setCompanies(data.companies || []);
      }
    } catch (error) {
      console.error('Error fetching companies:', error);
    }
  };

  useEffect(() => { 
    // Clear any cached data before fetching
    localStorage.removeItem('cached_jobs');
    fetchJobs(); 
    fetchCompanies();
  }, [user?.id]); // Refetch when user changes

  // Handle company edit
  const handleEditCompany = (company: Company) => {
    setEditingCompany(company);
    setEditCompanyFormData({
      name: company.name,
      description: company.description || "",
      location: company.location || "",
      website: company.website || ""
    });
    setCompanyLogoFile(null);
    setIsEditCompanyDialogOpen(true);
  };

  // Handle company logo change
  const handleCompanyLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Kích thước file không được vượt quá 5MB!");
        return;
      }
      setCompanyLogoFile(file);
    }
  };

  // Handle update company
  const handleUpdateCompany = async () => {
    if (!editingCompany || !editCompanyFormData.name.trim()) {
      toast.error("Vui lòng nhập tên công ty");
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const updateData: any = { ...editCompanyFormData };

      // Upload new logo if provided
      if (companyLogoFile) {
        setIsUploadingCompanyLogo(true);
        const formData = new FormData();
        formData.append('logo', companyLogoFile); // Changed from 'image' to 'logo' to match backend

        const response = await fetch(`/api/companies/${editingCompany.id}/logo`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          updateData.logoUrl = data.imageUrl;
          console.log("[DEBUG] Company logo updated:", data.imageUrl);
        } else {
          console.warn("Failed to upload company logo, continuing without it");
        }
        setIsUploadingCompanyLogo(false);
      }

      // Update company info
      const response = await fetch(`/api/companies/${editingCompany.id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(updateData),
      });

      if (response.ok) {
        toast.success('Cập nhật thông tin công ty thành công!');
        setIsEditCompanyDialogOpen(false);
        fetchCompanies(); // Refresh company list
      } else {
        throw new Error('Cập nhật thất bại');
      }
    } catch (error) {
      console.error('Error updating company:', error);
      toast.error('Có lỗi xảy ra khi cập nhật');
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
   const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
      toast.error('Chỉ chấp nhận ảnh dưới 5MB');
      return;
    }
    try {
      setIsUploadingImage(true);
     const token = localStorage.getItem('token');
     const formData = new FormData();
      formData.append('image', file);
     const response = await fetch('/api/jobs/upload-image', {
       method: 'POST',
       headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (response.ok) {
       const data = await response.json();
        setUploadedImageUrl(data.imageUrl);
        toast.success('Upload thành công!');
      }
    } catch (error) {
      toast.error('Upload thất bại');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleEditJob = (job: Job) => {
    setEditingJob(job);
    // Format skills as comma-separated string
    const skillsString = job.skills && Array.isArray(job.skills) 
      ? job.skills.map((s: any) => s.name || s).join(', ')
      : '';
    
    setEditFormData({
      title: job.title, location: job.location, type: job.type,
      salaryMin: job.salaryMin?.toString() || "", salaryMax: job.salaryMax?.toString() || "",
      description: job.description || "", requirements: job.requirements || "",
      benefits: job.benefits || "", isActive: job.isActive,
      skills: skillsString
    });
    setUploadedImageUrl(job.imageUrl || "");
    setIsEditDialogOpen(true);
  };

  const handleUpdateJob = async () => {
    if (!editingJob || !editFormData.title.trim() || !editFormData.location.trim()) {
      toast.error('Vui lòng điền đầy đủ thông tin bắt buộc');
      return;
    }
    try {
     const token = localStorage.getItem('token');
     const updateData = {
        ...editFormData,
        salaryMin: editFormData.salaryMin ? parseFloat(editFormData.salaryMin) : null,
        salaryMax: editFormData.salaryMax ? parseFloat(editFormData.salaryMax) : null,
        imageUrl: uploadedImageUrl || undefined,
        // Convert skills string to array
        skills: editFormData.skills.split(',').map(s => s.trim()).filter(s => s.length > 0).join(', ')
      };
     const response = await fetch(`/api/jobs/${editingJob.id}`, {
       method: 'PUT',
       headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(updateData),
      });
      if (response.ok) {
        toast.success('Cập nhật thành công!');
        setIsEditDialogOpen(false);
        fetchJobs();
      } else {
        throw new Error('Cập nhật thất bại');
      }
    } catch (error) {
      toast.error('Có lỗi xảy ra');
    }
  };

  const handleDeleteJob = async () => {
    if (!selectedJobId) return;
    try {
     const token = localStorage.getItem('token');
     const response = await fetch(`/api/jobs/${selectedJobId}`, {
       method: 'DELETE',
       headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        toast.success('Đã xóa!');
        setJobs(jobs.filter(job => job.id !== selectedJobId));
        setIsDeleteDialogOpen(false);
        setSelectedJobId(null);
      }
    } catch (error) {
      toast.error('Không thể xóa');
    }
  };

  const handleToggleStatus = async (job: Job) => {
    try {
     const token = localStorage.getItem('token');
     const response = await fetch(`/api/jobs/${job.id}/status`, {
       method: 'PATCH',
       headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ isActive: !job.isActive }),
      });
      if (response.ok) {
        toast.success(job.isActive ? 'Đã tạm dừng' : 'Đã kích hoạt');
        fetchJobs();
      }
    } catch (error) {
      toast.error('Cập nhật thất bại');
    }
  };

  const filteredJobs = jobs.filter(job => {
   const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.location.toLowerCase().includes(searchTerm.toLowerCase());
   const matchesStatus = statusFilter === "all" || 
                         (statusFilter === "active" && job.isActive) ||
                         (statusFilter === "inactive" && !job.isActive);
    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateString: string) => {
   const date = new Date(dateString);
   const now = new Date();
   const diff = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 0) return 'Hôm nay';
    if (diff === 1) return '1 ngày trước';
    if (diff < 7) return `${diff} ngày trước`;
    return `${Math.floor(diff / 30)} tháng trước`;
  };

  if (loading) return <div className="flex items-center justify-center min-h-[400px]"><Loader2 className="h-12 w-12 animate-spin" /></div>;

 return (
    <div className="container px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Quản lý thông tin tuyển dụng</h1>
          <p className="text-muted-foreground">Quản lý công việc và công ty của bạn</p>
        </div>
        <Button asChild className="bg-blue-600 hover:bg-blue-700">
          <Link to="/post-job"><Plus className="h-4 w-4 mr-2" />Đăng tin mới</Link>
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b">
        <Button
          variant={activeTab === 'jobs' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('jobs')}
          className="rounded-t-lg"
        >
          <Briefcase className="h-4 w-4 mr-2" />
          Tin tuyển dụng ({jobs.length})
        </Button>
        <Button
          variant={activeTab === 'companies' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('companies')}
          className="rounded-t-lg"
        >
          <Building className="h-4 w-4 mr-2" />
          Công ty của bạn ({companies.length})
        </Button>
      </div>

      {/* Jobs Tab Content */}
      {activeTab === 'jobs' && (
        <>
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Tổng số tin</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{jobs.length}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Đang hoạt động</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold text-green-600">{jobs.filter(j => j.isActive).length}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Tạm dừng</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold text-red-600">{jobs.filter(j => !j.isActive).length}</div></CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Tìm kiếm..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
            </div>
            <Select value={statusFilter} onValueChange={(v: any) => setStatusFilter(v)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="active">Đang hoạt động</SelectItem>
                <SelectItem value="inactive">Tạm dừng</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Jobs List */}
      <div className="space-y-4">
        {filteredJobs.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Briefcase className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold">Không tìm thấy công việc</h3>
            </CardContent>
          </Card>
        ) : (
          filteredJobs.map((job) => (
            <Card key={job.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex gap-4">
                  {job.imageUrl && (
                    <div className="w-32 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                      <img src={job.imageUrl} alt={job.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-lg">{job.title}</h3>
                      <Badge variant={job.isActive ? 'default' : 'secondary'} className={job.isActive ? 'bg-green-600' : 'bg-red-600'}>
                        {job.isActive ? 'Đang hoạt động' : 'Tạm dừng'}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-3 text-sm text-muted-foreground mb-3">
                      <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{job.location}</span>
                      <span className="flex items-center gap-1"><Users className="h-3 w-3" />{job._count?.applications || 0} ứng viên</span>
                      {job.salaryMin && <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" />{job.salaryMin.toLocaleString()}₫</span>}
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{formatDate(job.createdAt)}</span>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => navigate(`/jobs/${job.id}`)}><Eye className="h-3 w-3 mr-1" />Xem</Button>
                      <Button variant="outline" size="sm" onClick={() => handleEditJob(job)}><Edit3 className="h-3 w-3 mr-1" />Sửa</Button>
                      <Button variant={job.isActive ? "destructive" : "default"} size="sm" onClick={() => handleToggleStatus(job)}>
                        {job.isActive ? <><XCircle className="h-3 w-3 mr-1" />Tạm dừng</> : <><CheckCircle2 className="h-3 w-3 mr-1" />Kích hoạt</>}
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => { setSelectedJobId(job.id); setIsDeleteDialogOpen(true); }} className="text-red-600 hover:text-red-700">
                        <Trash2 className="h-3 w-3 mr-1" />Xóa
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Delete Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận xóa</DialogTitle>
            <DialogDescription>Hành động này không thể hoàn tác</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Hủy</Button>
            <Button variant="destructive" onClick={handleDeleteJob}><Trash2 className="h-4 w-4 mr-2" />Xóa</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Chỉnh sửa công việc</DialogTitle>
            <DialogDescription>{editingJob?.title}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid gap-2">
              <Label>Tiêu đề *</Label>
              <Input value={editFormData.title} onChange={(e) => setEditFormData({...editFormData, title: e.target.value})} />
            </div>
            <div className="grid gap-2">
              <Label>Địa điểm *</Label>
              <Input value={editFormData.location} onChange={(e) => setEditFormData({...editFormData, location: e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Lương tối thiểu (VNĐ)</Label>
                <Input type="number" value={editFormData.salaryMin} onChange={(e) => setEditFormData({...editFormData, salaryMin: e.target.value})} />
              </div>
              <div className="grid gap-2">
                <Label>Lương tối đa (VNĐ)</Label>
                <Input type="number" value={editFormData.salaryMax} onChange={(e) => setEditFormData({...editFormData, salaryMax: e.target.value})} />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Mô tả công việc</Label>
              <Textarea value={editFormData.description} onChange={(e) => setEditFormData({...editFormData, description: e.target.value})} rows={4} />
            </div>
            <div className="grid gap-2">
              <Label>Yêu cầu</Label>
              <Textarea value={editFormData.requirements} onChange={(e) => setEditFormData({...editFormData, requirements: e.target.value})} rows={4} />
            </div>
            <div className="grid gap-2">
              <Label>Phúc lợi</Label>
              <Textarea value={editFormData.benefits} onChange={(e) => setEditFormData({...editFormData, benefits: e.target.value})} rows={3} />
            </div>
            
            {/* Skills Input */}
            <div className="grid gap-2">
              <Label className="flex items-center gap-2">
                Kỹ năng yêu cầu 
                <span className="text-red-500 text-xs">*</span>
              </Label>
              <Textarea 
                value={editFormData.skills} 
                onChange={(e) => setEditFormData({...editFormData, skills: e.target.value})} 
                rows={3}
                placeholder="Ví dụ: React, TypeScript, JavaScript, CSS"
              />
              <p className="text-xs text-muted-foreground">
                Nhập các kỹ năng cách nhau bằng dấu phẩy. Tối thiểu 1 kỹ năng.
              </p>
            </div>
            
            {/* Image Upload */}
            <div className="grid gap-2">
              <Label>Hình ảnh</Label>
              <div className="flex gap-4 items-start">
                {uploadedImageUrl && (
                  <div className="relative w-32 h-24 rounded-lg overflow-hidden bg-gray-100">
                    <img src={uploadedImageUrl} alt="Preview" className="w-full h-full object-cover" />
                    <button onClick={() => setUploadedImageUrl("")} className="absolute top-1 right-1 bg-red-500 rounded-full p-1 text-white hover:bg-red-600" title="Remove image">
                      <X className="h-3 w-3" />
                      <span className="sr-only">Remove image</span>
                    </button>
                  </div>
                )}
                <div className="flex-1">
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} disabled={isUploadingImage} className="hidden" aria-label="Upload job image" />
                  <Button variant="outline" onClick={() => fileInputRef.current?.click()} disabled={isUploadingImage} title="Upload image">
                    {isUploadingImage ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Đang upload...</> : <><ImageIcon className="h-4 w-4 mr-2" />Chọn ảnh</>}
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">Tối đa 5MB, định dạng JPG/PNG</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Switch checked={editFormData.isActive} onCheckedChange={(checked) => setEditFormData({...editFormData, isActive: checked})} />
              <Label>Đang hoạt động</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Hủy</Button>
            <Button onClick={handleUpdateJob}><Edit3 className="h-4 w-4 mr-2" />Lưu thay đổi</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </>
      )}

      {/* Companies Tab Content */}
      {activeTab === 'companies' && (
        <div className="space-y-4">
          {companies.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Building className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold">Bạn chưa có công ty nào</h3>
                <p className="text-muted-foreground mt-2">Tạo công ty mới để bắt đầu đăng tin tuyển dụng</p>
                <Button asChild className="mt-4">
                  <Link to="/post-job"><Plus className="h-4 w-4 mr-2" />Tạo công ty</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            companies.map((company) => (
              <Card key={company.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex gap-4">
                    {company.logoUrl ? (
                      <img src={company.logoUrl} alt={company.name} className="w-20 h-20 rounded-lg object-cover" />
                    ) : (
                      <div className="w-20 h-20 rounded-lg bg-gray-100 flex items-center justify-center">
                        <Building className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{company.name}</h3>
                      {company.location && (
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                          <MapPin className="h-3 w-3" />{company.location}
                        </p>
                      )}
                      {company.website && (
                        <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline mt-1 block">
                          {company.website}
                        </a>
                      )}
                      <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{company.description || 'Không có mô tả'}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <a href={`/post-job?companyId=${company.id}`}>Đăng tin</a>
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleEditCompany(company)}
                      >
                        <Edit3 className="h-3 w-3 mr-1" />Sửa
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
      
      {/* Edit Company Dialog */}
      <Dialog open={isEditCompanyDialogOpen} onOpenChange={setIsEditCompanyDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Chỉnh Sửa Thông Tin Công Ty</DialogTitle>
            <DialogDescription>
              Cập nhật thông tin công ty của bạn
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid gap-2">
              <Label>Tên công ty *</Label>
              <Input 
                value={editCompanyFormData.name} 
                onChange={(e) => setEditCompanyFormData({...editCompanyFormData, name: e.target.value})} 
                placeholder="Ví dụ: Công ty TNHH ABC"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Địa điểm</Label>
                <Input 
                  value={editCompanyFormData.location} 
                  onChange={(e) => setEditCompanyFormData({...editCompanyFormData, location: e.target.value})} 
                  placeholder="Hà Nội, TP.HCM..."
                />
              </div>
              <div className="grid gap-2">
                <Label>Website</Label>
                <Input 
                  value={editCompanyFormData.website} 
                  onChange={(e) => setEditCompanyFormData({...editCompanyFormData, website: e.target.value})} 
                  placeholder="https://example.com"
                />
              </div>
            </div>
            
            <div className="grid gap-2">
              <Label>Mô tả công ty</Label>
              <Textarea 
                value={editCompanyFormData.description} 
                onChange={(e) => setEditCompanyFormData({...editCompanyFormData, description: e.target.value})} 
                rows={4}
                placeholder="Mô tả ngắn gọn về công ty của bạn..."
              />
            </div>
            
            {/* Logo Upload */}
            <div className="grid gap-2">
              <Label>Logo công ty (Tùy chọn)</Label>
              <div className="flex items-start gap-4">
                <div className="relative">
                  <Avatar className="h-20 w-20 rounded-xl border border-slate-200/50 dark:border-slate-700">
                    <AvatarImage 
                      src={companyLogoFile ? URL.createObjectURL(companyLogoFile) : editingCompany?.logoUrl} 
                      className="object-cover rounded-xl" 
                    />
                    <AvatarFallback className="bg-gradient-to-br from-accent/10 to-accent/5 rounded-xl border border-slate-200/50 dark:border-slate-700">
                      <Building className="h-8 w-8 text-accent" />
                    </AvatarFallback>
                  </Avatar>
                  {companyLogoFile && (
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                      onClick={() => setCompanyLogoFile(null)}
                      aria-label="Xóa logo"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                  <input
                    ref={companyLogoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleCompanyLogoChange}
                    aria-label="Chọn logo công ty"
                  />
                </div>
                <div className="flex-1">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => companyLogoInputRef.current?.click()}
                    disabled={isUploadingCompanyLogo}
                    className="w-full"
                  >
                    {isUploadingCompanyLogo ? (
                      <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Đang tải...</>
                    ) : (
                      <><Upload className="h-4 w-4 mr-2" />Chọn ảnh mới</>
                    )}
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">
                    JPG, PNG - Tối đa 5MB
                  </p>
                  {editingCompany?.logoUrl && !companyLogoFile && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Logo hiện tại sẽ được giữ nguyên nếu không chọn ảnh mới
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditCompanyDialogOpen(false)}>
              Hủy
            </Button>
            <Button 
              onClick={handleUpdateCompany} 
              disabled={!editCompanyFormData.name.trim() || isUploadingCompanyLogo}
            >
              {isUploadingCompanyLogo ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Đang cập nhật...</>
              ) : (
                <><Edit3 className="h-4 w-4 mr-2" />Lưu thay đổi</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
