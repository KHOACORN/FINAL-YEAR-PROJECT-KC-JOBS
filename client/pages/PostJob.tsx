import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "react-i18next";
import { useState, useRef, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { toast } from "sonner";
import { jobsApi, authApi, userApi, companiesApi } from "@/lib/api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Upload, X, Building, Briefcase, Loader2, Globe, MapPin } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

// Định nghĩa schema validation
const formSchema = (t: (key: string) => string, userHasCompany: boolean = false) =>
  z
    .object({
      title: z.string().min(5, "Tiêu đề phải có ít nhất 5 ký tự"),
      company: z.string().optional(),
      location: z.string().optional(),
      jobType: z.string({
        required_error: t("zod.errors.invalid_type_received_undefined"),
      }),
      salaryMin: z.coerce.number().min(0).optional(),
      salaryMax: z.coerce.number().min(0).optional(),
      description: z.string().optional(),
      requirements: z.string().optional(),
      benefits: z.string().optional(),
      skills: z.string().optional(),
      contactEmail: z.string().email("Email không hợp lệ"),
      // Thêm trường URL ảnh công việc (tùy chọn)
      jobImageUrl: z.string().optional(),
    })
    .refine(
      (data) => {
        if (data.salaryMin && data.salaryMax) {
          return data.salaryMax >= data.salaryMin;
        }
        return true;
      },
      {
        message: t("post_job.error.salary_comparison") || "Lương tối đa phải lớn hơn lương tối thiểu",
        path: ["salaryMax"],
      }
    );

export default function PostJob() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  // Ref for job image input
  const jobImageRef = useRef<HTMLInputElement>(null);
  
  // State for company search
  const [companySearch, setCompanySearch] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  
  // State for creating new company
  const [isCreateCompanyDialogOpen, setIsCreateCompanyDialogOpen] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newCompanyLogo, setNewCompanyLogo] = useState<string | null>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const companyLogoRef = useRef<HTMLInputElement>(null);
  
  // State for job image
  const [jobImage, setJobImage] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [userCompanies, setUserCompanies] = useState<any[]>([]); // User's owned companies
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');
  const [showCreateCompanyDialog, setShowCreateCompanyDialog] = useState(false);

  // State for edit mode
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);

  // Check if we're in edit mode
  useEffect(() => {
    const editParam = searchParams.get('edit');
    if (editParam) {
      setIsEditMode(true);
      setEditingJobId(editParam);
      
      // Load job data from localStorage
      const jobData = localStorage.getItem(`editJob_${editParam}`);
      if (jobData) {
        try {
          const job = JSON.parse(jobData);
          
          // Set form values
          form.reset({
            title: job.title || "",
            company: job.company?.name || "",
            location: job.location || "",
            jobType: job.type?.toLowerCase().replace('_', '-') || "",
            salaryMin: job.salaryMin || 0,
            salaryMax: job.salaryMax || 0,
            description: job.description || "",
            requirements: job.requirements || "",
            benefits: job.benefits || "",
            skills: job.skills?.map((s: any) => s.name).join(', ') || "",
            contactEmail: job.contactEmail || "",
            jobImageUrl: "",
          });
          
          // Set company selection
          if (job.companyId) {
            setSelectedCompanyId(job.companyId);
          }
          
          // Load job image if it exists
          if (job.imageUrl) {
            setJobImage(job.imageUrl);
          } else {
            const storedJobImage = localStorage.getItem(`jobImageUrl_${job.id}`);
            if (storedJobImage) {
              setJobImage(storedJobImage);
            }
          }
          
          // For job image, use the image from the job record
          if (job.imageUrl) {
            setJobImage(job.imageUrl);
          } else {
            const storedJobImage = localStorage.getItem(`jobImageUrl_${job.id}`);
            if (storedJobImage) {
              setJobImage(storedJobImage);
            }
          }
        } catch (err) {
          console.error('Error parsing job data:', err);
        }
      }
    }
  }, [searchParams]);

  // Fetch current user and their companies
  useEffect(() => {
   const fetchUserData = async () => {
      try {
        // Fetch user
       const userResponse: any = await authApi.getMe();
        setUser(userResponse);
        
        // If user is EMPLOYER, get their owned companies
        if (userResponse.role === 'EMPLOYER') {
         const userOwnedCompanies: any = await userApi.getUserCompanies();
          if (userOwnedCompanies.companies && userOwnedCompanies.companies.length > 0) {
            setUserCompanies(userOwnedCompanies.companies);
            setSelectedCompanyId(userOwnedCompanies.companies[0].id);
            setCompanySearch(userOwnedCompanies.companies[0].name);
          } else {
            // Employer has no company - must create one first
            console.log('Employer has no company, must create one first');
          }
        }
      } catch(err) {
       console.error('Error fetching user:', err);
      }
    };

    fetchUserData();
  }, [user?.id]); // Refetch when user changes

  // Search companies when typing - search ONLY in user's own companies
  useEffect(() => {
   const delayDebounce = setTimeout(() => {
      if (companySearch.trim()) {
        setIsSearching(true);
        // Search only in user's own companies
        const filtered = userCompanies.filter(company =>
          company.name.toLowerCase().includes(companySearch.toLowerCase())
        );
        setSearchResults(filtered.slice(0, 5)); // Limit to 5 results
        setShowSearchResults(true);
        setIsSearching(false);
      } else {
        setSearchResults([]);
        setShowSearchResults(false);
      }
    }, 300); // 300ms debounce

   return () => clearTimeout(delayDebounce);
  }, [companySearch, userCompanies]);

  // Update form resolver when userCompanies changes
  useEffect(() => {
    form.reset({
      title: "",
      company: userCompanies.length > 0 ? userCompanies[0].name : "",
      location: "",
      jobType: "",
      salaryMin: 0,
      salaryMax: 0,
      description: "",
      requirements: "",
      benefits: "",
      skills: "",
      contactEmail: "",
      jobImageUrl: "",
    });
    
    // Update resolver with new userCompanies status
    form.reset({}, { 
      keepValues: true,
      keepDirty: true,
      keepTouched: true,
      keepErrors: true,
      keepIsValid: true,
      keepDefaultValues: false,
      keepIsSubmitted: true,
      keepSubmitCount: true
    });
  }, [userCompanies]);

  // Handle company logo upload
  const handleCompanyLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Kích thước file không được vượt quá 5MB!");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setNewCompanyLogo(result);
        console.log("[DEBUG] Company logo loaded:", result.substring(0, 50) + "...");
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove company logo
  const removeCompanyLogo = () => {
    setNewCompanyLogo(null);
    if (companyLogoRef.current) {
      companyLogoRef.current.value = "";
    }
  };

  // Create new company with logo
  const handleCreateCompany = async () => {
    try {
      if (!newCompanyName.trim()) {
        toast.error("Vui lòng nhập tên công ty");
        return;
      }

      setIsUploadingLogo(true);
      let uploadedLogoUrl: string | null = null;

      // Upload logo if provided
      if (newCompanyLogo) {
        const formData = new FormData();
        
        if (newCompanyLogo.startsWith('data:image')) {
          const blob = await fetch(newCompanyLogo).then(r => r.blob());
          const file = new File([blob], `company-${Date.now()}.jpg`, { type: 'image/jpeg' });
          formData.append('image', file);
        }

        const token = localStorage.getItem('token');
        const response = await fetch('/api/companies/upload-logo-temp', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          uploadedLogoUrl = data.imageUrl;
          console.log("[DEBUG] Company logo uploaded:", uploadedLogoUrl);
        } else {
          console.warn("Failed to upload company logo, continuing without it");
        }
      }

      // Create company
      const createData: any = {
        name: newCompanyName.trim(),
      };
      
      if (uploadedLogoUrl) {
        createData.logoUrl = uploadedLogoUrl;
      }

      const newCompanyResponse: any = await companiesApi.create(createData);
      
      if (newCompanyResponse.company) {
        const createdCompany = newCompanyResponse.company;
        
        // Update local state
        setUserCompanies([...userCompanies, createdCompany]);
        setSelectedCompanyId(createdCompany.id);
        setCompanySearch(createdCompany.name);
        
        // Close dialog and reset
        setIsCreateCompanyDialogOpen(false);
        setNewCompanyName('');
        setNewCompanyLogo(null);
        
        toast.success(`Tạo công ty mới thành công: ${createdCompany.name}`);
        console.log("[DEBUG] Company created successfully:", createdCompany);
      }
    } catch (error) {
      console.error('Error creating company:', error);
      toast.error('Không thể tạo công ty. Vui lòng thử lại.');
    } finally {
      setIsUploadingLogo(false);
    }
  };

  // Khởi tạo form
  const form = useForm<z.infer<ReturnType<typeof formSchema>>>({
    resolver: zodResolver(formSchema(t)),
    defaultValues: {
      title: "",
      company: "", // Pre-fill company name if user has a company
      location: "",
      jobType: "",
      salaryMin: 0,
      salaryMax: 0,
      description: "",
      requirements: "",
      benefits: "",
      skills: "",
      contactEmail: "",
      jobImageUrl: "",
    },
  });

  // Handle job image upload
  const handleJobImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error("Kích thước file không được vượt quá 2MB!");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setJobImage(result);
        // Clear the URL field when file is uploaded
        form.setValue("jobImageUrl", "");
        console.log("[DEBUG] Job image file loaded, preview set to data URL");
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove job image
  const removeJobImage = () => {
    setJobImage(null);
    if (jobImageRef.current) {
      jobImageRef.current.value = "";
    }
    // Clear the URL field as well
    form.setValue("jobImageUrl", "");
  };

  // Xử lý submit form
  async function onSubmit(values: z.infer<ReturnType<typeof formSchema>>) {
    try {
      console.log("[DEBUG] Form submitted with values:", JSON.stringify(values, null, 2));
      
      // Map jobType từ tiếng Việt sang enum API
      const jobTypeMap: Record<string, string> = {
        "full-time": "FULL_TIME",
        "part-time": "PART_TIME",
        "remote": "REMOTE",
        "contract": "CONTRACT",
        "internship": "INTERNSHIP",
      };

      // Prepare job data
      const jobData: any = {
        title: values.title,
        description: values.description,
        location: values.location,
        type: jobTypeMap[values.jobType] || "FULL_TIME",
        experienceLevel: "MID",
        salaryMin: values.salaryMin || undefined,
        salaryMax: values.salaryMax || undefined,
      };
      
      // Add company ID if selected
      if (selectedCompanyId) {
        jobData.companyId = selectedCompanyId;
      } else if (values.company && values.company.trim()) {
        // If no company selected but company name provided in search, create/find company
        // First check if company exists by name
       const existingCompany = userCompanies.find(
         c => c.name.toLowerCase() === values.company!.toLowerCase()
        );
        
        if (existingCompany) {
          jobData.companyId = existingCompany.id;
        } else {
          // Create new company
          try {
           const newCompanyResponse: any = await companiesApi.create({
              name: values.company,
            });
            
            if (newCompanyResponse.company) {
              jobData.companyId = newCompanyResponse.company.id;
             toast.success(`Tạo công ty mới thành công: ${values.company}`);
            }
          } catch(createError) {
           console.error('Error creating company:', createError);
           toast.error('Không thể tạo công ty. Vui lòng thử lại.');
            throw createError;
          }
        }
      }
      
      // Upload job image first if provided (before creating the job)
      let uploadedImageUrl: string | null = null;
      
      console.log("[DEBUG] Submitting job with:");
      console.log("  - jobImage state:", jobImage ? jobImage.substring(0, 50) + "..." : "null");
      console.log("  - form jobImageUrl:", values.jobImageUrl);
      
      // Check if jobImageUrl from form has a valid URL
      const formImageUrl = values.jobImageUrl?.trim();
      
      if (formImageUrl && formImageUrl.startsWith('http')) {
        // Use the URL directly from form input
        uploadedImageUrl = formImageUrl;
        console.log("[DEBUG] Using job image URL from form:", uploadedImageUrl);
      } else if (jobImage && !formImageUrl) {
        // Only upload file if no URL is provided in the form
        console.log("[DEBUG] No form URL, will upload job image file");
        if (jobImage.startsWith('data:image')) {
          // Convert data URL to blob if needed
          const blob = await fetch(jobImage).then(r => r.blob());
          const file = new File([blob], `job-temp-${Date.now()}.jpg`, { type: 'image/jpeg' });
          
          try {
            const uploadResult = await jobsApi.uploadJobImageForNew(file);
            uploadedImageUrl = uploadResult.imageUrl;
            console.log("[DEBUG] Job image uploaded successfully:", uploadedImageUrl);
          } catch (uploadError) {
            console.error('[ERROR] Error uploading job image:', uploadError);
            toast.error('Lỗi khi upload ảnh công việc, nhưng công việc vẫn sẽ được tạo.');
          }
        } else if (jobImage.startsWith('http')) {
          // If it's already a URL, use it directly
          uploadedImageUrl = jobImage;
          console.log("[DEBUG] Using job image from state (URL):", uploadedImageUrl);
        }
      } else {
        console.log("[DEBUG] No job image provided");
      }
      
      // Add image URL to job data if available
      if (uploadedImageUrl) {
        jobData.imageUrl = uploadedImageUrl;
      }
      
      // Create job
      const result: any = await jobsApi.create(jobData);
      console.log("Job created:", result);
      
      // No company image handling needed - only job images are supported
      
      // Hiển thị thông báo thành công
      toast.success(t("post_job.success") || "Đăng tin thành công!");
      
      // Chuyển hướng đến trang jobs sau khi đăng tin
      setTimeout(() => {
        navigate("/jobs");
      }, 1500);
    } catch (error) {
      console.error("Error posting job:", error);
      toast.error(
        error instanceof Error 
          ? error.message 
          : "Có lỗi xảy ra khi đăng tin. Vui lòng thử lại."
      );
    }
  }

  return (
    <div className="container py-8">
      <h1 className="text-3xl font-bold mb-6">{t("post_job.title")}</h1>
      
      <Card className="mb-8 border border-slate-200/50 dark:border-slate-700">
        <CardHeader>
          <CardTitle>{t("post_job.form_title")}</CardTitle>
          <CardDescription>
            {t("post_job.form_desc", "Bạn có thể đăng tin tuyển dụng với bất kỳ thông tin nào (chỉ tiêu đề là bắt buộc)")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Company Selection - Search or Create */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Tên công ty</label>
                <div className="relative">
                  <Input
                    placeholder="Nhập tên công ty để tìm hoặc tạo mới..."
                    value={companySearch}
                    onChange={(e) => setCompanySearch(e.target.value)}
                    onFocus={() => companySearch && setShowSearchResults(true)}
                    onBlur={() => setTimeout(() => setShowSearchResults(false), 200)}
                  />
                  {isSearching && (
                    <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin text-muted-foreground" />
                  )}
                  
                  {/* Search Results Dropdown */}
                  {showSearchResults && searchResults.length > 0 && (
                    <div className="absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-60 overflow-auto">
                      {searchResults.map((company) => {
                        const isUserCompany = userCompanies.some(uc => uc.id === company.id);
                        return (
                          <button
                            key={company.id}
                            className="w-full px-4 py-2 text-left hover:bg-accent flex items-center gap-3 transition-colors"
                            onClick={() => {
                              setSelectedCompanyId(company.id);
                              setCompanySearch(company.name);
                              setShowSearchResults(false);
                             toast.success(`Đã chọn công ty: ${company.name}`);
                            }}
                          >
                            {company.logoUrl ? (
                              <img src={company.logoUrl} alt={company.name} className="h-8 w-8 rounded object-cover" />
                            ) : (
                              <Building className="h-8 w-8 text-muted-foreground" />
                            )}
                            <div className="flex-1">
                              <p className="font-medium">{company.name}</p>
                              {company.location && (
                                <p className="text-xs text-muted-foreground">{company.location}</p>
                              )}
                              {isUserCompany && (
                                <Badge variant="secondary" className="text-xs mt-1 bg-green-100 text-green-700">
                                  Của bạn
                                </Badge>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
                
                {/* Selected Company Info */}
                {selectedCompanyId && (() => {
                 const selected = userCompanies.find(c => c.id === selectedCompanyId);
                  if (!selected) return null;
                 return (
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-start gap-3">
                        {selected.logoUrl ? (
                          <img src={selected.logoUrl} alt={selected.name} className="h-10 w-10 rounded object-cover" />
                        ) : (
                          <Building className="h-10 w-10 text-muted-foreground" />
                        )}
                        <div className="flex-1">
                          <p className="font-semibold text-green-800">{selected.name}</p>
                          {selected.website && (
                            <a href={selected.website} target="_blank" rel="noopener noreferrer" className="text-xs text-green-700 hover:underline flex items-center gap-1">
                              <Globe className="h-3 w-3" />
                              {selected.website}
                            </a>
                          )}
                          {selected.location && (
                            <p className="text-xs text-green-700 flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {selected.location}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()}
                
                <p className="text-xs text-muted-foreground">
                  💡 Tìm công ty đã tồn tại hoặc nhập tên mới để tạo công ty mới
                </p>
                
                {/* Button to open create company dialog */}
                {!selectedCompanyId && (
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    onClick={() => setIsCreateCompanyDialogOpen(true)}
                    className="w-full mt-2"
                  >
                    <Building className="h-4 w-4 mr-2" />
                    Tạo công ty mới
                  </Button>
                )}
              </div>

              {/* Image Upload Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Job Image Only - Removed Company Image Section */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Ảnh công việc</label>
                  <div className="space-y-3">
                    {/* Upload file option */}
                    <div className="relative">
                      <Avatar className="h-24 w-24 rounded-xl border border-slate-200/50 dark:border-slate-700">
                        <AvatarImage src={jobImage || undefined} className="object-cover rounded-xl" />
                        <AvatarFallback className="bg-gradient-to-br from-accent/10 to-accent/5 rounded-xl border border-slate-200/50 dark:border-slate-700">
                          <Briefcase className="h-8 w-8 text-accent" />
                        </AvatarFallback>
                      </Avatar>
                      {jobImage ? (
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                          onClick={removeJobImage}
                          aria-label="Xóa ảnh công việc"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="secondary"
                          size="icon"
                          className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                          onClick={() => jobImageRef.current?.click()}
                          aria-label="Tải ảnh công việc"
                        >
                          <Upload className="h-3 w-3" />
                        </Button>
                      )}
                      <input
                        ref={jobImageRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleJobImageUpload}
                        aria-label="Chọn ảnh công việc"
                      />
                    </div>
                    
                    {/* URL input option */}
                    <FormField
                      control={form.control}
                      name="jobImageUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input 
                              placeholder="URL ảnh công việc (tùy chọn)" 
                              {...field} 
                              value={field.value || ''}
                              onChange={(e) => {
                                const urlValue = e.target.value.trim();
                                field.onChange(urlValue);
                                
                                // If URL is provided, use it as preview and clear file upload
                                if (urlValue && urlValue.startsWith('http')) {
                                  setJobImage(urlValue);
                                  if (jobImageRef.current) {
                                    jobImageRef.current.value = "";
                                  }
                                  console.log("[DEBUG] Job image URL set from input:", urlValue);
                                } else if (!urlValue) {
                                  // If URL is cleared, also clear the preview
                                  setJobImage(null);
                                  console.log("[DEBUG] Job image URL cleared");
                                }
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <p className="text-xs text-muted-foreground">Ảnh minh họa cho công việc (tùy chọn - tối đa 2MB) hoặc URL ảnh</p>
                  </div>
                </div>
                
                {/* Empty column to maintain grid layout */}
                <div></div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("post_job.job_title")}</FormLabel>
                      <FormControl>
                        <Input placeholder="Ví dụ: Frontend Developer" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("post_job.location")}</FormLabel>
                      <FormControl>
                        <Input placeholder="Địa điểm (tùy chọn)" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="jobType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("post_job.job_type")}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Chọn loại công việc" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="full-time">Toàn thời gian</SelectItem>
                          <SelectItem value="part-time">Bán thời gian</SelectItem>
                          <SelectItem value="remote">Từ xa</SelectItem>
                          <SelectItem value="contract">Hợp đồng</SelectItem>
                          <SelectItem value="internship">Thực tập</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="salaryMin"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("post_job.salary_min")}</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="Ví dụ: 1000" {...field} />
                      </FormControl>
                      <FormDescription>USD/tháng hoặc thỏa thuận</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="salaryMax"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("post_job.salary_max")}</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="Ví dụ: 2000" {...field} />
                      </FormControl>
                      <FormDescription>USD/tháng hoặc thỏa thuận</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("post_job.description")}</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Mô tả công việc (tùy chọn)" 
                        className="min-h-[120px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="requirements"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("post_job.requirements")}</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Yêu cầu công việc (tùy chọn)" 
                        className="min-h-[120px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="benefits"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("post_job.benefits")}</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Quyền lợi (tùy chọn)" 
                        className="min-h-[120px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="skills"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("post_job.skills")}</FormLabel>
                    <FormControl>
                      <Input placeholder="Kỹ năng yêu cầu (tùy chọn)" {...field} />
                    </FormControl>
                    <FormDescription>Phân cách các kỹ năng bằng dấu phẩy</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="contactEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("post_job.contact_email")}</FormLabel>
                    <FormControl>
                      <Input placeholder="email@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="flex justify-end gap-4">
                <Button type="button" variant="outline" onClick={() => navigate("/jobs")}>
                  {t("post_job.cancel")}
                </Button>
                <Button type="submit">
                  {t("post_job.submit")}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      {/* Create Company Dialog */}
      <Dialog open={isCreateCompanyDialogOpen} onOpenChange={setIsCreateCompanyDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Tạo Công Ty Mới</DialogTitle>
            <DialogDescription>
              Nhập thông tin công ty của bạn để bắt đầu đăng tin tuyển dụng
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Tên công ty *</label>
              <Input
                placeholder="Ví dụ: Công ty TNHH ABC"
                value={newCompanyName}
                onChange={(e) => setNewCompanyName(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Logo công ty (Tùy chọn)</label>
              <div className="flex items-start gap-4">
                <div className="relative">
                  <Avatar className="h-20 w-20 rounded-xl border border-slate-200/50 dark:border-slate-700">
                    <AvatarImage src={newCompanyLogo || undefined} className="object-cover rounded-xl" />
                    <AvatarFallback className="bg-gradient-to-br from-accent/10 to-accent/5 rounded-xl border border-slate-200/50 dark:border-slate-700">
                      <Building className="h-8 w-8 text-accent" />
                    </AvatarFallback>
                  </Avatar>
                  {newCompanyLogo && (
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                      onClick={removeCompanyLogo}
                      aria-label="Xóa logo"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                  <input
                    ref={companyLogoRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleCompanyLogoUpload}
                    aria-label="Chọn logo công ty"
                  />
                </div>
                <div className="flex-1">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => companyLogoRef.current?.click()}
                    disabled={isUploadingLogo}
                    className="w-full"
                  >
                    {isUploadingLogo ? (
                      <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Đang tải...</>
                    ) : (
                      <><Upload className="h-4 w-4 mr-2" />Chọn ảnh</>
                    )}
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">
                    JPG, PNG - Tối đa 5MB
                  </p>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateCompanyDialogOpen(false)}>
              Hủy
            </Button>
            <Button 
              onClick={handleCreateCompany} 
              disabled={!newCompanyName.trim() || isUploadingLogo}
            >
              {isUploadingLogo ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Đang tạo...</>
              ) : (
                <><Building className="h-4 w-4 mr-2" />Tạo công ty</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}