import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useTranslation } from "react-i18next";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Mail, Lock, User, ShieldCheck, Eye, EyeOff, UserCheck, Building2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { useAuth } from "@/components/AuthProvider";
import { ReactNode, useState } from "react";

const createSignInSchema = (t: (key: string) => string) =>
  z.object({
    email: z.string().email().optional(),
    password: z.string().min(6).optional(),
    role: z.enum(["CANDIDATE", "EMPLOYER", "GUEST"], {
      required_error: "Vui lòng chọn vai trò",
    }),
    remember: z.boolean().optional(),
  });

const createSignUpSchema = (t: (key: string) => string) =>
  z
    .object({
      name: z.string().min(2),
      email: z.string().email(),
      password: z.string().min(8),
      role: z.enum(["CANDIDATE", "EMPLOYER"], {
        required_error: "Vui lòng chọn vai trò",
      }),
      agree: z.boolean(),
    })
    .refine((d) => d.agree === true, { path: ["agree"] });

// Guest user doesn't need signup - just quick access

interface AuthProps {
  onAuthSuccess?: () => void;
}

export default function Auth({ onAuthSuccess }: AuthProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const [params] = useSearchParams();
  const defaultTab = params.get("tab") === "signup" ? "signup" : "signin";
  const { setAuth } = useAuth();
  const navigate = useNavigate();

  // States for password visibility
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);

  const signInSchema = createSignInSchema(t);
  const signUpSchema = createSignUpSchema(t);

  const signinForm = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    defaultValues: { 
      email: "", 
      password: "", 
      role: "CANDIDATE", 
      remember: true 
    },
    mode: "onChange",
  });

  const signupForm = useForm<z.infer<typeof signUpSchema>>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", email: "", password: "", role: "CANDIDATE", agree: false },
    mode: "onChange",
  });
  
  // Track selected role for conditional rendering (must be after form initialization)
  const selectedRole = signinForm.watch("role");

  const onSignin = async (v: z.infer<typeof signInSchema>) => {
    try {
      console.log('[GUEST LOGIN] Starting guest login flow, role:', v.role);
      
      // Handle GUEST login - no credentials needed
      if (v.role === 'GUEST') {
        console.log('[GUEST LOGIN] Sending guest login request to API');
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: 'GUEST' }),
        });

        console.log('[GUEST LOGIN] API response status:', res.status);
        const data = await res.json();
        console.log('[GUEST LOGIN] API response data:', data);

        if (!res.ok) {
          console.error('[GUEST LOGIN] Login failed:', data.error);
          throw new Error(data.error || "Guest login failed");
        }

        console.log('[GUEST LOGIN] Setting auth context with user:', data.user);
        setAuth({ user: data.user, token: data.token });
        toast.success('Đã truy cập với tư cách Khách');
        
        // Redirect to guest dashboard for guests
        if (onAuthSuccess) {
          console.log('[GUEST LOGIN] Calling onAuthSuccess callback and navigating to guest dashboard');
          onAuthSuccess();
          setTimeout(() => {
            console.log('[GUEST LOGIN] Navigating to /guest/dashboard');
            navigate("/guest/dashboard");
          }, 500);
        } else {
          console.log('[GUEST LOGIN] Direct navigation to /guest/dashboard');
          navigate("/guest/dashboard");
        }
        return;
      }

      // Regular login for CANDIDATE and EMPLOYER
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(v), // Gửi cả role để validate
      });

      const data = await res.json();

      if (!res.ok) {
        // Nếu sai role, hiển thị thông báo cụ thể
        if (res.status === 403 && data.expectedRole) {
          const roleText = data.expectedRole === 'CANDIDATE' ? 'Ứng viên' : 'Nhà tuyển dụng';
          toast.error(`Sai vai trò!`, {
            description: `Tài khoản này đăng ký với tư cách: ${roleText}. Vui lòng chọn lại.`
          });
          // Tự động chọn đúng role
          signinForm.setValue('role', data.expectedRole);
          return;
        }
        throw new Error(data.error || "Đăng nhập thất bại");
      }

      setAuth({ user: data.user, token: data.token });

      const firstName = data.user.name.split(" ")[0];
      toast.success(`Chào mừng ${firstName}! Đăng nhập thành công.`);

      // Redirect based on role
      let redirectTo = "/about";
      if (data.user.role === "ADMIN") {
        // For admin, go directly to admin dashboard
        redirectTo = "/admin";
      } else if (data.user.role === "EMPLOYER") {
        // For employer, go to employer dashboard after about
        setTimeout(() => navigate("/employer/dashboard"), 1500);
      } else if (data.user.role === "GUEST") {
        // For guest, go to guest dashboard
        redirectTo = "/guest/dashboard";
      } else {
        // For candidate, go to candidate dashboard after about
        setTimeout(() => navigate("/dashboard"), 1500);
      }
      
      if (onAuthSuccess) {
        onAuthSuccess();
        setTimeout(() => navigate(redirectTo), 500);
      } else {
        navigate(redirectTo);
      }
    } catch (e: any) {
      toast.error(e.message || "Đăng nhập thất bại");
      console.error("Login error:", e);
    }
  };

  const onSignup = async (v: z.infer<typeof signUpSchema>) => {
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: v.name,
          email: v.email,
          password: v.password,
          role: v.role,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Đăng ký thất bại");
      }

      // Store email for potential resend verification
      localStorage.setItem('pending_verification_email', v.email);

      // Show success message for email verification
      toast.success(`Chúc mừng ${v.name}! Tài khoản đã được tạo thành công. Vui lòng kiểm tra email để lấy mã xác nhận.`);

      // Redirect to verification page immediately
      setTimeout(() => {
        navigate('/verify-email');
      }, 1500);
    } catch (e: any) {
      toast.error(e.message || "Đăng ký thất bại");
      console.error("Register error:", e);
    }
  };

  // Render dạng modal (khi được gọi từ Landing)
  const isModal = !!onAuthSuccess;

  if (isModal) {
    return (
      <div className="w-full">
        <Tabs defaultValue={defaultTab} className="w-full">
          <TabsList className="w-full">
            <TabsTrigger className="flex-1" value="signin">
              {t("auth.signin")}
            </TabsTrigger>
            <TabsTrigger className="flex-1" value="signup">
              {t("auth.signup")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="signin" className="mt-6">
            <Form {...signinForm}>
              <form
                onSubmit={signinForm.handleSubmit(onSignin)}
                className="space-y-4"
              >
                {/* Role Selection - Đầu tiên */}
                <FormField
                  control={signinForm.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel className="text-base font-semibold">Bạn đăng nhập với tư cách</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          value={field.value}
                          className="grid grid-cols-1 sm:grid-cols-3 gap-3"
                        >
                          <div>
                            <RadioGroupItem
                              value="CANDIDATE"
                              id="signin-candidate"
                              className="peer sr-only"
                            />
                            <label
                              htmlFor="signin-candidate"
                              className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-3 sm:p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 peer-data-[state=checked]:shadow-md [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/10 cursor-pointer transition-all"
                            >
                              <UserCheck className="mb-2 h-5 w-5 peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:text-primary" />
                              <div className="text-center">
                                <div className="font-semibold text-sm peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:text-primary">Ứng viên</div>
                                <div className="text-xs text-muted-foreground mt-0.5 peer-data-[state=checked]:text-foreground peer-data-[state=checked]:font-medium [&:has([data-state=checked])]:text-foreground [&:has([data-state=checked])]:font-medium">Tìm việc làm</div>
                              </div>
                            </label>
                          </div>
                          <div>
                            <RadioGroupItem
                              value="EMPLOYER"
                              id="signin-employer"
                              className="peer sr-only"
                            />
                            <label
                              htmlFor="signin-employer"
                              className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-3 sm:p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 peer-data-[state=checked]:shadow-md [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/10 cursor-pointer transition-all"
                            >
                              <Building2 className="mb-2 h-5 w-5 peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:text-primary" />
                              <div className="text-center">
                                <div className="font-semibold text-sm peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:text-primary">Nhà tuyển dụng</div>
                                <div className="text-xs text-muted-foreground mt-0.5 peer-data-[state=checked]:text-foreground peer-data-[state=checked]:font-medium [&:has([data-state=checked])]:text-foreground [&:has([data-state=checked])]:font-medium">Tuyển nhân tài</div>
                              </div>
                            </label>
                          </div>
                          <div>
                            <RadioGroupItem
                              value="GUEST"
                              id="signin-guest"
                              className="peer sr-only"
                            />
                            <label
                              htmlFor="signin-guest"
                              className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-3 sm:p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 peer-data-[state=checked]:shadow-md [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/10 cursor-pointer transition-all"
                            >
                              <ShieldCheck className="mb-2 h-5 w-5 peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:text-primary" />
                              <div className="text-center">
                                <div className="font-semibold text-sm peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:text-primary">Khách</div>
                                <div className="text-xs text-muted-foreground mt-0.5 peer-data-[state=checked]:text-foreground peer-data-[state=checked]:font-medium [&:has([data-state=checked])]:text-foreground [&:has([data-state=checked])]:font-medium">Tham quan</div>
                              </div>
                            </label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={signinForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className={selectedRole === 'GUEST' ? 'hidden' : ''}>
                      <FormLabel>{t("auth.email")}</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            className="pl-9"
                            placeholder="you@example.com"
                            type="email"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={signinForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem className={selectedRole === 'GUEST' ? 'hidden' : ''}>
                      <FormLabel>{t("auth.password")}</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            className="pl-9 pr-10"
                            placeholder="••••••••"
                            type={showSignInPassword ? "text" : "password"}
                            {...field}
                          />
                          <button
                            type="button"
                            onClick={() => setShowSignInPassword(!showSignInPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                            aria-label={showSignInPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                          >
                            {showSignInPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Guest quick access button */}
                {selectedRole === 'GUEST' && (
                  <Button 
                    type="button"
                    onClick={async () => {
                      console.log('[GUEST BUTTON] Button clicked - calling onSignin directly');
                      // Directly call onSignin with GUEST role data
                      await onSignin({ role: 'GUEST' });
                    }}
                    className="w-full min-h-[48px] bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold shadow-lg active:scale-95 transition-transform"
                  >
                    <ShieldCheck className="mr-2 h-5 w-5" />
                    Truy cập nhanh với tư cách Khách
                  </Button>
                )}
                
                {/* Regular login button for Candidate/Employer */}
                {selectedRole !== 'GUEST' && (
                  <>
                    <div className="flex items-center justify-between">
                      <FormField
                        control={signinForm.control}
                        name="remember"
                        render={({ field }) => (
                          <div className="flex items-center gap-2">
                            <Checkbox
                              checked={!!field.value}
                              onCheckedChange={(v) => field.onChange(Boolean(v))}
                              id="remember"
                            />
                            <label
                              htmlFor="remember"
                              className="text-sm text-muted-foreground"
                            >
                              {t("auth.remember")}
                            </label>
                          </div>
                        )}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        className="h-auto p-0 text-sm"
                        onClick={() =>
                          toast.message(t("auth.forgot_password_toast"))
                        }
                      >
                        {t("auth.forgot")}
                      </Button>
                    </div>
                    <Button type="submit" className="w-full">
                      {t("auth.signin")}
                    </Button>
                  </>
                )}
              </form>
            </Form>
          </TabsContent>

          <TabsContent value="signup" className="mt-6">
            <Form {...signupForm}>
              <form
                onSubmit={signupForm.handleSubmit(onSignup)}
                className="space-y-4"
              >
                <FormField
                  control={signupForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("auth.name")}</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            className="pl-9"
                            placeholder={t("auth.name.placeholder")}
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={signupForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("auth.email")}</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            className="pl-9"
                            placeholder="you@example.com"
                            type="email"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={signupForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("auth.password")}</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            className="pl-9 pr-10"
                            placeholder="••••••••"
                            type={showSignUpPassword ? "text" : "password"}
                            {...field}
                          />
                          <button
                            type="button"
                            onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                            aria-label={showSignUpPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                          >
                            {showSignUpPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Role Selection */}
                <FormField
                  control={signupForm.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Bạn đăng ký với tư cách</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                        >
                          <div>
                            <RadioGroupItem
                              value="CANDIDATE"
                              id="candidate"
                              className="peer sr-only"
                            />
                            <label
                              htmlFor="candidate"
                              className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-3 sm:p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 peer-data-[state=checked]:shadow-md [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/10 cursor-pointer transition-all"
                            >
                              <UserCheck className="mb-3 h-6 w-6 peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:text-primary" />
                              <div className="text-center">
                                <div className="font-semibold peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:text-primary">Ứng viên</div>
                                <div className="text-xs text-muted-foreground mt-1 peer-data-[state=checked]:text-foreground peer-data-[state=checked]:font-medium [&:has([data-state=checked])]:text-foreground [&:has([data-state=checked])]:font-medium">Tìm kiếm công việc</div>
                              </div>
                            </label>
                          </div>
                          <div>
                            <RadioGroupItem
                              value="EMPLOYER"
                              id="employer"
                              className="peer sr-only"
                            />
                            <label
                              htmlFor="employer"
                              className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-3 sm:p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 peer-data-[state=checked]:shadow-md [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/10 cursor-pointer transition-all"
                            >
                              <Building2 className="mb-3 h-6 w-6 peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:text-primary" />
                              <div className="text-center">
                                <div className="font-semibold peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:text-primary">Nhà tuyển dụng</div>
                                <div className="text-xs text-muted-foreground mt-1 peer-data-[state=checked]:text-foreground peer-data-[state=checked]:font-medium [&:has([data-state=checked])]:text-foreground [&:has([data-state=checked])]:font-medium">Tuyển dụng nhân tài</div>
                              </div>
                            </label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={signupForm.control}
                  name="agree"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={!!field.value}
                          onCheckedChange={(v) =>
                            field.onChange(Boolean(v))
                          }
                          id="agree"
                        />
                        <label
                          htmlFor="agree"
                          className="text-sm text-muted-foreground"
                        >
                          {t("auth.agree")}{" "}
                          <Link
                            to="/terms"
                            className="underline underline-offset-4"
                          >
                            {t("auth.terms")}
                          </Link>
                        </label>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full">
                  {t("auth.create")}
                </Button>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <div className="h-px flex-1 bg-border" /> {t("auth.or")}{" "}
                  <div className="h-px flex-1 bg-border" />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    // Lưu role vào localStorage trước khi redirect Google OAuth
                    const selectedRole = signupForm.getValues('role');
                    localStorage.setItem('pending_oauth_role', selectedRole);
                    // Redirect to Google OAuth
                    window.location.href = '/api/auth/google';
                  }}
                >
                  <svg
                    aria-hidden
                    viewBox="0 0 24 24"
                    className="mr-2 h-4 w-4"
                  >
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.82-.07-1.64-.2-2.43H12v4.6h6.46a5.52 5.52 0 01-2.39 3.62v3h3.86c2.26-2.08 3.56-5.14 3.56-8.79z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.86-3c-1.07.72-2.44 1.15-4.09 1.15-3.14 0-5.8-2.12-6.75-4.98H1.26v3.13A12 12 0 0012 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.25 14.26A7.21 7.21 0 014.87 12c0-.78.13-1.54.38-2.26V6.61H1.26A12 12 0 000 12c0 1.93.46 3.76 1.26 5.39l4-3.13z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.76 0 3.35.61 4.6 1.8l3.45-3.45A11.94 11.94 0 0012 0 12 12 0 001.26 6.61l3.99 3.13C6.2 6.88 8.86 4.75 12 4.75z"
                    />
                  </svg>
                  {t("auth.google")}
                </Button>
              </form>
            </Form>
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  // Render dạng trang (khi vào /auth)
  return (
    <section className="relative">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-br from-primary/20 via-accent/20 to-transparent blur-3xl" />
      </div>
      <div className="container py-16 md:py-24">
        <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" />{" "}
              {t("auth.secure")}
            </div>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight md:text-4xl">
              {t("auth.title")}
            </h1>
            <p className="mt-3 text-muted-foreground md:text-lg">
              {t("auth.subtitle")}
            </p>
            <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
              <li>• {t("auth.benefit1")}</li>
              <li>• {t("auth.benefit2")}</li>
              <li>• {t("auth.benefit3")}</li>
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.05 }}
          >
            <div className="overflow-hidden rounded-2xl border bg-card p-6 shadow-sm">
              <Tabs defaultValue={defaultTab} className="w-full">
                <TabsList className="w-full">
                  <TabsTrigger className="flex-1" value="signin">
                    {t("auth.signin")}
                  </TabsTrigger>
                  <TabsTrigger className="flex-1" value="signup">
                    {t("auth.signup")}
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="signin" className="mt-6">
                  <Form {...signinForm}>
                    <form
                      onSubmit={signinForm.handleSubmit(onSignin)}
                      className="space-y-4"
                    >
                      {/* Role Selection - Đầu tiên */}
                      <FormField
                        control={signinForm.control}
                        name="role"
                        render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel className="text-base font-semibold">Bạn đăng nhập với tư cách</FormLabel>
                            <FormControl>
                              <RadioGroup
                                onValueChange={field.onChange}
                                value={field.value}
                                className="grid grid-cols-1 sm:grid-cols-3 gap-3"
                              >
                                <div>
                                  <RadioGroupItem
                                    value="CANDIDATE"
                                    id="page-signin-candidate"
                                    className="peer sr-only"
                                  />
                                  <label
                                    htmlFor="page-signin-candidate"
                                    className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-3 sm:p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 peer-data-[state=checked]:shadow-md [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/10 cursor-pointer transition-all"
                                  >
                                    <UserCheck className="mb-2 h-5 w-5 peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:text-primary" />
                                    <div className="text-center">
                                      <div className="font-semibold text-sm peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:text-primary">Ứng viên</div>
                                      <div className="text-xs text-muted-foreground mt-0.5 peer-data-[state=checked]:text-foreground peer-data-[state=checked]:font-medium [&:has([data-state=checked])]:text-foreground [&:has([data-state=checked])]:font-medium">Tìm việc làm</div>
                                    </div>
                                  </label>
                                </div>
                                <div>
                                  <RadioGroupItem
                                    value="EMPLOYER"
                                    id="page-signin-employer"
                                    className="peer sr-only"
                                  />
                                  <label
                                    htmlFor="page-signin-employer"
                                    className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-3 sm:p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 peer-data-[state=checked]:shadow-md [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/10 cursor-pointer transition-all"
                                  >
                                    <Building2 className="mb-2 h-5 w-5 peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:text-primary" />
                                    <div className="text-center">
                                      <div className="font-semibold text-sm peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:text-primary">Nhà tuyển dụng</div>
                                      <div className="text-xs text-muted-foreground mt-0.5 peer-data-[state=checked]:text-foreground peer-data-[state=checked]:font-medium [&:has([data-state=checked])]:text-foreground [&:has([data-state=checked])]:font-medium">Tuyển nhân tài</div>
                                    </div>
                                  </label>
                                </div>
                                <div>
                                  <RadioGroupItem
                                    value="GUEST"
                                    id="page-signin-guest"
                                    className="peer sr-only"
                                  />
                                  <label
                                    htmlFor="page-signin-guest"
                                    className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-3 sm:p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 peer-data-[state=checked]:shadow-md [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/10 cursor-pointer transition-all"
                                  >
                                    <ShieldCheck className="mb-2 h-5 w-5 peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:text-primary" />
                                    <div className="text-center">
                                      <div className="font-semibold text-sm peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:text-primary">Khách</div>
                                      <div className="text-xs text-muted-foreground mt-0.5 peer-data-[state=checked]:text-foreground peer-data-[state=checked]:font-medium [&:has([data-state=checked])]:text-foreground [&:has([data-state=checked])]:font-medium">Tham quan</div>
                                    </div>
                                  </label>
                                </div>
                              </RadioGroup>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={signinForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem className={selectedRole === 'GUEST' ? 'hidden' : ''}>
                            <FormLabel>{t("auth.email")}</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                  className="pl-9"
                                  placeholder="you@example.com"
                                  type="email"
                                  {...field}
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={signinForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem className={selectedRole === 'GUEST' ? 'hidden' : ''}>
                            <FormLabel>{t("auth.password")}</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                  className="pl-9 pr-10"
                                  placeholder="••••••••"
                                  type={showSignInPassword ? "text" : "password"}
                                  {...field}
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowSignInPassword(!showSignInPassword)}
                                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                  aria-label={showSignInPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                                >
                                  {showSignInPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                  ) : (
                                    <Eye className="h-4 w-4" />
                                  )}
                                </button>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      {/* Guest quick access button */}
                      {selectedRole === 'GUEST' && (
                        <Button 
                          type="button"
                          onClick={async () => {
                            console.log('[GUEST BUTTON] Button clicked (page version) - calling onSignin directly');
                            // Directly call onSignin with GUEST role data
                            await onSignin({ role: 'GUEST' });
                          }}
                          className="w-full min-h-[48px] bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold shadow-lg active:scale-95 transition-transform"
                        >
                          <ShieldCheck className="mr-2 h-5 w-5" />
                          Truy cập nhanh với tư cách Khách
                        </Button>
                      )}
                      
                      {/* Regular login button for Candidate/Employer */}
                      {selectedRole !== 'GUEST' && (
                        <>
                          <div className="flex items-center justify-between">
                            <FormField
                              control={signinForm.control}
                              name="remember"
                              render={({ field }) => (
                                <div className="flex items-center gap-2">
                                  <Checkbox
                                    checked={!!field.value}
                                    onCheckedChange={(v) =>
                                      field.onChange(Boolean(v))
                                    }
                                    id="remember"
                                  />
                                  <label
                                    htmlFor="remember"
                                    className="text-sm text-muted-foreground"
                                  >
                                    {t("auth.remember")}
                                  </label>
                                </div>
                              )}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              className="h-auto p-0 text-sm"
                              onClick={() =>
                                toast.message(t("auth.forgot_password_toast"))
                              }
                            >
                              {t("auth.forgot")}
                            </Button>
                          </div>
                          <Button type="submit" className="w-full">
                            {t("auth.signin")}
                          </Button>
                        </>
                      )}
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <div className="h-px flex-1 bg-border" /> {t("auth.or")}{" "}
                        <div className="h-px flex-1 bg-border" />
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        onClick={() => {
                          // Get selected role and redirect to appropriate Google OAuth endpoint
                          const selectedRole = signinForm.getValues('role');
                          const oauthEndpoint = selectedRole === 'EMPLOYER' 
                            ? '/api/auth/google/employer' 
                            : '/api/auth/google/candidate';
                          window.location.href = oauthEndpoint;
                        }}
                      >
                        <svg
                          aria-hidden
                          viewBox="0 0 24 24"
                          className="mr-2 h-4 w-4"
                        >
                          <path
                            fill="#4285F4"
                            d="M23.49 12.27c0-.82-.07-1.64-.2-2.43H12v4.6h6.46a5.52 5.52 0 01-2.39 3.62v3h3.86c2.26-2.08 3.56-5.14 3.56-8.79z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.86-3c-1.07.72-2.44 1.15-4.09 1.15-3.14 0-5.8-2.12-6.75-4.98H1.26v3.13A12 12 0 0012 24z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.25 14.26A7.21 7.21 0 014.87 12c0-.78.13-1.54.38-2.26V6.61H1.26A12 12 0 000 12c0 1.93.46 3.76 1.26 5.39l4-3.13z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 4.75c1.76 0 3.35.61 4.6 1.8l3.45-3.45A11.94 11.94 0 0012 0 12 12 0 001.26 6.61l3.99 3.13C6.2 6.88 8.86 4.75 12 4.75z"
                          />
                        </svg>
                        {t("auth.google")}
                      </Button>
                      <p className="text-center text-sm text-muted-foreground">
                        {t("auth.noAccount")}{" "}
                        <Link
                          to="/auth?tab=signup"
                          className="font-medium text-primary"
                        >
                          {t("auth.signup")}
                        </Link>
                      </p>
                    </form>
                  </Form>
                </TabsContent>

                <TabsContent value="signup" className="mt-6">
                  <Form {...signupForm}>
                    <form
                      onSubmit={signupForm.handleSubmit(onSignup)}
                      className="space-y-4"
                    >
                      {/* Role Selection - Đầu tiên */}
                      <FormField
                        control={signupForm.control}
                        name="role"
                        render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel className="text-base font-semibold">Bạn đăng ký với tư cách</FormLabel>
                            <FormControl>
                              <RadioGroup
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                              >
                                <div>
                                  <RadioGroupItem
                                    value="CANDIDATE"
                                    id="page-signup-candidate"
                                    className="peer sr-only"
                                  />
                                  <label
                                    htmlFor="page-signup-candidate"
                                    className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-3 sm:p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 peer-data-[state=checked]:shadow-md [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/10 cursor-pointer transition-all"
                                  >
                                    <UserCheck className="mb-3 h-6 w-6 peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:text-primary" />
                                    <div className="text-center">
                                      <div className="font-semibold peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:text-primary">Ứng viên</div>
                                      <div className="text-xs text-muted-foreground mt-1 peer-data-[state=checked]:text-foreground peer-data-[state=checked]:font-medium [&:has([data-state=checked])]:text-foreground [&:has([data-state=checked])]:font-medium">Tìm kiếm công việc</div>
                                    </div>
                                  </label>
                                </div>
                                <div>
                                  <RadioGroupItem
                                    value="EMPLOYER"
                                    id="page-signup-employer"
                                    className="peer sr-only"
                                  />
                                  <label
                                    htmlFor="page-signup-employer"
                                    className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-3 sm:p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 peer-data-[state=checked]:shadow-md [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-primary/10 cursor-pointer transition-all"
                                  >
                                    <Building2 className="mb-3 h-6 w-6 peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:text-primary" />
                                    <div className="text-center">
                                      <div className="font-semibold peer-data-[state=checked]:text-primary [&:has([data-state=checked])]:text-primary">Nhà tuyển dụng</div>
                                      <div className="text-xs text-muted-foreground mt-1 peer-data-[state=checked]:text-foreground peer-data-[state=checked]:font-medium [&:has([data-state=checked])]:text-foreground [&:has([data-state=checked])]:font-medium">Tuyển dụng nhân tài</div>
                                    </div>
                                  </label>
                                </div>
                              </RadioGroup>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={signupForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("auth.name")}</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                  className="pl-9"
                                  placeholder={t("auth.name.placeholder")}
                                  {...field}
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={signupForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("auth.email")}</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                  className="pl-9"
                                  placeholder="you@example.com"
                                  type="email"
                                  {...field}
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={signupForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("auth.password")}</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                  className="pl-9 pr-10"
                                  placeholder="••••••••"
                                  type={showSignUpPassword ? "text" : "password"}
                                  {...field}
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                  aria-label={showSignUpPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                                >
                                  {showSignUpPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                  ) : (
                                    <Eye className="h-4 w-4" />
                                  )}
                                </button>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={signupForm.control}
                        name="agree"
                        render={({ field }) => (
                          <FormItem>
                            <div className="flex items-center gap-2">
                              <Checkbox
                                checked={!!field.value}
                                onCheckedChange={(v) =>
                                  field.onChange(Boolean(v))
                                }
                                id="agree"
                              />
                              <label
                                htmlFor="agree"
                                className="text-sm text-muted-foreground"
                              >
                                {t("auth.agree")}{" "}
                                <Link
                                  to="/terms"
                                  className="underline underline-offset-4"
                                >
                                  {t("auth.terms")}
                                </Link>
                              </label>
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button type="submit" className="w-full">
                        {t("auth.create")}
                      </Button>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <div className="h-px flex-1 bg-border" /> {t("auth.or")}{' '}
                        <div className="h-px flex-1 bg-border" />
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        onClick={() => {
                          // Get selected role and redirect to appropriate Google OAuth endpoint
                          const selectedRole = signupForm.getValues('role');
                          const oauthEndpoint = selectedRole === 'EMPLOYER' 
                            ? '/api/auth/google/employer' 
                            : '/api/auth/google/candidate';
                          window.location.href = oauthEndpoint;
                        }}
                      >
                        <svg
                          aria-hidden
                          viewBox="0 0 24 24"
                          className="mr-2 h-4 w-4"
                        >
                          <path
                            fill="#4285F4"
                            d="M23.49 12.27c0-.82-.07-1.64-.2-2.43H12v4.6h6.46a5.52 5.52 0 01-2.39 3.62v3h3.86c2.26-2.08 3.56-5.14 3.56-8.79z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.86-3c-1.07.72-2.44 1.15-4.09 1.15-3.14 0-5.8-2.12-6.75-4.98H1.26v3.13A12 12 0 0012 24z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.25 14.26A7.21 7.21 0 014.87 12c0-.78.13-1.54.38-2.26V6.61H1.26A12 12 0 000 12c0 1.93.46 3.76 1.26 5.39l4-3.13z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 4.75c1.76 0 3.35.61 4.6 1.8l3.45-3.45A11.94 11.94 0 0012 0 12 12 0 001.26 6.61l3.99 3.13C6.2 6.88 8.86 4.75 12 4.75z"
                          />
                        </svg>
                        {t("auth.google")}
                      </Button>
                      <p className="text-center text-sm text-muted-foreground">
                        {t("auth.haveAccount")}{' '}
                        <Link
                          to="/auth?tab=signin"
                          className="font-medium text-primary"
                        >
                          {t("auth.signin")}
                        </Link>
                      </p>
                    </form>
                  </Form>
                </TabsContent>
              </Tabs>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}