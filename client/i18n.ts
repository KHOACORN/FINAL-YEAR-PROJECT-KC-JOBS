import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { zodI18nMap } from "zod-i18n-map";

i18n.services.formatter?.add("DD/MM/YYYY", (value, lng, options) => {
  return new Intl.DateTimeFormat(lng, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(value);
});

i18n.services.formatter?.add("price", (value, lng, options) => {
  return new Intl.NumberFormat(lng, {
    style: "currency",
    currency: lng === "vi" ? "VND" : "USD",
  }).format(value);
});

const resources = {
  en: {
    translation: {
      "brand.name": "KC JOBS",
      "admin": {
        "sidebar": {
          "dashboard": "Dashboard",
          "users": "Users",
          "jobs": "Jobs",
          "companies": "Companies",
          "applications": "Applications",
          "courses": "Courses",
          "contact": "Contact Messages",
          "media": "Media Library",
          "settings": "Settings"
        },
        "dashboard": {
          "title": "Admin Dashboard",
          "subtitle": "System overview and content management",
          "refresh": "Refresh Data",
          "stats": {
            "total_users": "Total Users",
            "active_jobs": "Active Jobs",
            "companies": "Companies",
            "applications": "Applications",
            "pending_reviews": "Pending Reviews"
          },
          "error": {
            "title": "Error Loading Dashboard",
            "retry": "Try Again"
          },
          "recent_users": "Recent Users",
          "recent_jobs": "Recent Jobs",
          "quick_actions": "Quick Actions",
          "actions": {
            "manage_users": "Manage Users",
            "manage_jobs": "Manage Jobs",
            "manage_companies": "Manage Companies",
            "review_applications": "Review Applications"
          }
        },
        "contact": {
          "title": "Contact Messages",
          "subtitle": "Manage and respond to user messages",
          "refresh": "Refresh",
          "search_placeholder": "Search messages...",
          "no_messages": "No messages found",
          "view": "View",
          "reply": "Reply",
          "delete": "Delete",
          "close": "Close",
          "cancel": "Cancel",
          "send_reply": "Send Reply",
          "view_message": "View Message",
          "reply_message": "Reply to Message",
          "reply_content": "Reply Content",
          "reply_placeholder": "Enter your reply...",
          "reply_required": "Please enter reply content",
          "reply_sent": "Reply sent successfully",
          "reply_error": "Failed to send reply. Please try again.",
          "delete_success": "Message deleted successfully",
          "delete_error": "Failed to delete message. Please try again.",
          "load_error": "Failed to load messages",
          "status_error": "Failed to update message status",
          "filter": {
            "all": "All"
          },
          "status": {
            "unread": "Unread",
            "read": "Read",
            "replied": "Replied"
          },
          "table": {
            "name": "Name",
            "email": "Email",
            "subject": "Subject",
            "date": "Date",
            "status": "Status",
            "actions": "Actions"
          },
          "form": {
            "name": "Name",
            "email": "Email",
            "subject": "Subject",
            "message": "Message"
          }
        },
        "users": {
          "title": "User Management",
          "subtitle": "Manage users, roles and permissions",
          "add_new": "Add New User",
          "loading": "Loading users...",
          "no_users": "No users found",
          "change_role": "Change Role",
          "search": {
            "placeholder": "Search users by name or email...",
            "button": "Search"
          },
          "stats": {
            "total": "Total Users",
            "admins": "Admins",
            "employers": "Employers",
            "candidates": "Candidates"
          },
          "roles": {
            "admin": "Admin",
            "employer": "Employer",
            "candidate": "Candidate"
          },
          "actions": {
            "edit": "Edit User",
            "delete": "Delete"
          },
          "pagination": {
            "previous": "Previous",
            "next": "Next",
            "page_info": "Page {{current}} of {{total}}"
          },
          "list_title": "Users ({{count}})",
          "error": {
            "title": "Error Loading Users",
            "retry": "Try Again"
          }
        },
        "jobs": {
          "title": "Job Management",
          "subtitle": "Manage and monitor all job postings",
          "add_new": "Add New Job",
          "loading": "Loading jobs...",
          "no_jobs": "No jobs found",
          "search": {
            "placeholder": "Search jobs by title or company...",
            "button": "Search"
          },
          "stats": {
            "total": "Total Jobs",
            "active": "Active",
            "inactive": "Inactive",
            "applications": "Applications"
          },
          "filters": {
            "type_placeholder": "All Types",
            "status_placeholder": "All Status",
            "all_types": "All Types",
            "all_status": "All Status",
            "active": "Active Only",
            "inactive": "Inactive Only"
          },
          "types": {
            "full_time": "Full Time",
            "part_time": "Part Time",
            "contract": "Contract",
            "intern": "Internship",
            "remote": "Remote"
          },
          "actions": {
            "activate": "Activate",
            "deactivate": "Deactivate",
            "edit": "Edit",
            "delete": "Delete"
          },
          "pagination": {
            "previous": "Previous",
            "next": "Next",
            "page_info": "Page {{current}} of {{total}}"
          },
          "list_title": "Jobs ({{count}})",
          "error": {
            "title": "Error Loading Jobs",
            "retry": "Try Again"
          }
        },
        "companies": {
          "title": "Company Management",
          "subtitle": "Manage company profiles and information",
          "add_new": "Add Company",
          "loading": "Loading companies...",
          "no_companies": "No companies found",
          "search": {
            "placeholder": "Search companies by name...",
            "button": "Search"
          },
          "stats": {
            "total": "Total Companies",
            "jobs": "Total Jobs",
            "avg_jobs": "Avg Jobs/Company"
          },
          "actions": {
            "edit": "Edit",
            "delete": "Delete"
          },
          "pagination": {
            "previous": "Previous",
            "next": "Next",
            "page_info": "Page {{current}} of {{total}}"
          },
          "list_title": "Companies ({{count}})",
          "error": {
            "title": "Error Loading Companies",
            "retry": "Try Again"
          }
        },
        "applications": {
          "title": "Application Management",
          "subtitle": "Review and manage job applications",
          "loading": "Loading applications...",
          "no_applications": "No applications found",
          "no_applications_yet": "Applications will appear here when users apply for jobs",
          "try_different_filter": "Try changing the status filter",
          "search": {
            "placeholder": "Search applications...",
            "button": "Search"
          },
          "filters": {
            "status_placeholder": "Filter by status",
            "all_status": "All Status"
          },
          "stats": {
            "total": "Total",
            "pending": "Pending",
            "interview": "Interview",
            "offer": "Offer",
            "rejected": "Rejected"
          },
          "status": {
            "pending": "Pending",
            "reviewing": "Reviewing",
            "interview": "Interview",
            "offer": "Offer",
            "rejected": "Rejected"
          },
          "actions": {
            "view_details": "View Details",
            "view_resume": "View Resume"
          },
          "pagination": {
            "previous": "Previous",
            "next": "Next",
            "page_info": "Page {{current}} of {{total}}"
          },
          "list_title": "Applications ({{count}})",
          "error": {
            "title": "Error Loading Applications",
            "retry": "Try Again"
          }
        },
        "courses": {
          "title": "Course Management",
          "subtitle": "Manage courses and curriculum",
          "add_new": "Add New Course",
          "refresh": "Refresh",
          "no_courses": "No courses found",
          "search": {
            "placeholder": "Search courses by title or instructor..."
          },
          "filters": {
            "all_status": "All Status",
            "active": "Active",
            "draft": "Draft",
            "archived": "Archived"
          },
          "table": {
            "title": "Title",
            "instructor": "Instructor",
            "level": "Level",
            "price": "Price",
            "students": "Students",
            "status": "Status",
            "actions": "Actions"
          },
          "form": {
            "title": "Course Title",
            "slug": "URL Slug",
            "description": "Description",
            "level": "Level",
            "level_placeholder": "Select level",
            "price": "Price (VND)",
            "duration": "Duration",
            "instructor": "Instructor",
            "students": "Students",
            "rating": "Rating",
            "image": "Image URL",
            "featured": "Featured Course",
            "status": "Status"
          },
          "levels": {
            "beginner": "Beginner",
            "intermediate": "Intermediate",
            "advanced": "Advanced"
          },
          "status": {
            "active": "Active",
            "draft": "Draft",
            "archived": "Archived"
          },
          "edit": {
            "title": "Edit Course",
            "description": "Update course information"
          },
          "create": {
            "title": "Create New Course",
            "description": "Add a new course to the platform"
          },
          "update_button": "Update Course",
          "create_button": "Create Course",
          "cancel": "Cancel",
          "delete_confirm": "Are you sure you want to delete this course?",
          "delete_success": "Course deleted successfully",
          "delete_error": "Failed to delete course",
          "update_success": "Course updated successfully",
          "update_error": "Failed to update course",
          "create_success": "Course created successfully",
          "create_error": "Failed to create course"
        }
      },
      "nav.home": "Home",
      "nav.jobs": "Find Jobs",
      "nav.employers": "For Employers",
      "nav.courses": "Courses",
      "nav.companies": "Companies",
      "nav.candidates": "Candidates",
      "nav.about": "About",
      "nav.careers": "Careers",
      "nav.contact": "Contact",
      "action.signIn": "Sign in",
      "action.uploadCV": "Upload CV",
      "hero.tagline": "Premium Recruiting",
      "hero.title": "A next‑level, luxury recruiting platform",
      "hero.subtitle": "Crisp visuals, fluid animations, bilingual and dark/light ready.",
      "hero.search.placeholder": "Title, skills, company...",
      "hero.location.placeholder": "Location",
      "hero.search": "Search",
      "hero.benefit1": "Verified employers",
      "hero.benefit2": "Secure application",
      "hero.benefit3": "Fast matching",
      "hero.or": "or",
      "hero.browse_jobs": "Browse jobs",
      "file.upload_success": "Uploaded CV: {{fileName}}",
      "section.why.title": "Next‑level upgrades",
      "section.why.subtitle": "Three upgrades that accelerate precise, meaningful matches for both sides.",
      "section.process.title": "Get Started in 4 Simple Steps",
      "section.process.subtitle": "A quick and easy process to find your dream job",
      "section.stats.active_jobs": "Active Jobs",
      "section.stats.job_seekers": "Job Seekers",
      "section.stats.success_rate": "Success Rate",
      "section.stats.companies": "Companies",
      "process.step1.title": "Upload CV",
      "process.step1.desc": "Upload your CV",
      "process.step2.title": "Browse Jobs",
      "process.step2.desc": "Explore suitable jobs",
      "process.step3.title": "Apply",
      "process.step3.desc": "Apply with just 1 click",
      "process.step4.title": "Get Hired",
      "process.step4.desc": "Get your dream job",
      "cta.start_now": "Get Started Now",
      "cta.explore_jobs": "Explore Jobs",
      "cta.explore": "Explore jobs",
      "testimonials.title": "Trusted by thousands",
      "testimonial1.text": "Found my dream job in just 2 weeks!",
      "testimonial1.name": "Nguyen Minh",
      "testimonial1.role": "Product Designer",
      "testimonial2.text": "Very easy to use platform, excellent matching!",
      "testimonial2.name": "Tran Ha",
      "testimonial2.role": "Backend Engineer",
      "testimonial3.text": "Best recruitment platform I've ever used!",
      "testimonial3.name": "Le Anh",
      "testimonial3.role": "Marketing Manager",
      "hero.banner.text": "Find your job today",
      "job.apply": "Apply",
      "post_job.title": "Post a Job",
      "post_job.form_title": "Recruitment Information",
      "post_job.form_desc": "Fill in the information to post your job",
      "post_job.job_title": "Job Title",
      "post_job.company": "Company Name",
      "post_job.location": "Location",
      "post_job.job_type": "Job Type",
      "post_job.salary_min": "Minimum Salary",
      "post_job.salary_max": "Maximum Salary",
      "post_job.description": "Job Description",
      "post_job.requirements": "Job Requirements",
      "post_job.benefits": "Benefits",
      "post_job.skills": "Required Skills",
      "post_job.contact_email": "Contact Email",
      "post_job.cancel": "Cancel",
      "post_job.submit": "Post Job",
      "post_job.success": "Job posted successfully!",
      "post_job.error.salary_comparison": "Maximum salary must be greater than or equal to minimum salary",
      "auth.signin_success": "Signed in successfully!",
      "auth.signup_success": "Account created successfully!",
      "auth.secure": "Secure & trusted",
      "auth.subtitle": "Access personalized experience and apply faster.",
      "auth.benefit1": "Save CV and track applications",
      "auth.benefit2": "Tailored job and course suggestions",
      "auth.benefit3": "Cross-device sync – Dark/Light mode",
      "auth.signin": "Sign in",
      "auth.signup": "Sign up",
      "auth.email": "Email",
      "auth.password": "Password",
      "auth.name": "Full name",
      "auth.name.placeholder": "John Doe",
      "auth.remember": "Remember me",
      "auth.forgot": "Forgot password?",
      "auth.or": "or",
      "auth.google": "Continue with Google",
      "auth.noAccount": "Don't have an account?",
      "auth.haveAccount": "Already have an account?",
      "auth.create": "Create account",
      "jobs.title": "Find Jobs",
      "jobs.search_placeholder": "Search by title, skills...",
      "companies.title": "Top Companies",
      "companies.search_placeholder": "Search companies by name, industry...",
      "companies.search": "Search",
      "companies.no_results": "No matching companies found",
      "courses.title": "Skill Enhancement Courses",
      "courses.search_placeholder": "Search courses by name, instructor, topic...",
      "courses.search": "Search",
      "courses.no_results": "No matching courses found",
      "auth.title": "Sign in / Create account",
      "auth.agree": "I agree to the",
      "auth.terms": "Terms of Service",
      "auth.forgot_password_toast": "Forgot password?",
      "back_to_home": "Back to Home",
      "terms_and_conditions": "Terms and Conditions",
      "terms.introduction": "1. Introduction",
      "terms.introduction_text": "Welcome to KC Jobs. These terms and conditions outline the rules and regulations for the use of our website.",
      "terms.user_accounts": "2. User Accounts",
      "terms.account_responsibility": "You are responsible for maintaining the confidentiality of your account and password.",
      "terms.account_accuracy": "You must provide us with information that is accurate, complete, and current at all times.",
      "terms.account_security": "You are responsible for safeguarding the password that you use to access the service.",
      "terms.content": "3. Content",
      "terms.content_responsibility": "Our Service allows you to post, link, store, share and otherwise make available certain information, text, graphics, videos, or other material.",
      "terms.content_rights": "You retain any and all of your rights to any Content you submit, post or display on or through the Service.",
      "terms.content_removal": "We reserve the right to remove any content that we determine to be unlawful, offensive, or otherwise in violation of any party's intellectual property or these Terms.",
      "terms.privacy": "4. Privacy",
      "terms.privacy_text": "Your privacy is important to us. Our Privacy Policy explains how we collect, use, and share your personal information.",
      "terms.termination": "5. Termination",
      "terms.termination_text": "We may terminate or suspend your account immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.",
      "terms.changes": "6. Changes to Terms",
      "terms.changes_text": "We reserve the right, at our sole discretion, to modify or replace these Terms at any time.",
      "terms.contact": "7. Contact Us",
      "terms.contact_text": "If you have any questions about these Terms, please contact us.",
      "terms.last_updated": "Last updated: {{date, DD/MM/YYYY}}",      
      "feat.courses.title": "Course recommendations",
      "feat.courses.desc": "Automatically curates learning paths from skill gaps in the CV.",
      "feat.match.title": "Personalized job matches",
      "feat.match.desc": "AI surfaces roles aligned with your experience and goals.",
      "feat.talent.title": "Candidate recommendations",
      "feat.talent.desc": "Analyzes submitted CVs to recommend ideal candidates to employers.",
      "cta.post": "Post a job now",
      "cta.title": "Ready to elevate your hiring or career?",
      "cta.subtitle": "Create a profile, upload your CV and get tailored suggestions today.",
      "candidates.title": "Talented Candidates",
      "candidates.search_placeholder": "Search candidates by name, position, skills...",
      "candidates.search": "Search",
      "candidates.no_results": "No matching candidates found",
      "candidates.advanced_filter": "Advanced Filters",
      "candidates.try_different": "Try searching with different keywords or adjusting filters",
      "candidates.clear_filters": "Clear filters",
      "footer.rights": "© 2024 KC JOBS. All rights reserved.",
      "footer.product": "Product",
      "footer.company": "Company",
      "footer.search_jobs": "Search jobs",
      "footer.for_employers": "For employers",
      "footer.courses": "Courses",
      "footer.about": "About",
      "footer.careers": "Careers",
      "footer.contact": "Contact",
      "header": {
        "language": "Language"
      },
      "placeholder.title": "Page Under Development",
      "placeholder.desc": "This feature is being built",
      "search": {
        "placeholder": "Search jobs, companies, skills...",
        "loading": "Searching...",
        "view_all_results": "View all results for \"{{query}}\"",
        "no_results": "No results found for \"{{query}}\"",
        "search_all_jobs": "Search in all jobs",
        "type": {
          "job": "Job",
          "company": "Company",
          "skill": "Skill"
        }
      },
      "location": {
        "placeholder": "Province/City",
        "no_results": "Location not found"
      },
      "candidate": {
        "suggestions": {
          "title": "Jobs matching your profile",
          "jobs_count": "{{count}} jobs"
        }
      },
      "employer": {
        "suggestions": {
          "title": "Candidate suggestions",
          "candidates_count": "{{count}} candidates"
        }
      },
      "job": {
        "type": {
          "full_time": "Full time"
        }
      },
      "course": {
        "popup": {
          "expand": "Expand",
          "close": "Close"
        },
        "react": {
          "title": "React Programming Course for Beginners",
          "description": "Comprehensive React course, from basics to advanced, helping you build modern web applications."
        },
        "level": {
          "beginner": "Beginner"
        },
        "duration": {
          "weeks": "8 weeks"
        },
        "instructor": {
          "default": "Nguyễn Văn A"
        }
      },
      "contact": {
        "title": "Contact Us",
        "subtitle": "Have questions or need support? Send us a message!",
        "info": {
          "title": "Contact Information",
          "description": "Other ways to reach us"
        },
        "email": "Email",
        "phone": "Phone",
        "address": "Address",
        "address.value": "123 ABC Street, XYZ District, HCMC",
        "hours": "Working Hours",
        "hours.weekdays": "Monday - Friday",
        "hours.saturday": "Saturday",
        "hours.sunday": "Sunday",
        "hours.closed": "Closed",
        "map": {
          "title": "Our Location",
          "description": "Find us at our office address. We're here to help you!"
        },
        "form": {
          "title": "Send a Message",
          "description": "Fill in your information and message content",
          "name": "Full Name",
          "name.placeholder": "Enter your full name",
          "email": "Email",
          "email.placeholder": "Enter your email address",
          "subject": "Subject",
          "subject.placeholder": "Enter message subject",
          "message": "Message",
          "message.placeholder": "Enter your message content",
          "send": "Send Message",
          "sending": "Sending...",
        },
        "success": {
          "title": "Sent Successfully!",
          "description": "We will respond to you as soon as possible."
        },
        "error": {
          "title": "An error occurred!",
          "description": "Unable to send message. Please try again later."
        }
      },

    },
  },
  vi: {
    translation: {
      "brand.name": "KC JOBS",
      "admin": {
        "sidebar": {
          "dashboard": "Bảng điều khiển",
          "users": "Người dùng",
          "jobs": "Việc làm",
          "companies": "Công ty",
          "applications": "Đơn ứng tuyển",
          "courses": "Khóa học",
          "contact": "Tin nhắn liên hệ",
          "media": "Thư viện media",
          "settings": "Cài đặt"
        },
        "dashboard": {
          "title": "Bảng điều khiển quản trị",
          "subtitle": "Tổng quan hệ thống và quản lý nội dung",
          "refresh": "Làm mới dữ liệu",
          "stats": {
            "total_users": "Tổng số người dùng",
            "active_jobs": "Việc làm đang tuyển",
            "companies": "Công ty",
            "applications": "Đơn ứng tuyển",
            "pending_reviews": "Chờ xét duyệt"
          },
          "error": {
            "title": "Lỗi tải bảng điều khiển",
            "retry": "Thử lại"
          },
          "recent_users": "Người dùng gần đây",
          "recent_jobs": "Việc làm gần đây",
          "quick_actions": "Hành động nhanh",
          "actions": {
            "manage_users": "Quản lý người dùng",
            "manage_jobs": "Quản lý việc làm",
            "manage_companies": "Quản lý công ty",
            "review_applications": "Xét duyệt đơn ứng tuyển"
          }
        },
        "contact": {
          "title": "Quản lý tin nhắn liên hệ",
          "subtitle": "Quản lý và phản hồi các tin nhắn từ người dùng",
          "refresh": "Làm mới",
          "search_placeholder": "Tìm kiếm tin nhắn...",
          "no_messages": "Không có tin nhắn nào",
          "view": "Xem",
          "reply": "Phản hồi",
          "delete": "Xóa",
          "close": "Đóng",
          "cancel": "Hủy",
          "send_reply": "Gửi phản hồi",
          "view_message": "Xem tin nhắn",
          "reply_message": "Phản hồi tin nhắn",
          "reply_content": "Nội dung phản hồi",
          "reply_placeholder": "Nhập nội dung phản hồi của bạn...",
          "reply_required": "Vui lòng nhập nội dung phản hồi",
          "reply_sent": "Phản hồi đã được gửi thành công",
          "reply_error": "Không thể gửi phản hồi. Vui lòng thử lại.",
          "delete_success": "Tin nhắn đã được xóa thành công",
          "delete_error": "Không thể xóa tin nhắn. Vui lòng thử lại.",
          "load_error": "Không thể tải danh sách tin nhắn",
          "status_error": "Không thể cập nhật trạng thái tin nhắn",
          "filter": {
            "all": "Tất cả"
          },
          "status": {
            "unread": "Chưa đọc",
            "read": "Đã đọc",
            "replied": "Đã phản hồi"
          },
          "table": {
            "name": "Tên",
            "email": "Email",
            "subject": "Tiêu đề",
            "date": "Ngày",
            "status": "Trạng thái",
            "actions": "Hành động"
          },
          "form": {
            "name": "Tên",
            "email": "Email",
            "subject": "Tiêu đề",
            "message": "Nội dung"
          }
        },
        "users": {
          "title": "Quản lý người dùng",
          "subtitle": "Quản lý người dùng, vai trò và quyền hạn",
          "add_new": "Thêm người dùng mới",
          "loading": "Đang tải danh sách người dùng...",
          "no_users": "Không tìm thấy người dùng",
          "change_role": "Thay đổi vai trò",
          "search": {
            "placeholder": "Tìm kiếm theo tên hoặc email...",
            "button": "Tìm kiếm"
          },
          "stats": {
            "total": "Tổng số người dùng",
            "admins": "Quản trị viên",
            "employers": "Nhà tuyển dụng",
            "candidates": "Ứng viên"
          },
          "roles": {
            "admin": "Quản trị viên",
            "employer": "Nhà tuyển dụng",
            "candidate": "Ứng viên"
          },
          "actions": {
            "edit": "Chỉnh sửa",
            "delete": "Xóa"
          },
          "pagination": {
            "previous": "Trước",
            "next": "Sau",
            "page_info": "Trang {{current}}/{{total}}"
          },
          "list_title": "Người dùng ({{count}})",
          "error": {
            "title": "Lỗi tải danh sách người dùng",
            "retry": "Thử lại"
          }
        },
        "jobs": {
          "title": "Quản lý công việc",
          "subtitle": "Quản lý và theo dõi tất cả các công việc đăng tuyển",
          "add_new": "Thêm công việc mới",
          "loading": "Đang tải danh sách công việc...",
          "no_jobs": "Không tìm thấy công việc",
          "search": {
            "placeholder": "Tìm kiếm theo tiêu đề hoặc công ty...",
            "button": "Tìm kiếm"
          },
          "stats": {
            "total": "Tổng số công việc",
            "active": "Đang tuyển",
            "inactive": "Ngừng tuyển",
            "applications": "Đơn ứng tuyển"
          },
          "filters": {
            "type_placeholder": "Tất cả loại",
            "status_placeholder": "Tất cả trạng thái",
            "all_types": "Tất cả loại",
            "all_status": "Tất cả trạng thái",
            "active": "Chỉ đang tuyển",
            "inactive": "Chỉ ngừng tuyển"
          },
          "types": {
            "full_time": "Toàn thời gian",
            "part_time": "Bán thời gian",
            "contract": "Hợp đồng",
            "intern": "Thực tập",
            "remote": "Từ xa"
          },
          "actions": {
            "activate": "Kích hoạt",
            "deactivate": "Vô hiệu hóa",
            "edit": "Chỉnh sửa",
            "delete": "Xóa"
          },
          "pagination": {
            "previous": "Trước",
            "next": "Sau",
            "page_info": "Trang {{current}}/{{total}}"
          },
          "list_title": "Công việc ({{count}})",
          "error": {
            "title": "Lỗi tải danh sách công việc",
            "retry": "Thử lại"
          }
        },
        "companies": {
          "title": "Quản lý công ty",
          "subtitle": "Quản lý hồ sơ và thông tin công ty",
          "add_new": "Thêm công ty",
          "loading": "Đang tải danh sách công ty...",
          "no_companies": "Không tìm thấy công ty",
          "search": {
            "placeholder": "Tìm kiếm theo tên công ty...",
            "button": "Tìm kiếm"
          },
          "stats": {
            "total": "Tổng số công ty",
            "jobs": "Tổng số công việc",
            "avg_jobs": "TB công việc/công ty"
          },
          "actions": {
            "edit": "Chỉnh sửa",
            "delete": "Xóa"
          },
          "pagination": {
            "previous": "Trước",
            "next": "Sau",
            "page_info": "Trang {{current}}/{{total}}"
          },
          "list_title": "Công ty ({{count}})",
          "error": {
            "title": "Lỗi tải danh sách công ty",
            "retry": "Thử lại"
          }
        },
        "applications": {
          "title": "Quản lý đơn ứng tuyển",
          "subtitle": "Xem xét và quản lý các đơn ứng tuyển công việc",
          "loading": "Đang tải danh sách đơn ứng tuyển...",
          "no_applications": "Không tìm thấy đơn ứng tuyển",
          "no_applications_yet": "Các đơn ứng tuyển sẽ xuất hiện ở đây khi người dùng nộp đơn",
          "try_different_filter": "Thử thay đổi bộ lọc trạng thái",
          "search": {
            "placeholder": "Tìm kiếm đơn ứng tuyển...",
            "button": "Tìm kiếm"
          },
          "filters": {
            "status_placeholder": "Lọc theo trạng thái",
            "all_status": "Tất cả trạng thái"
          },
          "stats": {
            "total": "Tổng số",
            "pending": "Chờ xử lý",
            "interview": "Phỏng vấn",
            "offer": "Đề nghị",
            "rejected": "Từ chối"
          },
          "status": {
            "pending": "Chờ xử lý",
            "reviewing": "Đang xem xét",
            "interview": "Phỏng vấn",
            "offer": "Đề nghị",
            "rejected": "Từ chối"
          },
          "actions": {
            "view_details": "Xem chi tiết",
            "view_resume": "Xem CV"
          },
          "pagination": {
            "previous": "Trước",
            "next": "Sau",
            "page_info": "Trang {{current}}/{{total}}"
          },
          "list_title": "Đơn ứng tuyển ({{count}})",
          "error": {
            "title": "Lỗi tải danh sách đơn ứng tuyển",
            "retry": "Thử lại"
          }
        },
        "courses": {
          "title": "Quản lý khóa học",
          "subtitle": "Quản lý khóa học và chương trình học",
          "add_new": "Thêm khóa học mới",
          "refresh": "Làm mới",
          "no_courses": "Không tìm thấy khóa học",
          "search": {
            "placeholder": "Tìm kiếm khóa học theo tiêu đề hoặc giảng viên..."
          },
          "filters": {
            "all_status": "Tất cả trạng thái",
            "active": "Đang hoạt động",
            "draft": "Bản nháp",
            "archived": "Đã lưu trữ"
          },
          "table": {
            "title": "Tiêu đề",
            "instructor": "Giảng viên",
            "level": "Cấp độ",
            "price": "Giá",
            "students": "Học viên",
            "status": "Trạng thái",
            "actions": "Hành động"
          },
          "form": {
            "title": "Tiêu đề khóa học",
            "slug": "URL Slug",
            "description": "Mô tả",
            "level": "Cấp độ",
            "level_placeholder": "Chọn cấp độ",
            "price": "Giá (VNĐ)",
            "duration": "Thời lượng",
            "instructor": "Giảng viên",
            "students": "Học viên",
            "rating": "Đánh giá",
            "image": "URL hình ảnh",
            "featured": "Khóa học nổi bật",
            "status": "Trạng thái"
          },
          "levels": {
            "beginner": "Cơ bản",
            "intermediate": "Trung cấp",
            "advanced": "Nâng cao"
          },
          "status": {
            "active": "Đang hoạt động",
            "draft": "Bản nháp",
            "archived": "Đã lưu trữ"
          },
          "edit": {
            "title": "Chỉnh sửa khóa học",
            "description": "Cập nhật thông tin khóa học"
          },
          "create": {
            "title": "Tạo khóa học mới",
            "description": "Thêm khóa học mới vào nền tảng"
          },
          "update_button": "Cập nhật khóa học",
          "create_button": "Tạo khóa học",
          "cancel": "Hủy",
          "delete_confirm": "Bạn có chắc chắn muốn xóa khóa học này không?",
          "delete_success": "Xóa khóa học thành công",
          "delete_error": "Không thể xóa khóa học",
          "update_success": "Cập nhật khóa học thành công",
          "update_error": "Không thể cập nhật khóa học",
          "create_success": "Tạo khóa học thành công",
          "create_error": "Không thể tạo khóa học"
        }
      },
      "nav.home": "Trang chủ",
      "nav.jobs": "Tìm việc làm",
      "nav.employers": "Dành cho nhà tuyển dụng",
      "nav.courses": "Khóa học",
      "nav.companies": "Công ty",
      "nav.candidates": "Ứng Viên",
      "nav.about": "Giới thiệu",
      "nav.careers": "Tuyển dụng",
      "nav.contact": "Liên hệ",
      "action.signIn": "Đăng nhập",
      "action.uploadCV": "Tải CV",
      "hero.tagline": "Tuyển dụng cao cấp",
      "hero.title": "Tuyển dụng chuyên nghiệp – đẳng cấp vượt trội",
      "hero.subtitle": "Chúng tôi mang đên tương lai dành cho các bạn, tìm việc làm mơ ước của bạn. Hãy để KC JOBS giúp bạn thực hiện điều đó.",
      "hero.search.placeholder": "Chức danh, kỹ năng, công ty...",
      "hero.location.placeholder": "Địa điểm",
      "hero.search": "Tìm kiếm",
      "hero.benefit1": "Nhà tuyển dụng đã xác minh",
      "hero.benefit2": "Ứng tuyển an toàn",
      "hero.benefit3": "Kết nối nhanh chóng",
      "hero.or": "hoặc",
      "hero.browse_jobs": "Xem việc làm",
      "file.upload_success": "Đã tải CV: {{fileName}}",
      "section.why.title": "Nâng cấp vượt trội",
      "section.why.subtitle": "Ba tính năng nâng cấp giúp ứng viên và nhà tuyển dụng kết nối nhanh chóng và chính xác.",
      "section.process.title": "Bắt đầu trong 4 bước đơn giản",
      "section.process.subtitle": "Quy trình nhanh chóng và dễ dàng để tìm công việc mơ ước của bạn",
      "section.stats.active_jobs": "Việc làm đang tuyển",
      "section.stats.job_seekers": "Người tìm việc",
      "section.stats.success_rate": "Tỷ lệ thành công",
      "section.stats.companies": "Công ty",
      "process.step1.title": "Upload CV",
      "process.step1.desc": "Tải lên CV của bạn",
      "process.step2.title": "Browse Jobs",
      "process.step2.desc": "Khám phá công việc phù hợp",
      "process.step3.title": "Apply",
      "process.step3.desc": "Ứng tuyển chỉ với 1 click",
      "process.step4.title": "Get Hired",
      "process.step4.desc": "Nhận được công việc mơ ước",
      "cta.start_now": "Bắt đầu ngay",
      "cta.explore_jobs": "Khám phá công việc",
      "cta.explore": "Khám phá việc làm",
      "testimonials.title": "Được hàng nghìn người tin tưởng",
      "testimonial1.text": "Tìm được việc làm dream job chỉ trong 2 tuần!",
      "testimonial1.name": "Nguyễn Minh",
      "testimonial1.role": "Product Designer",
      "testimonial2.text": "Platform rất dễ sử dụng, matching tuyệt vời!",
      "testimonial2.name": "Trần Hà",
      "testimonial2.role": "Backend Engineer",
      "testimonial3.text": "Best recruitment platform I've ever used!",
      "testimonial3.name": "Lê Anh",
      "testimonial3.role": "Marketing Manager",
      "hero.banner.text": "Tìm việc làm của bạn ngay hôm nay",
      "job.apply": "Ứng tuyển",
      "post_job.title": "Đăng tin tuyển dụng",
      "post_job.form_title": "Thông tin tuyển dụng",
      "post_job.form_desc": "Điền đầy đủ thông tin để đăng tin tuyển dụng của bạn",
      "post_job.job_title": "Tiêu đề công việc",
      "post_job.company": "Tên công ty",
      "post_job.location": "Địa điểm làm việc",
      "post_job.job_type": "Loại công việc",
      "post_job.salary_min": "Mức lương tối thiểu",
      "post_job.salary_max": "Mức lương tối đa",
      "post_job.description": "Mô tả công việc",
      "post_job.requirements": "Yêu cầu công việc",
      "post_job.benefits": "Quyền lợi",
      "post_job.skills": "Kỹ năng yêu cầu",
      "post_job.contact_email": "Email liên hệ",
      "post_job.cancel": "Hủy",
      "post_job.submit": "Đăng tin",
      "post_job.success": "Đăng tin tuyển dụng thành công!",
      "post_job.error.salary_comparison": "Lương tối đa phải lớn hơn hoặc bằng lương tối thiểu",
      "auth.signin_success": "Đăng nhập thành công!",
      "auth.signup_success": "Tạo tài khoản thành công!",
      "auth.secure": "Bảo mật & đảm bảo",
      "auth.subtitle": "Truy cập trải nghiệm cá nhân hoá và ứng tuyển nhanh chóng.",
      "auth.benefit1": "Lưu CV & theo dõi trạng thái ứng tuyển",
      "auth.benefit2": "Gợi ý công việc và khoá học phù hợp",
      "auth.benefit3": "Đồng bộ đa thiết bị – Dark/Light mode",
      "auth.signin": "Đăng nhập",
      "auth.signup": "Tạo tài khoản",
      "auth.email": "Email",
      "auth.password": "Mật khẩu",
      "auth.name": "Họ và tên",
      "auth.name.placeholder": "Nguyễn Văn A",
      "auth.remember": "Ghi nhớ tôi",
      "auth.forgot": "Quên mật khẩu?",
      "auth.or": "hoặc",
      "auth.google": "Tiếp tục với Google",
      "auth.noAccount": "Chưa có tài khoản?",
      "auth.haveAccount": "Đã có tài khoản?",
      "auth.create": "Tạo tài khoản",
      "jobs.title": "Tìm kiếm công việc",
      "jobs.search_placeholder": "Tìm kiếm theo chức danh, kỹ năng...",
      "companies.title": "Công ty hàng đầu",
      "companies.search_placeholder": "Tìm kiếm công ty theo tên, ngành nghề...",
      "companies.search": "Tìm kiếm",
      "companies.no_results": "Không tìm thấy công ty phù hợp",
      "courses.title": "Khóa học nâng cao kỹ năng",
      "courses.search_placeholder": "Tìm kiếm khóa học theo tên, giảng viên, chủ đề...",
      "courses.students": "học viên",
      "courses.search": "Tìm kiếm",
      "courses.no_results": "Không tìm thấy khóa học phù hợp",
      "auth.title": "Đăng nhập / Đăng ký",
      "auth.agree": "Tôi đồng ý với",
      "auth.terms": "Điều khoản dịch vụ",
      "auth.forgot_password_toast": "Quên mật khẩu?",
      "back_to_home": "Quay về trang chủ",
      "terms_and_conditions": "Điều khoản và Điều kiện",
      "terms.introduction": "1. Giới thiệu",
      "terms.introduction_text": "Chào mừng bạn đến với KC JOBS. Các điều khoản và điều kiện này vạch ra các quy tắc và quy định cho việc sử dụng trang web của chúng tôi.",
      "terms.user_accounts": "2. Tài khoản người dùng",
      "terms.account_responsibility": "Bạn chịu trách nhiệm duy trì tính bảo mật của tài khoản và mật khẩu của mình.",
      "terms.account_accuracy": "Bạn phải cung cấp cho chúng tôi thông tin chính xác, đầy đủ và cập nhật tại mọi thời điểm.",
      "terms.account_security": "Bạn chịu trách nhiệm bảo vệ mật khẩu mà bạn sử dụng để truy cập dịch vụ.",
      "terms.content": "3. Nội dung",
      "terms.content_responsibility": "Dịch vụ của chúng tôi cho phép bạn đăng, liên kết, lưu trữ, chia sẻ và cung cấp một số thông tin, văn bản, đồ họa, video hoặc tài liệu khác.",
      "terms.content_rights": "Bạn giữ lại bất kỳ và tất cả các quyền của mình đối với bất kỳ Nội dung nào bạn gửi, đăng hoặc hiển thị trên hoặc thông qua Dịch vụ.",
      "terms.content_removal": "Chúng tôi có quyền xóa bất kỳ nội dung nào mà chúng tôi xác định là bất hợp pháp, xúc phạm hoặc vi phạm quyền sở hữu trí tuệ của bất kỳ bên nào hoặc các Điều khoản này.",
      "terms.privacy": "4. Quyền riêng tư",
      "terms.privacy_text": "Quyền riêng tư của bạn rất quan trọng đối với chúng tôi. Chính sách Bảo mật của chúng tôi giải thích cách chúng tôi thu thập, sử dụng và chia sẻ thông tin cá nhân của bạn.",
      "terms.termination": "5. Chấm dứt",
      "terms.termination_text": "Chúng tôi có thể chấm dứt hoặc đình chỉ tài khoản của bạn ngay lập tức, mà không cần thông báo trước hoặc chịu trách nhiệm pháp lý, vì bất kỳ lý do gì, bao gồm nhưng không giới hạn nếu bạn vi phạm Điều khoản.",
      "terms.changes": "6. Thay đổi điều khoản",
      "terms.changes_text": "Chúng tôi có quyền, theo quyết định riêng của mình, sửa đổi hoặc thay thế các Điều khoản này bất kỳ lúc nào.",
      "terms.contact": "7. Liên hệ",
      "terms.contact_text": "Nếu bạn có bất kỳ câu hỏi nào về các Điều khoản này, vui lòng liên hệ với chúng tôi.",
      "terms.last_updated": "Cập nhật lần cuối: {{date, DD/MM/YYYY}}",      
      "feat.courses.title": "Gợi ý khóa học",
      "feat.courses.desc": "Tự động gợi ý lộ trình học tập từ kỹ năng còn thiếu trong CV.",
      "feat.match.title": "Gợi ý công việc phù hợp",
      "feat.match.desc": "AI đề xuất việc làm phù hợp với kinh nghiệm và mục tiêu của bạn.",
      "feat.talent.title": "Gợi ý ứng viên cho NTD",
      "feat.talent.desc": "Phân tích CV đã nộp để gợi ý ứng viên chuẩn nhất cho nhà tuyển dụng.",
      "cta.post": "Đăng tuyển ngay",
      "cta.title": "Sẵn sàng thăng hạng sự nghiệp?",
      "cta.subtitle": "Tạo hồ sơ, tải CV và nhận đề xuất cá nhân hoá ngay hôm nay.",
      "candidates.title": "Ứng viên tài năng",
      "candidates.search_placeholder": "Tìm kiếm ứng viên theo tên, vị trí, kỹ năng...",
      "candidates.search": "Tìm kiếm",
      "candidates.no_results": "Không tìm thấy ứng viên nào",
      "candidates.advanced_filter": "Bộ lọc nâng cao",
      "candidates.try_different": "Hãy thử tìm kiếm với từ khóa khác hoặc điều chỉnh bộ lọc",
      "candidates.clear_filters": "Xóa bộ lọc",
      "footer.rights": "© 2024 KC JOBS. Tất cả quyền được bảo lưu.",
      "footer.product": "Sản phẩm",
      "footer.company": "Công ty",
      "footer.search_jobs": "Tìm việc làm",
      "footer.for_employers": "Dành cho nhà tuyển dụng",
      "footer.courses": "Khóa học",
      "footer.about": "Giới thiệu",
      "footer.careers": "Tuyển dụng",
      "footer.contact": "Liên hệ",
      "header": {
        "language": "Ngôn ngữ"
      },
      "placeholder.title": "Trang đang phát triển",
      "placeholder.desc": "Tính năng này đang được xây dựng",
      "search": {
        "placeholder": "Tìm kiếm công việc, công ty, kỹ năng...",
        "loading": "Đang tìm kiếm...",
        "view_all_results": "Xem tất cả kết quả cho \"{{query}}\"",
        "no_results": "Không tìm thấy kết quả cho \"{{query}}\"",
        "search_all_jobs": "Tìm kiếm trong tất cả công việc",
        "type": {
          "job": "Công việc",
          "company": "Công ty",
          "skill": "Kỹ năng"
        }
      },
      "location": {
        "placeholder": "Tỉnh/Thành phố",
        "no_results": "Không tìm thấy địa điểm"
      },
      "candidate": {
        "suggestions": {
          "title": "Công việc phù hợp với bạn",
          "jobs_count": "{{count}} công việc"
        }
      },
      "employer": {
        "suggestions": {
          "title": "Gợi ý ứng viên phù hợp",
          "candidates_count": "{{count}} ứng viên"
        }
      },
      "job": {
        "type": {
          "full_time": "Toàn thời gian"
        }
      },
      "course": {
        "popup": {
          "expand": "Mở rộng",
          "close": "Đóng"
        },
        "react": {
          "title": "Khóa học lập trình React cho người mới bắt đầu",
          "description": "Khóa học toàn diện về React, từ cơ bản đến nâng cao, giúp bạn xây dựng ứng dụng web hiện đại."
        },
        "level": {
          "beginner": "Cơ bản"
        },
        "duration": {
          "weeks": "8 tuần"
        },
        "instructor": {
          "default": "Nguyễn Văn A"
        }
      },
      "contact": {
        "title": "Liên hệ với chúng tôi",
        "subtitle": "Bạn có câu hỏi hay cần hỗ trợ? Hãy gửi tin nhắn cho chúng tôi!",
        "info": {
          "title": "Thông tin liên hệ",
          "description": "Các cách khác để liên hệ với chúng tôi"
        },
        "email": "Email",
        "phone": "Điện thoại",
        "address": "Địa chỉ",
        "address.value": "283 Đường Lê Đại Hành, Quận Phú Nhuận, TP. HCM",
        "hours": "Giờ làm việc",
        "hours.weekdays": "Thứ Hai - Thứ Sáu",
        "hours.saturday": "Thứ Bảy",
        "hours.sunday": "Chủ Nhật",
        "hours.closed": "Đóng cửa",
        "map": {
          "title": "Địa điểm của chúng tôi",
          "description": "Tìm chúng tôi tại địa chỉ văn phòng. Chúng tôi luôn sẵn sàng hỗ trợ bạn!"
        },
        "form": {
          "title": "Gửi tin nhắn",
          "description": "Điền thông tin và nội dung tin nhắn của bạn",
          "name": "Họ và tên",
          "name.placeholder": "Nhập họ và tên của bạn",
          "email": "Email",
          "email.placeholder": "Nhập địa chỉ email của bạn",
          "subject": "Tiêu đề",
          "subject.placeholder": "Nhập tiêu đề tin nhắn",
          "message": "Nội dung",
          "message.placeholder": "Nhập nội dung tin nhắn của bạn",
          "send": "Gửi tin nhắn",
          "sending": "Đang gửi...",
        },
        "success": {
          "title": "Gửi thành công!",
          "description": "Chúng tôi sẽ phản hồi bạn trong thời gian sớm nhất."
        },
        "error": {
          "title": "Có lỗi xảy ra!",
          "description": "Không thể gửi tin nhắn. Vui lòng thử lại sau."
        }
      },

    },
  },
};

i18n
  .use(initReactI18next)
  .use(LanguageDetector)
  .init({
    resources,
    fallbackLng: "vi",
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
    },
    interpolation: {
      escapeValue: false,
    },
  });

i18n.services.formatter?.add("zod", (value, lng, options) => {
  // Your zod formatting logic here
  return String(value);
});

export default i18n;