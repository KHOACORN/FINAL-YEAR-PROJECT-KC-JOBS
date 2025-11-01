import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "react-i18next";
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
import { Upload, X, Building, Briefcase } from "lucide-react";

// Định nghĩa schema validation
const formSchema = (t: (key: string) => string, userHasCompany: boolean = false) =>
  z
    .object({
      title: z.string().min(5, "Tiêu đề phải có ít nhất 5 ký tự"),
      company: userHasCompany 
        ? z.string().optional() 
        : z.string().min(2, "Tên công ty phải có ít nhất 2 ký tự"),
      location: z.string().min(2, "Địa điểm phải có ít nhất 2 ký tự"),
      jobType: z.string({
        required_error: t("zod.errors.invalid_type_received_undefined"),
      }),
      salaryMin: z.coerce.number().min(0).optional(),
      salaryMax: z.coerce.number().min(0).optional(),
      description: z.string().min(20, "Mô tả phải có ít nhất 20 ký tự"),
      requirements: z.string().min(20, "Yêu cầu phải có ít nhất 20 ký tự"),
      benefits: z.string().min(20, "Quyền lợi phải có ít nhất 20 ký tự"),
      skills: z.string().min(5, "Kỹ năng phải có ít nhất 5 ký tự"),
      contactEmail: z.string().email("Email không hợp lệ"),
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
  
  // Refs for file inputs
  const companyImageRef = useRef<HTMLInputElement>(null);
  const jobImageRef = useRef<HTMLInputElement>(null);
  
  // State for images
  const [companyImage, setCompanyImage] = useState<string | null>(null);
  const [jobImage, setJobImage] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [userCompanies, setUserCompanies] = useState<any[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');

  // Fetch current user and their companies
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Fetch user
        const userResponse: any = await authApi.getMe();
        setUser(userResponse);
        
        // Fetch user's companies
        try {
          const companiesResponse: any = await userApi.getUserCompanies();
          
          if (companiesResponse.companies) {
            setUserCompanies(companiesResponse.companies);
            if (companiesResponse.companies.length > 0) {
              setSelectedCompanyId(companiesResponse.companies[0].id);
            }
          }
        } catch (err) {
          console.error('Error fetching user companies:', err);
        }
      } catch (err) {
        console.error('Error fetching user:', err);
      }
    };

    fetchUserData();
  }, []);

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
    },
  });

  // Handle company image upload
  const handleCompanyImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error("Kích thước file không được vượt quá 2MB!");
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setCompanyImage(result);
      };
      reader.readAsDataURL(file);
    }
  };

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
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove company image
  const removeCompanyImage = () => {
    setCompanyImage(null);
    if (companyImageRef.current) {
      companyImageRef.current.value = "";
    }
  };

  // Remove job image
  const removeJobImage = () => {
    setJobImage(null);
    if (jobImageRef.current) {
      jobImageRef.current.value = "";
    }
  };

  // Xử lý submit form
  async function onSubmit(values: z.infer<ReturnType<typeof formSchema>>) {
    try {
      // Map jobType từ tiếng Việt sang enum API
      const jobTypeMap: Record<string, string> = {
        "full-time": "FULL_TIME",
        "part-time": "PART_TIME",
        "remote": "REMOTE",
        "contract": "CONTRACT",
        "internship": "INTERNSHIP",
      };

      // Chuẩn bị dữ liệu để gửi lên API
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
      } else if (values.company) {
        // If no company selected but company name provided, use it to create/find company
        jobData.company = values.company;
      }

      // Gọi API để tạo job
      const result: any = await jobsApi.create(jobData);
      console.log("Job created:", result);
      
      // Save images to localStorage
      if (companyImage && (selectedCompanyId || values.company)) {
        // Save using company name as key for consistency with Home page
        const companyName = userCompanies.find(c => c.id === selectedCompanyId)?.name || values.company;
        if (companyName) {
          localStorage.setItem(`companyImage_${companyName}`, companyImage);
        }
      }
      
      if (jobImage && result?.job?.id) {
        localStorage.setItem(`jobImage_${result.job.id}`, jobImage);
        // Also update global job images storage
        const storedJobImages = localStorage.getItem('jobImages');
        const jobImages = storedJobImages ? JSON.parse(storedJobImages) : {};
        jobImages[result.job.id] = jobImage;
        localStorage.setItem('jobImages', JSON.stringify(jobImages));
      }
      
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
            {t("post_job.form_desc", "Điền đầy đủ thông tin để đăng tin tuyển dụng của bạn")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Company Selection */}
              {userCompanies.length > 0 && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Chọn công ty</label>
                  <Select value={selectedCompanyId} onValueChange={setSelectedCompanyId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn công ty" />
                    </SelectTrigger>
                    <SelectContent>
                      {userCompanies.map(company => (
                        <SelectItem key={company.id} value={company.id}>
                          {company.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">Chọn công ty để đăng tin</p>
                </div>
              )}
              
              {/* Company Creation (if no companies or want to create new) */}
              {(userCompanies.length === 0 || !selectedCompanyId) && (
                <FormField
                  control={form.control}
                  name="company"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("post_job.company")}</FormLabel>
                      <FormControl>
                        <Input placeholder="Nhập tên công ty" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              
              {/* Image Upload Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Company Image */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Ảnh công ty</label>
                  <div className="relative">
                    <Avatar className="h-24 w-24 rounded-xl border border-slate-200/50 dark:border-slate-700">
                      <AvatarImage src={companyImage || undefined} className="object-cover rounded-xl" />
                      <AvatarFallback className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl border border-slate-200/50 dark:border-slate-700">
                        <Building className="h-8 w-8 text-primary" />
                      </AvatarFallback>
                    </Avatar>
                    {companyImage ? (
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                        onClick={removeCompanyImage}
                        aria-label="Xóa ảnh công ty"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="secondary"
                        size="icon"
                        className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                        onClick={() => companyImageRef.current?.click()}
                        aria-label="Tải ảnh công ty"
                      >
                        <Upload className="h-3 w-3" />
                      </Button>
                    )}
                    <input
                      ref={companyImageRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleCompanyImageUpload}
                      aria-label="Chọn ảnh công ty"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">Ảnh logo công ty (tối đa 2MB)</p>
                </div>
                
                {/* Job Image */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Ảnh công việc</label>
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
                  <p className="text-xs text-muted-foreground">Ảnh minh họa cho công việc (tối đa 2MB)</p>
                </div>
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
                        <Input placeholder="Ví dụ: Hà Nội" {...field} />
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
                        placeholder="Mô tả chi tiết về công việc, trách nhiệm..." 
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
                        placeholder="Các yêu cầu về kinh nghiệm, bằng cấp..." 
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
                        placeholder="Các quyền lợi, chế độ đãi ngộ..." 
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
                      <Input placeholder="Ví dụ: React, TypeScript, Node.js" {...field} />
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
    </div>
  );
}