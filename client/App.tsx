import "./global.css";
import "./i18n";
import { z } from "zod";
import { zodI18nMap } from "zod-i18n-map";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// UI Components
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

// Layout & Auth Components
import { ThemeProvider } from "./components/ThemeProvider";
import { Layout } from "./components/Layout";
import { AuthProvider } from "./components/AuthProvider";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleBasedRoute from "./components/RoleBasedRoute";
import AdminRoute from "./components/admin/AdminRoute";

// Pages - Public
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import AuthCallback from "./pages/AuthCallback";
import Terms from "./pages/Terms";
import AccessDenied from "./pages/AccessDenied";
import NotFound from "./pages/NotFound";
import Contact from "./pages/Contact";
import About from "./pages/About";

// Pages - Protected
import Index from "./pages/Home";
import UserDashboard from "./pages/UserDashboard";
import EmployerDashboard from "./pages/EmployerDashboard";
import UserProfile from "./pages/UserProfile";
import CVManagement from "./pages/CVManagement";
import Jobs from "./pages/Jobs";
import JobDetail from "./pages/JobDetail";
import PostJob from "./pages/PostJob";
import ManageJobsComplete from "./pages/ManageJobsComplete";
import Companies from "./pages/Companies";
import CompanyDetail from "./pages/CompanyDetails";
import Candidates from "./pages/Candidates";
import CandidateDetail from "./pages/CandidateDetail";
import Courses from "./pages/Courses";
import CourseDetail from "./pages/CourseDetail";
import CourseRecommendations from "./pages/CourseRecommendations";
import CourseSpecial from "./pages/CourseSpecial";
import Settings from "./pages/Settings";
import GuestDashboard from "./pages/GuestDashboard";

// Admin Components
import AdminPage from "./pages/AdminPage";
import AdminLogin from "./pages/AdminLogin";
import AdminLayout from "./components/admin/AdminLayout";
import EmailVerification from "./pages/EmailVerification";
import AdminDashboard from "./components/admin/AdminDashboard";
import AdminUsers from "./components/admin/AdminUsers";
import AdminJobs from "./components/admin/AdminJobs";
import AdminCompanies from "./components/admin/AdminCompanies";
import AdminCourses from "./components/admin/AdminCourses";
import AdminApplications from "./components/admin/AdminApplications";
import AdminMedia from "./components/admin/AdminMedia";
import AdminContactMessages from "./components/admin/AdminContactMessages";
import AdminSettings from "./components/admin/AdminSettings";
import AdminBlogs from "./components/admin/AdminBlogs";
import AdminBlogEdit from "./components/admin/AdminBlogEdit";
// Import new admin create components
import AdminUserCreate from "./components/admin/AdminUserCreate";
import AdminJobCreate from "./components/admin/AdminJobCreate";
import AdminCompanyCreate from "./components/admin/AdminCompanyCreate";

import Blog from "./pages/Blog";
import BlogDetail from "./pages/BlogDetail";

// Configure Zod to use i18n for error messages
z.setErrorMap(zodI18nMap);

const queryClient = new QueryClient();

/**
 * Main App Component
 * Configures providers and routing
 */

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* ==================== PUBLIC ROUTES ==================== */}
              <Route path="/" element={<Landing />} />
              <Route path="/landing" element={<Landing />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/auth/login" element={<Auth />} />
              <Route path="/auth/register" element={<Auth />} />
              <Route path="/auth/callback" element={<AuthCallback />} />
              <Route path="/signin" element={<Auth />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/access-denied" element={<AccessDenied />} />
              
              {/* Admin Login - Public */}
              <Route path="/admin/login" element={<AdminLogin />} />

              {/* ==================== USER DASHBOARD ==================== */}
              <Route
                path="/home"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Index />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <RoleBasedRoute allowedRoles={["CANDIDATE", "GUEST", "ADMIN"]}>
                    <Layout>
                      <UserDashboard />
                    </Layout>
                  </RoleBasedRoute>
                }
              />
              <Route
                path="/guest/dashboard"
                element={
                  <RoleBasedRoute allowedRoles={["GUEST", "ADMIN"]}>
                    <Layout>
                      <GuestDashboard />
                    </Layout>
                  </RoleBasedRoute>
                }
              />
              <Route
                path="/employer/dashboard"
                element={
                  <RoleBasedRoute allowedRoles={["EMPLOYER", "ADMIN"]}>
                    <Layout>
                      <EmployerDashboard />
                    </Layout>
                  </RoleBasedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <UserProfile />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Settings />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/cv-management"
                element={
                  <RoleBasedRoute allowedRoles={["CANDIDATE", "ADMIN"]}>
                    <Layout>
                      <CVManagement />
                    </Layout>
                  </RoleBasedRoute>
                }
              />

              {/* ==================== JOBS ==================== */}
              <Route
                path="/jobs"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Jobs />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/jobs/:id"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <JobDetail />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/post-job"
               element={
                  <RoleBasedRoute allowedRoles={["EMPLOYER", "ADMIN"]}>
                    <Layout>
                      <PostJob />
                    </Layout>
                  </RoleBasedRoute>
                }
              />
              <Route
                path="/manage-jobs"
            element={
                  <RoleBasedRoute allowedRoles={["EMPLOYER", "ADMIN"]}>
                    <Layout>
                      <ManageJobsComplete />
                    </Layout>
                  </RoleBasedRoute>
                }
              />

              {/* ==================== COMPANIES ==================== */}
              <Route
                path="/companies"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Companies />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/companies/:id"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <CompanyDetail />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              
              {/* Employer Dashboard Tabs */}
              <Route
                path="/applications"
                element={
                  <RoleBasedRoute allowedRoles={["EMPLOYER", "ADMIN"]}>
                    <Layout>
                      <EmployerDashboard initialTab="applications" />
                    </Layout>
                  </RoleBasedRoute>
                }
              />
              
              {/* ==================== OTHER ROUTES ==================== */}
              <Route
                path="/candidates"
                element={
                  <RoleBasedRoute allowedRoles={["EMPLOYER", "ADMIN"]}>
                    <Layout>
                      <Candidates />
                    </Layout>
                  </RoleBasedRoute>
                }
              />
              <Route
                path="/candidates/:id"
                element={
                  <RoleBasedRoute allowedRoles={["EMPLOYER", "ADMIN"]}>
                    <Layout>
                      <CandidateDetail />
                    </Layout>
                  </RoleBasedRoute>
                }
              />
              <Route
                path="/courses"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Courses />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/course-recommendations"
                element={
                  <RoleBasedRoute allowedRoles={["CANDIDATE", "ADMIN"]}>
                    <Layout>
                      <CourseRecommendations />
                    </Layout>
                  </RoleBasedRoute>
                }
              />
              <Route
                path="/course-special"
                element={
                  <RoleBasedRoute allowedRoles={["CANDIDATE", "ADMIN"]}>
                    <Layout>
                      <CourseSpecial />
                    </Layout>
                  </RoleBasedRoute>
                }
              />
              <Route
                path="/courses/:id"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <CourseDetail />
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route path="/contact" element={
                <Layout>
                  <Contact />
                </Layout>
              } />
              <Route path="/about" element={
                <Layout>
                  <About />
                </Layout>
              } />
              <Route path="/verify-email" element={<EmailVerification />} />
              <Route path="/blog" element={
                <Layout>
                  <Blog />
                </Layout>
              } />
              <Route path="/blog/:slug" element={
                <Layout>
                  <BlogDetail />
                </Layout>
              } />

              {/* ==================== ADMIN PANEL ==================== */}
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminLayout />
                  </AdminRoute>
                }
              >
                <Route index element={<AdminDashboard />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="users/new" element={<AdminUserCreate />} />
                <Route path="jobs" element={<AdminJobs />} />
                <Route path="jobs/new" element={<AdminJobCreate />} />
                <Route path="companies" element={<AdminCompanies />} />
                <Route path="companies/new" element={<AdminCompanyCreate />} />
                <Route path="courses" element={<AdminCourses />} />
                <Route path="applications" element={<AdminApplications />} />
                <Route path="media" element={<AdminMedia />} />
                <Route path="contact" element={<AdminContactMessages />} />
                <Route path="blogs" element={<AdminBlogs />} />
                <Route path="blogs/new" element={<AdminBlogEdit />} />
                <Route path="blogs/:id/edit" element={<AdminBlogEdit />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>

              {/* ==================== 404 NOT FOUND ==================== */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

createRoot(document.getElementById("root")!).render(<App />);