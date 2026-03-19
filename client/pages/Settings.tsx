import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useTheme } from "@/components/ThemeProvider";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  User,
  Bell,
  Palette,
  Shield,
  Mail,
  Eye,
  EyeOff,
  Save,
  RefreshCw,
  Check,
  Sun,
  Moon,
  Globe,
  Lock,
  Smartphone,
} from "lucide-react";

export default function Settings() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Website settings
  const [websiteSettings, setWebsiteSettings] = useState({
    language: "vi",
    timezone: "Asia/Ho_Chi_Minh",
    dateFormat: "dd/MM/yyyy",
  });

  // Notification settings
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    jobAlerts: true,
    applicationUpdates: true,
    newsletter: false,
    smsNotifications: false,
  });

  // Privacy settings
  const [privacy, setPrivacy] = useState({
    profileVisibility: "public",
    showEmail: true,
    showPhone: false,
    allowMessaging: true,
  });

  // Security settings
  const [security, setSecurity] = useState({
    twoFactorAuth: false,
    loginAlerts: true,
    passwordChangeRequired: false,
  });

  const handleSaveWebsiteSettings = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success("Website settings saved successfully!");
    } catch (error) {
      toast.error("Failed to save website settings");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNotificationSettings = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));
      toast.success("Notification preferences saved!");
    } catch (error) {
      toast.error("Failed to save preferences");
    } finally {
      setLoading(false);
    }
  };

  const handleSavePrivacySettings = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));
      toast.success("Privacy settings saved!");
    } catch (error) {
      toast.error("Failed to save privacy settings");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSecuritySettings = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));
      toast.success("Security settings saved!");
    } catch (error) {
      toast.error("Failed to save security settings");
    } finally {
      setLoading(false);
    }
  };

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
              <h1 className="text-3xl font-bold">Cài đặt</h1>
              <p className="text-muted-foreground mt-1">
                Quản lý cài đặt và tùy chọn tài khoản của bạn
              </p>
            </div>
            <Button
              onClick={logout}
              variant="outline"
              className="gap-2 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
            >
              <Lock className="h-4 w-4" />
              Đăng xuất
            </Button>
          </div>
        </motion.div>

        <Tabs defaultValue="website" className="space-y-6">
          <TabsList className="flex w-full gap-1 p-1 overflow-x-auto">
            <TabsTrigger value="website" className="whitespace-nowrap py-2 px-2 flex-shrink-0">
              <Globe className="h-4 w-4 mr-1" />
              <span className="text-xs">Web</span>
            </TabsTrigger>
            <TabsTrigger value="notifications" className="whitespace-nowrap py-2 px-2 flex-shrink-0">
              <Bell className="h-4 w-4 mr-1" />
              <span className="text-xs">TB</span>
            </TabsTrigger>
            <TabsTrigger value="privacy" className="whitespace-nowrap py-2 px-2 flex-shrink-0">
              <Shield className="h-4 w-4 mr-1" />
              <span className="text-xs">Riêng tư</span>
            </TabsTrigger>
            <TabsTrigger value="security" className="whitespace-nowrap py-2 px-2 flex-shrink-0">
              <Lock className="h-4 w-4 mr-1" />
              <span className="text-xs">Bảo mật</span>
            </TabsTrigger>
          </TabsList>

          {/* Website Settings Tab */}
          <TabsContent value="website" className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Cài đặt website</CardTitle>
                  <CardDescription>
                    Tùy chỉnh trải nghiệm website theo sở thích của bạn
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Chế độ hiển thị</Label>
                        <p className="text-sm text-muted-foreground">
                          Chọn chế độ sáng hoặc tối cho website
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {theme === "light" ? (
                          <Sun className="h-5 w-5 text-muted-foreground" />
                        ) : (
                          <Moon className="h-5 w-5 text-muted-foreground" />
                        )}
                        <Switch
                          checked={theme === "dark"}
                          onCheckedChange={(checked) =>
                            setTheme(checked ? "dark" : "light")
                          }
                        />
                        {theme === "dark" ? "Tối" : "Sáng"}
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <Label htmlFor="language">Ngôn ngữ</Label>
                      <div className="relative">
                        <Globe className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <select
                          id="language"
                          className="w-full pl-10 pr-4 py-2 border border-input rounded-md bg-background"
                          value={websiteSettings.language}
                          onChange={(e) =>
                            setWebsiteSettings({
                              ...websiteSettings,
                              language: e.target.value,
                            })
                          }
                          aria-label="Chọn ngôn ngữ"
                        >
                          <option value="vi">Tiếng Việt</option>
                          <option value="en">English</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="timezone">Múi giờ</Label>
                      <div className="relative">
                        <Globe className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <select
                          id="timezone"
                          className="w-full pl-10 pr-4 py-2 border border-input rounded-md bg-background"
                          value={websiteSettings.timezone}
                          onChange={(e) =>
                            setWebsiteSettings({
                              ...websiteSettings,
                              timezone: e.target.value,
                            })
                          }
                          aria-label="Chọn múi giờ"
                        >
                          <option value="Asia/Ho_Chi_Minh">
                            (GMT+07:00) Hà Nội, TP.HCM
                          </option>
                          <option value="Asia/Tokyo">(GMT+09:00) Tokyo</option>
                          <option value="America/New_York">
                            (GMT-05:00) New York
                          </option>
                          <option value="Europe/London">
                            (GMT+00:00) London
                          </option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="dateFormat">Định dạng ngày</Label>
                      <div className="relative">
                        <Globe className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <select
                          id="dateFormat"
                          className="w-full pl-10 pr-4 py-2 border border-input rounded-md bg-background"
                          value={websiteSettings.dateFormat}
                          onChange={(e) =>
                            setWebsiteSettings({
                              ...websiteSettings,
                              dateFormat: e.target.value,
                            })
                          }
                          aria-label="Chọn định dạng ngày"
                        >
                          <option value="dd/MM/yyyy">dd/MM/yyyy</option>
                          <option value="MM/dd/yyyy">MM/dd/yyyy</option>
                          <option value="yyyy-MM-dd">yyyy-MM-dd</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex justify-end">
                    <Button onClick={handleSaveWebsiteSettings} disabled={loading}>
                      {loading ? (
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4 mr-2" />
                      )}
                      Lưu thay đổi
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Thông báo</CardTitle>
                  <CardDescription>
                    Chọn loại thông báo bạn muốn nhận
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Thông báo qua email</Label>
                        <p className="text-sm text-muted-foreground">
                          Nhận thông báo quan trọng qua email
                        </p>
                      </div>
                      <Switch
                        checked={notifications.emailNotifications}
                        onCheckedChange={(checked) =>
                          setNotifications({
                            ...notifications,
                            emailNotifications: checked,
                          })
                        }
                      />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Thông báo việc làm mới</Label>
                        <p className="text-sm text-muted-foreground">
                          Nhận thông báo khi có việc làm phù hợp
                        </p>
                      </div>
                      <Switch
                        checked={notifications.jobAlerts}
                        onCheckedChange={(checked) =>
                          setNotifications({
                            ...notifications,
                            jobAlerts: checked,
                          })
                        }
                      />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Cập nhật đơn ứng tuyển</Label>
                        <p className="text-sm text-muted-foreground">
                          Nhận thông báo về trạng thái đơn ứng tuyển
                        </p>
                      </div>
                      <Switch
                        checked={notifications.applicationUpdates}
                        onCheckedChange={(checked) =>
                          setNotifications({
                            ...notifications,
                            applicationUpdates: checked,
                          })
                        }
                      />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Bản tin định kỳ</Label>
                        <p className="text-sm text-muted-foreground">
                          Nhận bản tin hàng tuần với tin tức và việc làm mới
                        </p>
                      </div>
                      <Switch
                        checked={notifications.newsletter}
                        onCheckedChange={(checked) =>
                          setNotifications({
                            ...notifications,
                            newsletter: checked,
                          })
                        }
                      />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Thông báo qua SMS</Label>
                        <p className="text-sm text-muted-foreground">
                          Nhận thông báo quan trọng qua tin nhắn SMS
                        </p>
                      </div>
                      <Switch
                        checked={notifications.smsNotifications}
                        onCheckedChange={(checked) =>
                          setNotifications({
                            ...notifications,
                            smsNotifications: checked,
                          })
                        }
                      />
                    </div>
                  </div>

                  <Separator />

                  <div className="flex justify-end">
                    <Button
                      onClick={handleSaveNotificationSettings}
                      disabled={loading}
                    >
                      {loading ? (
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4 mr-2" />
                      )}
                      Lưu tùy chọn
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          {/* Privacy Tab */}
          <TabsContent value="privacy" className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Quyền riêng tư</CardTitle>
                  <CardDescription>
                    Kiểm soát ai có thể xem thông tin của bạn
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Hiển thị hồ sơ</Label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <Card
                          className={`cursor-pointer ${
                            privacy.profileVisibility === "public"
                              ? "border-primary"
                              : ""
                          }`}
                          onClick={() =>
                            setPrivacy({
                              ...privacy,
                              profileVisibility: "public",
                            })
                          }
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center gap-2">
                              <Globe className="h-4 w-4" />
                              <span className="font-medium">Công khai</span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              Mọi người có thể xem hồ sơ của bạn
                            </p>
                          </CardContent>
                        </Card>

                        <Card
                          className={`cursor-pointer ${
                            privacy.profileVisibility === "connections"
                              ? "border-primary"
                              : ""
                          }`}
                          onClick={() =>
                            setPrivacy({
                              ...privacy,
                              profileVisibility: "connections",
                            })
                          }
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4" />
                              <span className="font-medium">Kết nối</span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              Chỉ người kết nối có thể xem
                            </p>
                          </CardContent>
                        </Card>

                        <Card
                          className={`cursor-pointer ${
                            privacy.profileVisibility === "private"
                              ? "border-primary"
                              : ""
                          }`}
                          onClick={() =>
                            setPrivacy({
                              ...privacy,
                              profileVisibility: "private",
                            })
                          }
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center gap-2">
                              <Lock className="h-4 w-4" />
                              <span className="font-medium">Riêng tư</span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              Chỉ bạn có thể xem hồ sơ
                            </p>
                          </CardContent>
                        </Card>
                      </div>
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Hiển thị email</Label>
                        <p className="text-sm text-muted-foreground">
                          Cho phép người khác thấy địa chỉ email của bạn
                        </p>
                      </div>
                      <Switch
                        checked={privacy.showEmail}
                        onCheckedChange={(checked) =>
                          setPrivacy({
                            ...privacy,
                            showEmail: checked,
                          })
                        }
                      />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Hiển thị số điện thoại</Label>
                        <p className="text-sm text-muted-foreground">
                          Cho phép người khác thấy số điện thoại của bạn
                        </p>
                      </div>
                      <Switch
                        checked={privacy.showPhone}
                        onCheckedChange={(checked) =>
                          setPrivacy({
                            ...privacy,
                            showPhone: checked,
                          })
                        }
                      />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Cho phép nhắn tin</Label>
                        <p className="text-sm text-muted-foreground">
                          Cho phép người dùng khác nhắn tin cho bạn
                        </p>
                      </div>
                      <Switch
                        checked={privacy.allowMessaging}
                        onCheckedChange={(checked) =>
                          setPrivacy({
                            ...privacy,
                            allowMessaging: checked,
                          })
                        }
                      />
                    </div>
                  </div>

                  <Separator />

                  <div className="flex justify-end">
                    <Button onClick={handleSavePrivacySettings} disabled={loading}>
                      {loading ? (
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4 mr-2" />
                      )}
                      Lưu cài đặt
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Bảo mật</CardTitle>
                  <CardDescription>
                    Bảo vệ tài khoản của bạn bằng các cài đặt bảo mật
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Xác thực hai yếu tố</Label>
                        <p className="text-sm text-muted-foreground">
                          Thêm lớp bảo mật bổ sung cho tài khoản của bạn
                        </p>
                      </div>
                      <Switch
                        checked={security.twoFactorAuth}
                        onCheckedChange={(checked) =>
                          setSecurity({
                            ...security,
                            twoFactorAuth: checked,
                          })
                        }
                      />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Thông báo đăng nhập</Label>
                        <p className="text-sm text-muted-foreground">
                          Nhận email khi có đăng nhập từ thiết bị mới
                        </p>
                      </div>
                      <Switch
                        checked={security.loginAlerts}
                        onCheckedChange={(checked) =>
                          setSecurity({
                            ...security,
                            loginAlerts: checked,
                          })
                        }
                      />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Đổi mật khẩu định kỳ</Label>
                        <p className="text-sm text-muted-foreground">
                          Yêu cầu đổi mật khẩu mỗi 90 ngày
                        </p>
                      </div>
                      <Switch
                        checked={security.passwordChangeRequired}
                        onCheckedChange={(checked) =>
                          setSecurity({
                            ...security,
                            passwordChangeRequired: checked,
                          })
                        }
                      />
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <Label htmlFor="current-password">Mật khẩu hiện tại</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="current-password"
                          type={showPassword ? "text" : "password"}
                          className="pl-10 pr-10"
                          placeholder="Nhập mật khẩu hiện tại"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="new-password">Mật khẩu mới</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="new-password"
                          type={showPassword ? "text" : "password"}
                          className="pl-10"
                          placeholder="Nhập mật khẩu mới"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirm-password">
                        Xác nhận mật khẩu mới
                      </Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="confirm-password"
                          type={showPassword ? "text" : "password"}
                          className="pl-10"
                          placeholder="Nhập lại mật khẩu mới"
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex justify-end gap-3">
                    <Button variant="outline">Vô hiệu hóa tài khoản</Button>
                    <Button onClick={handleSaveSecuritySettings} disabled={loading}>
                      {loading ? (
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4 mr-2" />
                      )}
                      Lưu thay đổi
                    </Button>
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