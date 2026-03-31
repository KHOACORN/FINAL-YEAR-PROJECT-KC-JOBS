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
      "blog": {
        "title": "Blog & News",
        "subtitle": "Stay updated with the latest news, events, and insights",
        "search": {
          "title": "Search Blog Posts",
          "placeholder": "Search by title, content, or tags...",
          "button": "Search"
        },
        "categories": "Categories",
        "allCategories": "All Categories",
        "readMore": "Read More",
        "noPosts": "No blog posts found",
        "noPostsDescription": "Check back later for new content.",
        "retry": "Try Again",
        "backToBlog": "Back to Blog",
        "bookmark": "Bookmark",
        "share": "Share",
        "loadError": "Failed to load blogs",
        "badges": {
          "technology": "Latest Technology",
          "career": "Career Opportunities",
          "events": "Unique Events"
        },
        "pagination": {
          "previous": "Previous",
          "next": "Next"
        },
        "detail": {
          "notFound": "Blog post not found",
          "share": "Share",
          "copied": "Link copied to clipboard",
          "shareError": "Failed to share link",
          "author": "Author",
          "minRead": "min read",
          "tags": "Tags",
          "bookmarked": "Bookmarked",
          "bookmark": "Bookmark",
          "liked": "Liked",
          "like": "Like",
          "loadError": "Failed to load blog post"
        }
      },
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
            "total_jobs": "Total Jobs",
            "active_jobs": "Active Jobs",
            "companies": "Companies",
            "applications": "Applications",
            "pending_reviews": "Pending Reviews",
            "job_status": "Job Status",
            "approved": "Approved",
            "rejected": "Rejected"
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
        "blogs": {
          "title": "Blog Management",
          "subtitle": "Manage blog posts and articles",
          "addNew": "Add New Post",
          "loading": "Loading blogs...",
          "noBlogs": "No blog posts found",
          "noBlogsDescription": "Get started by creating a new blog post.",
          "search": {
            "title": "Search Blogs",
            "placeholder": "Search blogs by title or content...",
            "button": "Search"
          },
          "filters": {
            "statusPlaceholder": "All Status",
            "allStatus": "All Status",
            "published": "Published",
            "draft": "Draft"
          },
          "actions": {
            "edit": "Edit",
            "delete": "Delete",
            "publish": "Publish",
            "unpublish": "Unpublish",
            "deleteConfirm": "Are you sure you want to delete this blog post?"
          },
          "pagination": {
            "previous": "Previous",
            "next": "Next",
            "pageInfo": "Page {{current}} of {{total}}"
          },
          "listTitle": "Blog Posts ({{count}})",
          "error": {
            "retry": "Try Again"
          },
          "table": {
            "image": "Image",
            "title": "Title",
            "author": "Author",
            "status": "Status",
            "category": "Category",
            "date": "Date",
            "actions": "Actions"
          },
          "edit": {
            "title": "Edit Blog Post",
            "subtitle": "Update blog post content and settings",
            "back": "Back to Blogs",
            "editMode": "Edit Mode",
            "preview": "Preview",
            "basicInfo": "Basic Information",
            "basicInfoDesc": "Enter the basic information for your blog post",
            "titleLabel": "Title",
            "titlePlaceholder": "Enter blog post title",
            "excerptLabel": "Excerpt",
            "excerptPlaceholder": "Enter a short excerpt for your blog post",
            "excerptDesc": "A brief summary of your blog post (optional)",
            "categoryLabel": "Category",
            "categoryPlaceholder": "Enter category",
            "statusLabel": "Status",
            "statusPlaceholder": "Select status",
            "statusDraft": "Draft",
            "statusPublished": "Published",
            "content": "Content",
            "contentDesc": "Write your blog post content",
            "contentLabel": "Content",
            "contentPlaceholder": "Write your blog post content here...",
            "imageLabel": "Featured Image",
            "imageDesc": "Upload a featured image for your blog post (max 5MB)",
            "uploading": "Uploading...",
            "cancel": "Cancel",
            "save": "Save Changes",
            "saving": "Saving..."
          },
          "create": {
            "title": "Create New Blog Post",
            "subtitle": "Create a new blog post",
            "save": "Create Post"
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
          },
          "create": {
            "title": "Create New User",
            "form_title": "User Information",
            "back": "Back to Users",
            "cancel": "Cancel",
            "submit": "Create User",
            "creating": "Creating...",
            "success": "User created successfully!"
          },
          "fields": {
            "name": "Full Name",
            "name_placeholder": "Enter full name",
            "email": "Email",
            "email_placeholder": "Enter email address",
            "role": "Role",
            "role_placeholder": "Select role",
            "phone": "Phone Number",
            "phone_placeholder": "Enter phone number",
            "address": "Address",
            "address_placeholder": "Enter address",
            "bio": "Bio",
            "bio_placeholder": "Enter bio"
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
          },
          "create": {
            "title": "Create New Job",
            "form_title": "Job Details",
            "back": "Back to Jobs",
            "cancel": "Cancel",
            "submit": "Create Job",
            "creating": "Creating...",
            "success": "Job created successfully!"
          },
          "fields": {
            "title": "Job Title",
            "title_placeholder": "Enter job title",
            "company": "Company",
            "company_placeholder": "Select company",
            "description": "Description",
            "description_placeholder": "Enter job description",
            "location": "Location",
            "location_placeholder": "Enter job location",
            "type": "Job Type",
            "type_placeholder": "Select job type",
            "experience": "Experience Level",
            "experience_placeholder": "Select experience level",
            "salary_min": "Minimum Salary",
            "salary_min_placeholder": "Enter minimum salary",
            "salary_max": "Maximum Salary",
            "salary_max_placeholder": "Enter maximum salary",
            "status": "Status",
            "status_placeholder": "Select status"
          },
          "experience": {
            "entry": "Entry Level",
            "junior": "Junior",
            "mid": "Mid Level",
            "senior": "Senior",
            "lead": "Team Lead",
            "executive": "Executive"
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
          },
          "create": {
            "title": "Create New Company",
            "form_title": "Company Information",
            "back": "Back to Companies",
            "cancel": "Cancel",
            "submit": "Create Company",
            "creating": "Creating...",
            "success": "Company created successfully!"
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
      "nav.blog": "Blog",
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
      "jobs.location_placeholder": "Location",
      "jobs.loading": "Loading...",
      "jobs.job_type": "Job Type",
      "jobs.job_type.all": "All",
      "jobs.job_type.full_time": "Full time",
      "jobs.job_type.full_time_short": "Full Time",
      "jobs.job_type.part_time": "Part time",
      "jobs.job_type.part_time_short": "Part Time",
      "jobs.job_type.internship": "Internship",
      "jobs.job_type.internship_short": "Intern",
      "jobs.job_type.remote": "Remote",
      "jobs.job_type.remote_short": "Remote",
      "jobs.advanced_filter": "Advanced Filters",
      "jobs.advanced_filter_desc": "Customize your search with detailed filters",
      "jobs.filter": {
        "salary": "Salary",
        "experience": "Experience",
        "reset": "Reset",
        "apply": "Apply",
        "salary_ranges": {
          "under_15m": "Under 15M",
          "15m_25m": "15M - 25M",
          "25m_40m": "25M - 40M",
          "above_40m": "Above 40M"
        },
        "experience_levels": {
          "fresh": "Fresh",
          "1_3_years": "1-3 years",
          "3_5_years": "3-5 years",
          "5_plus_years": "5+ years"
        }
      },
      "jobs.view_detail": "View detail",
      "jobs.retry": "Try again",
      "jobs.no_results": "No jobs found",
      "jobs.try_different": "Try searching with different keywords or adjust filters",
      "jobs.clear_filters": "Clear filters",
      "jobs.unsave_job": "Unsave job",
      "jobs.save_job": "Save job",
      "jobs.share": "Share",
      "job_detail": {
        "loading": "Loading...",
        "back_to_list": "Back to list",
        "job_not_found": "Job not found",
        "view_job_list": "View job list",
        "link_copied": "Job link copied!",
        "share": "Share",
        "job_type_label": "Job type",
        "experience_label": "Experience",
        "no_experience_required": "No experience required",
        "salary_label": "Salary",
        "negotiable": "Negotiable",
        "from": "From",
        "to": "To",
        "deadline_label": "Deadline",
        "no_deadline": "No deadline",
        "required_skills": "Required skills",
        "industry": "Industry",
        "job_description": "Job description",
        "about_company": "About company",
        "applied": "Applied",
        "apply_now": "Apply now",
        "apply_title": "Apply: {{title}}",
        "apply_description": "Please select your CV and enter a cover letter (optional)",
        "select_cv": "Select CV",
        "no_cv": "No CV yet?",
        "upload_new_cv": "Upload new CV",
        "cover_letter": "Cover letter (optional)",
        "cover_letter_placeholder": "Introduce yourself, your experience and why you're suitable for this position...",
        "characters": "characters",
        "cancel": "Cancel",
        "file_description": "Select your CV file (PDF, DOC, DOCX - Max 5MB)",
        "sending": "Sending...",
        "submit_application": "Submit application",
        "posted_date": "Posted on: {{date}}",
        "file_too_large": "File too large! Please select a file smaller than 5MB",
        "uploading": "Uploading...",
        "click_to_select": "Click to select file",
        "drag_drop": "or drag and drop file here",
        "login_to_apply": "Please log in to apply!",
        "upload_cv_to_apply": "Please upload CV before applying!",
        "select_cv_to_apply": "Please select CV!",
        "apply_success": "✅ Application successful! Good luck!",
        "error_prefix": "❌",
        "generic_error": "An error occurred. Please try again!",
        "cv_upload_success": "✅ CV uploaded successfully!",
        "cv_upload_failed": "❌ Upload failed. Please try again!"
      },
      "companies.title": "Top Companies",
      "companies.search_placeholder": "Search companies by name, industry...",
      "companies.search": "Search",
      "companies.no_results": "No matching companies found",
      "companies.loading_error": "Unable to load company list",
      "companies.retry": "Try again",
      "companies.search_label": "Search companies",
      "companies.not_updated": "Not updated",
      "companies.no_description": "No description",
      "companies.jobs_count": "{{count}} positions available",
      "companies.founded": "Founded",
      "companies.view_details": "View details",
      "company_detail": {
        "loading": "Loading...",
        "back_to_list": "Back to list",
        "company_not_found": "Company not found",
        "view_company_list": "View company list",
        "industry_not_updated": "Industry not updated",
        "founded": "Founded",
        "size": "Size",
        "contact_info": "Contact Information",
        "company_introduction": "Company Introduction",
        "overview": "Overview",
        "jobs": "Jobs",
        "statistics": "Statistics",
        "job_positions": "Job Positions",
        "view_all": "View all",
        "no_job_positions": "This company currently has no job positions",
        "view_detail": "View detail",
        "deadline": "Deadline",
        "posted_date": "Posted date",
        "load_company_error": "Unable to load company information",
        "remove_favorite_success": "Removed company from favorites",
        "add_favorite_success": "Added company to favorites",
        "view_company_info": "View company information",
        "on_connectjobs": "on ConnectJobs",
        "if_browser_not_support_share": "Fallback if browser does not support share",
        "copy_link_success": "Copied link to clipboard",
        "job_statistics": "Job Statistics",
        "latest_job": "Latest Job",
        "popular_job_type": "Popular Job Type",
        "undefined": "Undefined",
        "average_salary": "Average Salary",
        "not_updated": "Not updated",
        "no_statistics_data": "No statistics data available"
      },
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
      "candidates.subtitle": "Find and connect with talented candidates",
      "candidates.search_placeholder": "Search candidates by name, position, skills...",
      "candidates.detail.back": "Back",
      "candidates.detail.no_applications": "No applications found",
      "candidates.detail.no_applications_message": "This candidate has not applied for any positions yet",
      "candidates.detail.select_application": "Select application",
      "candidates.detail.applications_count": "This candidate has applied for {{count}} positions",
      "candidates.detail.no_application_selected": "No application selected",
      "candidates.detail.no_application_message": "This candidate has not applied for any positions",
      "candidates.detail.application_info": "Application Information",
      "candidates.detail.position": "Position",
      "candidates.detail.company": "Company",
      "candidates.detail.status": "Status",
      "candidates.detail.applied_date": "Applied date",
      "candidates.detail.cover_letter": "Cover letter",
      "candidates.detail.employer_feedback": "Employer feedback",
      "candidates.detail.view_cv": "View CV: {{fileName}}",
      "candidates.detail.update_status": "Update status",
      "candidates.detail.send_message": "Send message",
      "candidates.detail.download_cv": "Download CV",
      "candidates.detail.email": "Email",
      "candidates.detail.call": "Call",
      "candidates.detail.message": "Message",
      "candidates.detail.links": "Links",
      "candidates.detail.overview": "Overview",
      "candidates.detail.application": "Application",
      "candidates.detail.skills": "Skills",
      "candidates.detail.years_experience": "{{years}} years experience",
      "candidates.detail.no_skills": "Candidate has not updated skills",
      "candidates.detail.biography": "Biography",
      "candidates.detail.experience": "Experience",
      "candidates.detail.education": "Education",
      "candidates.detail.expected_salary": "Expected salary",
      "candidates.detail.available_date": "Available date",
      "candidates.detail.status_update.title": "Update application status",
      "candidates.detail.status_update.description": "Change the application status of {candidateName}",
      "candidates.detail.status_label": "Status",
      "candidates.detail.status.pending": "Pending",
      "candidates.detail.status.reviewing": "Reviewing",
      "candidates.detail.status.interview": "Interview",
      "candidates.detail.status.offer": "Accepted",
      "candidates.detail.status.rejected": "Rejected",
      "candidates.detail.feedback_label": "Feedback (optional)",
      "candidates.detail.feedback_placeholder": "Enter feedback for candidate...",
      "candidates.detail.cancel": "Cancel",
      "candidates.detail.sending": "Sending...",
      "candidates.detail.send_message_button": "Send message",
      "candidates.sort_latest": "Latest",
      "candidates.sort_rating": "High Rating",
      "candidates.advanced_filter": "Advanced Filters",
      "candidates.advanced_filters": "Advanced Filters",
      "candidates.filter_description": "Find candidates that match your requirements",
      "candidates.reset": "Reset",
      "candidates.apply": "Apply",
      "candidates.no_results": "No matching candidates found",
      "candidates.try_different": "Try searching with different keywords or adjusting filters",
      "candidates.contact": "Contact",
      "candidates.contact_tooltip": "Send message to candidate",
      "candidates.save_tooltip": "Save profile",
      "candidates.view_profile": "View profile",
      "candidates.search": "Search",
      "footer.rights": "© 2024 KC JOBS. All rights reserved.",
      "footer.product": "Product",
      "footer.company": "Company",
      "footer.search_jobs": "Search jobs",
      "footer.for_employers": "For employers",
      "footer.courses": "Courses",
      "footer.blog": "Blog",
      "courses": {
        "title": "Skill Enhancement Courses",
        "search_placeholder": "Search courses by name, instructor, topic...",
        "students": "students",
        "no_results": "No matching courses found",
        "special_title": "Discover New Knowledge",
        "support": "Support",
        "satisfied": "Satisfied",
        "new_course": "New Course",
        "featured_course": "Featured Course",
        "special_courses": "Special Courses",
        "view_all": "View Course Details"
      },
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
      "guest": {
        "welcome": "Welcome to KC JOBS!",
        "description": "You are browsing as a guest. Explore job opportunities, companies and courses.",
        "browse_jobs": "Browse Jobs",
        "explore_companies": "Explore Companies",
        "view_courses": "View Courses",
        "total_jobs": "Total Jobs",
        "total_companies": "Companies",
        "total_courses": "Courses",
        "available": "Available now",
        "hiring": "Hiring now",
        "available_now": "Ready to learn",
        "mode_title": "Guest Mode",
        "limitations_description": "You can view content but cannot perform the following actions:",
        "cannot_apply": "Cannot apply for jobs",
        "cannot_post": "Cannot post job listings",
        "cannot_message": "Cannot send messages",
        "cannot_save": "Cannot save jobs",
        "signup_cta": "Sign Up Now",
        "login_cta": "Log In Now",
        "featured_jobs": "Featured Jobs",
        "latest_jobs": "Latest jobs",
        "view_all": "View All",
        "login_to_see": "Log in to see details"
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
        },
        "reviews": "reviews",
        "instructor_tab": "Instructor",
        "what_youll_learn": "What you'll learn",
        "requirements": "Requirements",
        "content": "Content",
        "overview": "Overview",
        "buy_now": "Buy Now",
        "favorite": "Favorite",
        "share": "Share",
        "includes": "Course includes:",
        "videos": "lecture videos",
        "exercises": "practice exercises",
        "downloadable_materials": "Downloadable materials",
        "completion_certificate": "Completion certificate",
        "discount_ends": "Discount ends in 2 days!",
        "added_to_favorites": "Added to favorites",
        "removed_from_favorites": "Removed from favorites",
        "link_copied": "Link copied!",
        "share_error": "Unable to share course",
        "review_submitted": "Your review has been submitted successfully!",
        "related_courses": "Related Courses",
        "leave_your_review": "Leave your review",
        "full_name": "Full name",
        "email": "Email",
        "phone": "Phone number",
        "review": "Review",
        "share_experience": "Share your experience about the course",
        "submit_review": "Submit review",
        "playing": "Playing",
        "reviews_from_students": "Reviews from students",
        "stars": "stars",
        "full_name_placeholder": "Enter full name",
        "email_placeholder": "Enter email",
        "phone_placeholder": "Enter phone number"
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
        "address.value": "283 Le Dai Hanh Street, Phu Nhuan District, HCMC",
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
      "home": {
        "stats": {
          "users": "Users",
          "jobs": "Jobs",
          "applications": "Applications",
          "success_rate": "Success Rate"
        },
        "hero": {
          "title": "Find your dream job",
          "subtitle": "We help you search and apply for jobs that match your skills and interests",
          "it_jobs": "IT Jobs",
          "courses": "Courses",
          "companies": "Companies"
        },
        "charts": {
          "title": "Job Market Statistics",
          "subtitle": "Real data on recruitment demand and industry trends",
          "it_fields": "Jobs by IT Field",
          "it_fields_desc": "Number of jobs available by IT fields",
          "locations": "Jobs by Location",
          "locations_desc": "Number of jobs available in major cities"
        },
        "provinces": {
          "title": "Find jobs by province/city",
          "subtitle": "Explore job opportunities in provinces and cities across the country",
          "upload_error": "File size must not exceed 2MB!",
          "upload_success": "Image for {{location}} has been updated!",
          "remove_success": "Image for {{location}} has been removed!",
          "locations_list": {
            "hn": "Hanoi",
            "hcm": "Ho Chi Minh City",
            "dn": "Da Nang",
            "hp": "Hai Phong",
            "ct": "Can Tho",
            "bd": "Binh Duong",
            "dni": "Dong Nai",
            "kh": "Khanh Hoa",
            "vt": "Ba Ria - Vung Tau",
            "hy": "Hung Yen"
          }
        },
        "process": {
          "title": "Get Started in 4 Simple Steps",
          "subtitle": "A quick and easy process to find your dream job",
          "steps": {
            "search": "Search",
            "search_desc": "Enter job search keywords",
            "detail": "View Details",
            "detail_desc": "View detailed job information",
            "apply": "Apply",
            "apply_desc": "Submit your application",
            "hire": "Get Hired",
            "hire_desc": "Receive job information"
          }
        },
        "categories": {
          "title": "Information Technology Fields",
          "subtitle": "Choose an IT field that matches your skills and interests",
          "frontend": {
            "title": "Frontend",
            "desc": "User interface development"
          },
          "backend": {
            "title": "Backend",
            "desc": "Server development"
          },
          "mobile": {
            "title": "Mobile",
            "desc": "Mobile application development"
          },
          "data_science": {
            "title": "Data Science",
            "desc": "Data analysis"
          },
          "devops": {
            "title": "DevOps",
            "desc": "Deployment management"
          },
          "cyber_security": {
            "title": "Cyber Security",
            "desc": "Network security"
          },
          "cloud_computing": {
            "title": "Cloud Computing",
            "desc": "Cloud computing"
          },
          "cloud_services": {
            "title": "Cloud Services",
            "desc": "Cloud services"
          }
        },
        "testimonials": {
          "title": "User Reviews",
          "subtitle": "Praise from those who have used our services",
          "john_doe": {
            "quote": "I'm very satisfied with your job search service. The search process was quick and easy, and I found my dream job very fast.",
            "name": "John Doe",
            "role": "Frontend Developer"
          },
          "jane_smith": {
            "quote": "Your service is excellent, I found many job opportunities that match my skills. Thank you!",
            "name": "Jane Smith",
            "role": "Backend Developer"
          },
          "jack_wilson": {
            "quote": "I'm very satisfied with your service. The application process was easy and I received many interview invitations.",
            "name": "Jack Wilson",
            "role": "Mobile Developer"
          }
        },
        "features": {
          "title": "Key Features",
          "subtitle": "Features that help you search and apply for jobs easily and effectively",
          "advanced_search": {
            "title": "Advanced Search",
            "desc": "Search for jobs by various criteria"
          },
          "job_filtering": {
            "title": "Job Filtering",
            "desc": "Filter jobs by specific criteria"
          },
          "online_apply": {
            "title": "Online Application",
            "desc": "Easily submit online applications"
          },
          "track_applications": {
            "title": "Track Applications",
            "desc": "Track your application status"
          },
          "update_info": {
            "title": "Update Information",
            "desc": "Update your personal information and skills"
          },
          "manage_profile": {
            "title": "Manage Profile",
            "desc": "Manage and update your application profile"
          },
          "upload_resume": {
            "title": "Upload Resume",
            "desc": "Upload your resume and related documents"
          },
          "job_recommendations": {
            "title": "Job Recommendations",
            "desc": "Receive job recommendations that match your skills"
          }
        },
        "cta": {
          "title": "Ready to start your dream career?",
          "subtitle": "Join thousands of users who have found suitable jobs",
          "free_account": "Create Free Account",
          "explore_jobs": "Explore Jobs",
          "chat_community": "Community Chat"
        }
      },
      "about": {
        "title": "Best Recruitment KC JOBS",
        "mission_vision": "Mission & Vision",
        "mission": "Mission",
        "vision": "Vision",
        "mission_text": "Connect IT talent with great job opportunities, promoting the development of the IT industry in Vietnam.",
        "vision_text": "Become the leading IT recruitment platform in Vietnam, where talent and opportunities meet effectively and sustainably.",
        "features": "Key Features",
        "values": "Core Values",
        "technologies": "Technologies Used",
        "cta": "Get Started Today",
        "cta_text": "Join the Connect Jobs community and discover amazing job opportunities for you",
        "cta_find_jobs": "Find Jobs",
        "cta_post_jobs": "Post a Job",
        "features_list": {
          "technology": {
            "title": "Advanced Technology",
            "description": "Using the most modern technologies to create an amazing user experience"
          },
          "community": {
            "title": "Community Connection",
            "description": "Effectively and quickly connecting employers and candidates"
          },
          "future": {
            "title": "Future Orientation",
            "description": "Support career development and find suitable job opportunities"
          },
          "speed": {
            "title": "Outstanding Speed",
            "description": "The system is optimized to deliver the highest performance"
          }
        },
        "values_list": {
          "dedication": {
            "title": "Dedication",
            "description": "Always put user needs first"
          },
          "professionalism": {
            "title": "Professionalism",
            "description": "Commitment to the highest quality of service"
          },
          "innovation": {
            "title": "Innovation",
            "description": "Continuously improving and developing"
          },
          "collaboration": {
            "title": "Collaboration",
            "description": "Building sustainable relationships with customers"
          }
        },
        "technologies.description": "Modern technologies we use to build the platform",
        "cta.title": "Get Started Today",
        "cta.description": "Join the KC JOBS community and discover amazing job opportunities",
        "hero.subtitle": "The leading recruitment platform for IT professionals",
        "mission.description": "Our mission is to connect talented IT professionals with the best job opportunities.",
        "vision.description": "Our vision is to become the leading IT recruitment platform in Vietnam.",
        "features.description": "Key features that help you find jobs effectively",
        "values.description": "Core values that guide all our activities",
        "market.title": "IT Job Market",
        "market.description": "Statistics and trends in the IT job market",
        "modal.title": "Enter Image URL",
        "modal.description": "Enter the URL to the image for {{jobTitle}}",
        "modal.cancel": "Cancel",
        "modal.save": "Save",
        "upload.computer": "Upload from computer",
        "upload.url": "Enter image URL"
      },

    },
  },
  vi: {
    translation: {
      "brand.name": "KC JOBS",
      "blog": {
        "title": "Blog & Tin Tức",
        "subtitle": "Cập nhật tin tức, sự kiện và thông tin mới nhất",
        "search": {
          "title": "Tìm kiếm bài viết",
          "placeholder": "Tìm theo tiêu đề, nội dung hoặc thẻ...",
          "button": "Tìm kiếm"
        },
        "categories": "Danh mục",
        "allCategories": "Tất cả danh mục",
        "readMore": "Đọc thêm",
        "noPosts": "Không tìm thấy bài viết nào",
        "noPostsDescription": "Hãy quay lại sau để xem nội dung mới.",
        "retry": "Thử lại",
        "backToBlog": "Quay lại Blog",
        "bookmark": "Lưu",
        "share": "Chia sẻ",
        "loadError": "Không thể tải bài viết blog",
        "badges": {
          "technology": "Công nghệ mới nhất",
          "career": "Cơ hội nghề nghiệp",
          "events": "Sự kiện độc đáo"
        },
        "pagination": {
          "previous": "Trước",
          "next": "Sau"
        },
        "detail": {
          "notFound": "Không tìm thấy bài viết",
          "share": "Chia sẻ",
          "copied": "Đã sao chép liên kết",
          "shareError": "Không thể chia sẻ liên kết",
          "author": "Tác giả",
          "minRead": "phút đọc",
          "tags": "Thẻ",
          "bookmarked": "Đã lưu",
          "bookmark": "Lưu",
          "liked": "Đã thích",
          "like": "Thích",
          "loadError": "Không thể tải bài viết blog"
        }
      },
      "admin": {
        "sidebar": {
          "dashboard": "Bảng điều khiển",
          "users": "Người dùng",
          "jobs": "Công việc",
          "companies": "Công ty",
          "applications": "Ứng tuyển",
          "courses": "Khóa học",
          "blog": "Blog",
          "contact": "Tin nhắn liên hệ",
          "media": "Thư viện ảnh",
          "settings": "Cài đặt"
        },
        "dashboard": {
          "title": "Bảng điều khiển quản trị",
          "subtitle": "Tổng quan hệ thống và quản lý nội dung",
          "refresh": "Làm mới dữ liệu",
          "stats": {
            "total_users": "Tổng số người dùng",
            "total_jobs": "Tổng số việc làm",
            "active_jobs": "Việc làm đang tuyển",
            "companies": "Công ty",
            "applications": "Đơn ứng tuyển",
            "pending_reviews": "Chờ xét duyệt",
            "job_status": "Trạng thái việc làm",
            "approved": "Đã duyệt",
            "rejected": "Từ chối"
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
        "blogs": {
          "title": "Quản lý blog",
          "subtitle": "Quản lý bài viết và bài viết trên blog",
          "addNew": "Thêm bài viết mới",
          "loading": "Đang tải blog...",
          "noBlogs": "Không tìm thấy bài viết blog nào",
          "noBlogsDescription": "Bắt đầu bằng cách tạo một bài viết blog mới.",
          "search": {
            "title": "Tìm kiếm blog",
            "placeholder": "Tìm kiếm blog theo tiêu đề hoặc nội dung...",
            "button": "Tìm kiếm"
          },
          "filters": {
            "statusPlaceholder": "Tất cả trạng thái",
            "allStatus": "Tất cả trạng thái",
            "published": "Đã đăng",
            "draft": "Bản nháp"
          },
          "actions": {
            "edit": "Chỉnh sửa",
            "delete": "Xóa",
            "publish": "Đăng",
            "unpublish": "Hủy đăng",
            "deleteConfirm": "Bạn có chắc chắn muốn xóa bài viết blog này không?"
          },
          "pagination": {
            "previous": "Trước",
            "next": "Sau",
            "pageInfo": "Trang {{current}}/{{total}}"
          },
          "listTitle": "Bài viết blog ({{count}})",
          "error": {
            "retry": "Thử lại"
          },
          "table": {
            "image": "Hình ảnh",
            "title": "Tiêu đề",
            "author": "Tác giả",
            "status": "Trạng thái",
            "category": "Danh mục",
            "date": "Ngày",
            "actions": "Hành động"
          },
          "edit": {
            "title": "Chỉnh sửa bài viết",
            "subtitle": "Cập nhật nội dung và cài đặt bài viết",
            "back": "Quay lại danh sách",
            "editMode": "Chế độ chỉnh sửa",
            "preview": "Xem trước",
            "basicInfo": "Thông tin cơ bản",
            "basicInfoDesc": "Nhập thông tin cơ bản cho bài viết của bạn",
            "titleLabel": "Tiêu đề",
            "titlePlaceholder": "Nhập tiêu đề bài viết",
            "excerptLabel": "Trích dẫn",
            "excerptPlaceholder": "Nhập trích dẫn ngắn cho bài viết",
            "excerptDesc": "Tóm tắt ngắn gọn về bài viết (tùy chọn)",
            "categoryLabel": "Danh mục",
            "categoryPlaceholder": "Nhập danh mục",
            "statusLabel": "Trạng thái",
            "statusPlaceholder": "Chọn trạng thái",
            "statusDraft": "Bản nháp",
            "statusPublished": "Đã đăng",
            "content": "Nội dung",
            "contentDesc": "Viết nội dung bài viết của bạn",
            "contentLabel": "Nội dung",
            "contentPlaceholder": "Viết nội dung bài viết của bạn ở đây...",
            "imageLabel": "Hình ảnh nổi bật",
            "imageDesc": "Tải lên hình ảnh nổi bật cho bài viết blog của bạn (tối đa 5MB)",
            "uploading": "Đang tải lên...",
            "cancel": "Hủy",
            "save": "Lưu thay đổi",
            "saving": "Đang lưu..."
          },
          "create": {
            "title": "Tạo bài viết mới",
            "subtitle": "Tạo bài viết blog mới",
            "save": "Tạo bài viết"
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
          },
          "create": {
            "title": "Tạo người dùng mới",
            "form_title": "Thông tin người dùng",
            "back": "Quay lại danh sách",
            "cancel": "Hủy",
            "submit": "Tạo người dùng",
            "creating": "Đang tạo...",
            "success": "Tạo người dùng thành công!"
          },
          "fields": {
            "name": "Họ và tên",
            "name_placeholder": "Nhập họ và tên",
            "email": "Email",
            "email_placeholder": "Nhập email",
            "role": "Vai trò",
            "role_placeholder": "Chọn vai trò",
            "phone": "Số điện thoại",
            "phone_placeholder": "Nhập số điện thoại",
            "address": "Địa chỉ",
            "address_placeholder": "Nhập địa chỉ",
            "bio": "Tiểu sử",
            "bio_placeholder": "Nhập tiểu sử"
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
          },
          "create": {
            "title": "Tạo công việc mới",
            "form_title": "Chi tiết công việc",
            "back": "Quay lại danh sách",
            "cancel": "Hủy",
            "submit": "Tạo công việc",
            "creating": "Đang tạo...",
            "success": "Tạo công việc thành công!"
          },
          "fields": {
            "title": "Tiêu đề công việc",
            "title_placeholder": "Nhập tiêu đề công việc",
            "company": "Công ty",
            "company_placeholder": "Chọn công ty",
            "description": "Mô tả",
            "description_placeholder": "Nhập mô tả công việc",
            "location": "Địa điểm",
            "location_placeholder": "Nhập địa điểm làm việc",
            "type": "Loại công việc",
            "type_placeholder": "Chọn loại công việc",
            "experience": "Kinh nghiệm",
            "experience_placeholder": "Chọn mức kinh nghiệm",
            "salary_min": "Lương tối thiểu",
            "salary_min_placeholder": "Nhập lương tối thiểu",
            "salary_max": "Lương tối đa",
            "salary_max_placeholder": "Nhập lương tối đa",
            "status": "Trạng thái",
            "status_placeholder": "Chọn trạng thái"
          },
          "experience": {
            "entry": "Mới bắt đầu",
            "junior": "Junior",
            "mid": "Trung cấp",
            "senior": "Senior",
            "lead": "Trưởng nhóm",
            "executive": "Cấp quản lý"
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
          },
          "create": {
            "title": "Tạo công ty mới",
            "form_title": "Thông tin công ty",
            "back": "Quay lại danh sách",
            "cancel": "Hủy",
            "submit": "Tạo công ty",
            "creating": "Đang tạo...",
            "success": "Tạo công ty thành công!"
          },
          "fields": {
            "name": "Tên công ty",
            "name_placeholder": "Nhập tên công ty",
            "website": "Website",
            "website_placeholder": "Nhập địa chỉ website",
            "description": "Mô tả",
            "description_placeholder": "Nhập mô tả công ty",
            "size": "Quy mô",
            "size_placeholder": "Chọn quy mô công ty",
            "employees": "nhân viên",
            "founded": "Thành lập",
            "founded_placeholder": "Năm thành lập",
            "location": "Địa điểm",
            "location_placeholder": "Nhập địa điểm",
            "industry": "Ngành nghề",
            "industry_placeholder": "Nhập ngành nghề"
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
      "nav.blog": "Blog",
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
      "jobs.location_placeholder": "Địa điểm",
      "jobs.loading": "Đang tải...",
      "jobs.job_type": "Loại công việc",
      "jobs.job_type.all": "Tất cả",
      "jobs.job_type.full_time": "Toàn thời gian",
      "jobs.job_type.full_time_short": "Toàn TG",
      "jobs.job_type.part_time": "Bán thời gian",
      "jobs.job_type.part_time_short": "Bán TG",
      "jobs.job_type.internship": "Thực tập sinh",
      "jobs.job_type.internship_short": "Thực tập",
      "jobs.job_type.remote": "Làm từ xa",
      "jobs.job_type.remote_short": "Từ xa",
      "jobs.advanced_filter": "Bộ lọc nâng cao",
      "jobs.advanced_filter_desc": "Tùy chỉnh tìm kiếm của bạn với các bộ lọc chi tiết",
      "jobs.filter": {
        "salary": "Mức lương",
        "experience": "Kinh nghiệm",
        "reset": "Đặt lại",
        "apply": "Áp dụng",
        "salary_ranges": {
          "under_15m": "Dưới 15M",
          "15m_25m": "15M - 25M",
          "25m_40m": "25M - 40M",
          "above_40m": "Trên 40M"
        },
        "experience_levels": {
          "fresh": "Mới TN",
          "1_3_years": "1-3 năm",
          "3_5_years": "3-5 năm",
          "5_plus_years": "5+ năm"
        }
      },
      "jobs.view_detail": "Xem chi tiết",
      "jobs.retry": "Thử lại",
      "jobs.no_results": "Không tìm thấy công việc nào",
      "jobs.try_different": "Hãy thử tìm kiếm với từ khóa khác hoặc điều chỉnh bộ lọc",
      "jobs.clear_filters": "Xóa bộ lọc",
      "jobs.unsave_job": "Bỏ lưu công việc",
      "jobs.save_job": "Lưu công việc",
      "jobs.share": "Chia sẻ",
      "job_detail": {
        "loading": "Đang tải...",
        "back_to_list": "Quay lại danh sách",
        "job_not_found": "Không tìm thấy công việc",
        "view_job_list": "Xem danh sách công việc",
        "link_copied": "Đã sao chép liên kết công việc!",
        "share": "Chia sẻ",
        "job_type_label": "Loại hình",
        "experience_label": "Kinh nghiệm",
        "no_experience_required": "Không yêu cầu",
        "salary_label": "Mức lương",
        "negotiable": "Thỏa thuận",
        "from": "Từ",
        "to": "Đến",
        "deadline_label": "Hạn nộp",
        "no_deadline": "Không giới hạn",
        "required_skills": "Kỹ năng yêu cầu",
        "industry": "Ngành nghề",
        "job_description": "Mô tả công việc",
        "about_company": "Về công ty",
        "applied": "Đã ứng tuyển",
        "apply_now": "Ứng tuyển ngay",
        "apply_title": "Ứng tuyển: {{title}}",
        "apply_description": "Vui lòng chọn CV và nhập thư giới thiệu (không bắt buộc)",
        "select_cv": "Chọn CV",
        "no_cv": "Chưa có CV?",
        "upload_new_cv": "Upload CV mới",
        "cover_letter": "Thư giới thiệu (không bắt buộc)",
        "cover_letter_placeholder": "Giới thiệu về bản thân, kinh nghiệm và lý do bạn phù hợp với vị trí này...",
        "characters": "ký tự",
        "cancel": "Hủy",
        "file_description": "Chọn file CV của bạn (PDF, DOC, DOCX - Tối đa 5MB)",
        "sending": "Đang gửi...",
        "submit_application": "Gửi hồ sơ",
        "posted_date": "Đăng ngày: {{date}}",
        "file_too_large": "File quá lớn! Vui lòng chọn file nhỏ hơn 5MB",
        "uploading": "Đang upload...",
        "click_to_select": "Click để chọn file",
        "drag_drop": "hoặc kéo thả file vào đây",
        "login_to_apply": "Vui lòng đăng nhập để ứng tuyển!",
        "upload_cv_to_apply": "Vui lòng upload CV trước khi ứng tuyển!",
        "select_cv_to_apply": "Vui lòng chọn CV!",
        "apply_success": "✅ Ứng tuyển thành công! Chúc bạn may mắn!",
        "error_prefix": "❌",
        "generic_error": "Có lỗi xảy ra. Vui lòng thử lại!",
        "cv_upload_success": "✅ Upload CV thành công!",
        "cv_upload_failed": "❌ Upload thất bại. Vui lòng thử lại!"
      },
      "companies.title": "Công ty hàng đầu",
      "companies.search_placeholder": "Tìm kiếm công ty theo tên, ngành nghề...",
      "companies.search": "Tìm kiếm",
      "companies.no_results": "Không tìm thấy công ty phù hợp",
      "companies.loading_error": "Không thể tải danh sách công ty",
      "companies.retry": "Thử lại",
      "companies.search_label": "Tìm kiếm công ty",
      "companies.not_updated": "Chưa cập nhật",
      "companies.no_description": "Chưa có mô tả",
      "companies.jobs_count": "{{count}} vị trí đang tuyển",
      "companies.founded": "Thành lập",
      "companies.view_details": "Xem chi tiết",
      "company_detail": {
        "loading": "Đang tải...",
        "back_to_list": "Quay lại danh sách",
        "company_not_found": "Không tìm thấy công ty",
        "view_company_list": "Xem danh sách công ty",
        "industry_not_updated": "Chưa cập nhật ngành nghề",
        "founded": "Thành lập",
        "size": "Quy mô",
        "contact_info": "Thông tin liên hệ",
        "company_introduction": "Giới thiệu công ty",
        "overview": "Tổng quan",
        "jobs": "Việc làm",
        "statistics": "Thống kê",
        "job_positions": "Vị trí tuyển dụng",
        "view_all": "Xem tất cả",
        "no_job_positions": "Công ty này hiện chưa có vị trí tuyển dụng nào",
        "view_detail": "Xem chi tiết",
        "deadline": "Hạn nộp",
        "posted_date": "Đăng ngày",
        "load_company_error": "Không thể tải thông tin công ty",
        "remove_favorite_success": "Đã bỏ yêu thích công ty",
        "add_favorite_success": "Đã thêm công ty vào yêu thích",
        "view_company_info": "Xem thông tin công ty",
        "on_connectjobs": "trên ConnectJobs",
        "if_browser_not_support_share": "Fallback nếu trình duyệt không hỗ trợ share",
        "copy_link_success": "Đã sao chép đường dẫn vào clipboard",
        "job_statistics": "Thống kê việc làm",
        "latest_job": "Việc làm mới nhất",
        "popular_job_type": "Loại việc làm phổ biến",
        "undefined": "Không xác định",
        "average_salary": "Mức lương trung bình",
        "not_updated": "Chưa cập nhật",
        "no_statistics_data": "Chưa có dữ liệu thống kê"
      },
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
      "candidates.subtitle": "Tìm kiếm và kết nối với những tài năng xuất sắc",
      "candidates.search_placeholder": "Tìm kiếm ứng viên theo tên, vị trí, kỹ năng...",
      "candidates.detail.back": "Quay lại",
      "candidates.detail.no_applications": "Không tìm thấy hồ sơ ứng tuyển",
      "candidates.detail.no_applications_message": "Ứng viên này chưa ứng tuyển vị trí nào",
      "candidates.detail.select_application": "Chọn hồ sơ ứng tuyển",
      "candidates.detail.applications_count": "Ứng viên này đã ứng tuyển {{count}} vị trí",
      "candidates.detail.no_application_selected": "Chưa chọn hồ sơ ứng tuyển",
      "candidates.detail.no_application_message": "Ứng viên này chưa ứng tuyển vị trí nào",
      "candidates.detail.application_info": "Thông tin ứng tuyển",
      "candidates.detail.position": "Vị trí",
      "candidates.detail.company": "Công ty",
      "candidates.detail.status": "Trạng thái",
      "candidates.detail.applied_date": "Ngày ứng tuyển",
      "candidates.detail.cover_letter": "Thư xin việc",
      "candidates.detail.employer_feedback": "Phản hồi từ nhà tuyển dụng",
      "candidates.detail.view_cv": "Xem CV: {{fileName}}",
      "candidates.detail.update_status": "Cập nhật trạng thái",
      "candidates.detail.send_message": "Gửi tin nhắn",
      "candidates.detail.download_cv": "Tải CV",
      "candidates.detail.email": "Email",
      "candidates.detail.call": "Gọi",
      "candidates.detail.message": "Tin nhắn",
      "candidates.detail.links": "Liên kết",
      "candidates.detail.overview": "Tổng quan",
      "candidates.detail.application": "Hồ sơ ứng tuyển",
      "candidates.detail.skills": "Kỹ năng",
      "candidates.detail.years_experience": "{{years}} năm kinh nghiệm",
      "candidates.detail.no_skills": "Ứng viên chưa cập nhật kỹ năng",
      "candidates.detail.biography": "Giới thiệu",
      "candidates.detail.experience": "Kinh nghiệm",
      "candidates.detail.education": "Học vấn",
      "candidates.detail.expected_salary": "Mức lương mong muốn",
      "candidates.detail.available_date": "Có thể làm việc",
      "candidates.detail.status_update.title": "Cập nhật trạng thái hồ sơ",
      "candidates.detail.status_update.description": "Thay đổi trạng thái hồ sơ ứng tuyển của {candidateName}",
      "candidates.detail.status_label": "Trạng thái",
      "candidates.detail.status.pending": "Chờ xét duyệt",
      "candidates.detail.status.reviewing": "Đang xem xét",
      "candidates.detail.status.interview": "Phỏng vấn",
      "candidates.detail.status.offer": "Chấp nhận",
      "candidates.detail.status.rejected": "Từ chối",
      "candidates.detail.feedback_label": "Phản hồi (tùy chọn)",
      "candidates.detail.feedback_placeholder": "Nhập phản hồi cho ứng viên...",
      "candidates.detail.cancel": "Hủy",
      "candidates.detail.sending": "Đang gửi...",
      "candidates.detail.send_message_button": "Gửi tin nhắn",
      "candidates.sort_latest": "Mới nhất",
      "candidates.sort_rating": "Đánh giá cao",
      "candidates.advanced_filter": "Bộ lọc nâng cao",
      "candidates.advanced_filters": "Bộ lọc nâng cao",
      "candidates.filter_description": "Tìm kiếm ứng viên phù hợp với yêu cầu của bạn",
      "candidates.reset": "Đặt lại",
      "candidates.apply": "Áp dụng",
      "candidates.no_results": "Không tìm thấy ứng viên nào",
      "candidates.try_different": "Hãy thử tìm kiếm với từ khóa khác hoặc điều chỉnh bộ lọc",
      "candidates.clear_filters": "Xóa bộ lọc",
      "candidates.contact": "Liên hệ",
      "candidates.contact_tooltip": "Gửi tin nhắn cho ứng viên",
      "candidates.save_tooltip": "Lưu hồ sơ",
      "candidates.view_profile": "Xem hồ sơ",
      "candidates.search": "Tìm kiếm",
      "footer.rights": "© 2024 KC JOBS. Tất cả quyền được bảo lưu.",
      "footer.product": "Sản phẩm",
      "footer.company": "Công ty",
      "footer.search_jobs": "Tìm việc làm",
      "footer.for_employers": "Dành cho nhà tuyển dụng",
      "footer.courses": "Khóa học",
      "footer.blog": "Blog",
      "courses": {
        "title": "Khóa học nâng cao kỹ năng",
        "search_placeholder": "Tìm kiếm khóa học theo tên, giảng viên, chủ đề...",
        "students": "học viên",
        "no_results": "Không tìm thấy khóa học phù hợp",
        "special_title": "Khám Phá Kiến Thức Mới",
        "support": "Hỗ trợ",
        "satisfied": "Hài lòng",
        "new_course": "Khóa học mới",
        "featured_course": "Khóa học nổi bật",
        "special_courses": "Khóa Học Đặc Sắc",
        "view_all": "Xem chi tiết khóa học"
      },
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
      "guest": {
        "welcome": "Chào mừng bạn đến với KC JOBS!",
        "description": "Bạn đang truy cập với tư cách khách tham quan. Khám phá cơ hội việc làm, công ty và khóa học.",
        "browse_jobs": "Xem việc làm",
        "explore_companies": "Khám phá công ty",
        "view_courses": "Xem khóa học",
        "total_jobs": "Tổng số việc làm",
        "total_companies": "Công ty",
        "total_courses": "Khóa học",
        "available": "Đang tuyển dụng",
        "hiring": "Đang tuyển dụng",
        "available_now": "Sẵn sàng học",
        "mode_title": "Chế độ khách tham quan",
        "limitations_description": "Bạn có thể xem nội dung nhưng không thể thực hiện các hành động sau:",
        "cannot_apply": "Không thể ứng tuyển việc làm",
        "cannot_post": "Không thể đăng tin tuyển dụng",
        "cannot_message": "Không thể nhắn tin",
        "cannot_save": "Không thể lưu việc làm",
        "signup_cta": "Đăng ký tài khoản",
        "login_cta": "Đăng nhập ngay",
        "featured_jobs": "Việc làm nổi bật",
        "latest_jobs": "Những công việc mới nhất",
        "view_all": "Xem tất cả",
        "login_to_see": "Đăng nhập để xem chi tiết"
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
        },
        "reviews": "đánh giá",
        "instructor_tab": "Giảng viên",
        "what_youll_learn": "Bạn sẽ học được gì",
        "requirements": "Yêu cầu",
        "content": "Nội dung",
        "overview": "Tổng quan",
        "buy_now": "Mua ngay",
        "favorite": "Yêu thích",
        "share": "Chia sẻ",
        "includes": "Khóa học bao gồm:",
        "videos": "video bài giảng",
        "exercises": "bài tập thực hành",
        "downloadable_materials": "Tài liệu có thể tải xuống",
        "completion_certificate": "Chứng chỉ hoàn thành",
        "discount_ends": "Giảm giá kết thúc sau 2 ngày!",
        "added_to_favorites": "Đã thêm vào yêu thích",
        "removed_from_favorites": "Đã xóa khỏi yêu thích",
        "link_copied": "Đã sao chép liên kết!",
        "share_error": "Không thể chia sẻ khóa học",
        "review_submitted": "Đánh giá của bạn đã được gửi thành công!",
        "related_courses": "Khóa học liên quan",
        "leave_your_review": "Để lại đánh giá của bạn",
        "full_name": "Họ và tên",
        "email": "Email",
        "phone": "Số điện thoại",
        "review": "Đánh giá",
        "share_experience": "Chia sẻ trải nghiệm của bạn về khóa học",
        "submit_review": "Gửi đánh giá",
        "playing": "Đang phát",
        "reviews_from_students": "Đánh giá từ học viên",
        "stars": "sao",
        "full_name_placeholder": "Nhập họ và tên",
        "email_placeholder": "Nhập email",
        "phone_placeholder": "Nhập số điện thoại"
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
      "about": {
        "title": "Tuyển Dụng Tốt Nhất KC JOBS",
        "mission_vision": "Sứ mệnh & Tầm nhìn",
        "mission": "Sứ mệnh",
        "vision": "Tầm nhìn",
        "mission_text": "Kết nối tài năng IT với những cơ hội việc làm tuyệt vời, thúc đẩy sự phát triển của ngành công nghệ thông tin tại Việt Nam.",
        "vision_text": "Trở thành nền tảng tuyển dụng IT hàng đầu tại Việt Nam, nơi tài năng và cơ hội gặp nhau một cách hiệu quả và bền vững.",
        "features": "Tính năng nổi bật",
        "values": "Giá trị cốt lõi",
        "technologies": "Công nghệ sử dụng",
        "technologies.description": "Công nghệ hiện đại chúng tôi sử dụng để xây dựng nền tảng",
        "cta": "Bắt đầu ngay hôm nay",
        "cta_text": "Tham gia cộng đồng Connect Jobs và khám phá những cơ hội việc làm tuyệt vời dành cho bạn",
        "cta_find_jobs": "Tìm việc làm",
        "cta_post_jobs": "Đăng tin tuyển dụng",
        "cta.title": "Bắt đầu ngay hôm nay",
        "cta.description": "Tham gia cộng đồng KC JOBS và khám phá cơ hội việc làm tuyệt vời",
        "hero.subtitle": "Nền tảng kết nối tuyển dụng hàng đầu dành cho các chuyên gia IT",
        "mission.description": "Sứ mệnh của chúng tôi là kết nối các chuyên gia IT tài năng với các cơ hội việc làm phù hợp nhất.",
        "vision.description": "Tầm nhìn của chúng tôi là trở thành nền tảng tuyển dụng IT hàng đầu tại Việt Nam.",
        "features.description": "Những tính năng nổi bật giúp bạn tìm kiếm việc làm hiệu quả",
        "values.description": "Giá trị cốt lõi định hướng mọi hoạt động của chúng tôi",
        "market.title": "Thị trường việc làm IT",
        "market.description": "Thống kê và xu hướng thị trường việc làm công nghệ thông tin",
        "modal.title": "Nhập URL ảnh",
        "modal.description": "Nhập đường dẫn URL đến ảnh cho {{jobTitle}}",
        "modal.cancel": "Hủy",
        "modal.save": "Lưu",
        "upload.computer": "Tải lên từ máy tính",
        "upload.url": "Nhập URL ảnh",
        "features_list": {
          "technology": {
            "title": "Công nghệ tiên tiến",
            "description": "Sử dụng các công nghệ hiện đại nhất để tạo ra trải nghiệm tuyệt vời cho người dùng"
          },
          "community": {
            "title": "Kết nối cộng đồng",
            "description": "Kết nối nhà tuyển dụng và ứng viên một cách hiệu quả và nhanh chóng"
          },
          "future": {
            "title": "Định hướng tương lai",
            "description": "Hỗ trợ phát triển sự nghiệp và tìm kiếm cơ hội việc làm phù hợp"
          },
          "speed": {
            "title": "Tốc độ vượt trội",
            "description": "Hệ thống được tối ưu hóa để mang lại hiệu suất cao nhất"
          }
        },
        "values_list": {
          "dedication": {
            "title": "Tận tâm",
            "description": "Luôn đặt nhu cầu của người dùng lên hàng đầu"
          },
          "professionalism": {
            "title": "Chuyên nghiệp",
            "description": "Cam kết chất lượng dịch vụ cao nhất"
          },
          "innovation": {
            "title": "Đổi mới",
            "description": "Không ngừng cải tiến và phát triển"
          },
          "collaboration": {
            "title": "Hợp tác",
            "description": "Xây dựng mối quan hệ bền vững với khách hàng"
          }
        }
      },
      "blogs": {
        "title": "Quản lý Blog",
        "subtitle": "Quản lý bài viết và tin tức",
        "addNew": "Thêm bài viết mới",
        "loading": "Đang tải bài viết...",
        "noBlogs": "Không tìm thấy bài viết nào",
        "noBlogsDescription": "Bắt đầu bằng cách tạo bài viết mới.",
        "search": {
          "title": "Tìm kiếm bài viết",
          "placeholder": "Tìm theo tiêu đề hoặc nội dung...",
          "button": "Tìm kiếm"
        },
        "filters": {
          "statusPlaceholder": "Tất cả trạng thái",
          "allStatus": "Tất cả trạng thái",
          "published": "Đã xuất bản",
          "draft": "Bản nháp"
        },
        "actions": {
          "edit": "Chỉnh sửa",
          "delete": "Xóa",
          "publish": "Xuất bản",
          "unpublish": "Hủy xuất bản",
          "deleteConfirm": "Bạn có chắc chắn muốn xóa bài viết này không?"
        },
        "pagination": {
          "previous": "Trước",
          "next": "Sau",
          "pageInfo": "Trang {{current}} trên {{total}}"
        },
        "listTitle": "Bài viết ({{count}})",
        "error": {
          "retry": "Thử lại"
        },
        "table": {
          "title": "Tiêu đề",
          "author": "Tác giả",
          "status": "Trạng thái",
          "category": "Danh mục",
          "date": "Ngày",
          "actions": "Hành động"
        }
      },
      "home": {
        "stats": {
          "users": "Người dùng",
          "jobs": "Việc làm",
          "applications": "Ứng tuyển",
          "success_rate": "Tỷ lệ thành công"
        },
        "hero": {
          "title": "Tìm kiếm công việc mơ ước của bạn",
          "subtitle": "Chúng tôi giúp bạn tìm kiếm và ứng tuyển các công việc phù hợp với kỹ năng và sở thích của bạn",
          "it_jobs": "Việc làm IT",
          "courses": "Khóa học",
          "companies": "Công ty"
        },
        "charts": {
          "title": "Thống kê thị trường việc làm",
          "subtitle": "Dữ liệu thực tế về nhu cầu tuyển dụng và xu hướng ngành nghề",
          "it_fields": "Việc làm theo lĩnh vực IT",
          "it_fields_desc": "Số lượng việc làm đang tuyển theo các lĩnh vực công nghệ thông tin",
          "locations": "Việc làm theo khu vực",
          "locations_desc": "Số lượng việc làm đang tuyển theo các thành phố lớn"
        },
        "provinces": {
          "title": "Tìm việc theo tỉnh thành",
          "subtitle": "Khám phá cơ hội việc làm tại các tỉnh thành phố trên cả nước",
          "upload_error": "Kích thước file không được vượt quá 2MB!",
          "upload_success": "Ảnh cho {{location}} đã được cập nhật!",
          "remove_success": "Ảnh cho {{location}} đã được xóa!",
          "locations_list": {
            "hn": "Hà Nội",
            "hcm": "TP.HCM",
            "dn": "Đà Nẵng",
            "hp": "Hải Phòng",
            "ct": "Cần Thơ",
            "bd": "Bình Dương",
            "dni": "Đồng Nai",
            "kh": "Khánh Hòa",
            "vt": "Bà Rịa - Vũng Tàu",
            "hy": "Hưng Yên"
          }
        },
        "process": {
          "title": "Bắt đầu trong 4 bước đơn giản",
          "subtitle": "Quy trình nhanh chóng và dễ dàng để tìm công việc mơ ước của bạn",
          "steps": {
            "search": "Tìm kiếm",
            "search_desc": "Nhập từ khóa tìm kiếm công việc",
            "detail": "Xem chi tiết",
            "detail_desc": "Xem thông tin chi tiết về công việc",
            "apply": "Ứng tuyển",
            "apply_desc": "Gửi hồ sơ ứng tuyển",
            "hire": "Nhận việc",
            "hire_desc": "Nhận thông tin về việc làm"
          }
        },
        "categories": {
          "title": "Các lĩnh vực công nghệ thông tin",
          "subtitle": "Chọn lĩnh vực công nghệ thông tin phù hợp với kỹ năng và sở thích của bạn",
          "frontend": {
            "title": "Frontend",
            "desc": "Phát triển giao diện người dùng"
          },
          "backend": {
            "title": "Backend",
            "desc": "Phát triển máy chủ"
          },
          "mobile": {
            "title": "Mobile",
            "desc": "Phát triển ứng dụng di động"
          },
          "data_science": {
            "title": "Data Science",
            "desc": "Phân tích dữ liệu"
          },
          "devops": {
            "title": "DevOps",
            "desc": "Quản lý triển khai"
          },
          "cyber_security": {
            "title": "Cyber Security",
            "desc": "Bảo mật mạng"
          },
          "cloud_computing": {
            "title": "Cloud Computing",
            "desc": "Tính toán đám mây"
          },
          "cloud_services": {
            "title": "Cloud Services",
            "desc": "Dịch vụ đám mây"
          }
        },
        "testimonials": {
          "title": "Đánh giá từ người dùng",
          "subtitle": "Những lời khen ngợi từ những người đã sử dụng dịch vụ của chúng tôi",
          "john_doe": {
            "quote": "Tôi rất hài lòng với dịch vụ tìm kiếm việc làm của bạn. Quá trình tìm kiếm nhanh chóng và dễ dàng, và tôi đã tìm thấy công việc mơ ước của mình rất nhanh.",
            "name": "John Doe",
            "role": "Frontend Developer"
          },
          "jane_smith": {
            "quote": "Dịch vụ của bạn rất tốt, tôi đã tìm thấy nhiều cơ hội việc làm phù hợp với kỹ năng của mình. Cảm ơn!",
            "name": "Jane Smith",
            "role": "Backend Developer"
          },
          "jack_wilson": {
            "quote": "Tôi rất hài lòng với dịch vụ của bạn. Quá trình ứng tuyển rất dễ dàng và tôi đã nhận được nhiều lời mời phỏng vấn.",
            "name": "Jack Wilson",
            "role": "Mobile Developer"
          }
        },
        "features": {
          "title": "Các tính năng nổi bật",
          "subtitle": "Những tính năng giúp bạn tìm kiếm và ứng tuyển công việc một cách dễ dàng và hiệu quả",
          "advanced_search": {
            "title": "Tìm kiếm nâng cao",
            "desc": "Tìm kiếm công việc theo nhiều tiêu chí khác nhau"
          },
          "job_filtering": {
            "title": "Lọc công việc",
            "desc": "Lọc công việc theo các tiêu chí cụ thể"
          },
          "online_apply": {
            "title": "Ứng tuyển trực tuyến",
            "desc": "Gửi hồ sơ ứng tuyển trực tuyến một cách dễ dàng"
          },
          "track_applications": {
            "title": "Theo dõi ứng tuyển",
            "desc": "Theo dõi trạng thái ứng tuyển của bạn"
          },
          "update_info": {
            "title": "Cập nhật thông tin",
            "desc": "Cập nhật thông tin cá nhân và kỹ năng của bạn"
          },
          "manage_profile": {
            "title": "Quản lý hồ sơ",
            "desc": "Quản lý và cập nhật hồ sơ ứng tuyển của bạn"
          },
          "upload_resume": {
            "title": "Tải lên hồ sơ",
            "desc": "Tải lên hồ sơ cá nhân và các tài liệu liên quan"
          },
          "job_recommendations": {
            "title": "Đề xuất công việc",
            "desc": "Nhận đề xuất công việc phù hợp với kỹ năng của bạn"
          }
        },
        "cta": {
          "title": "Sẵn sàng bắt đầu sự nghiệp mơ ước của bạn?",
          "subtitle": "Tham gia cùng hàng ngàn người dùng đã tìm được công việc phù hợp",
          "free_account": "Tạo tài khoản miễn phí",
          "explore_jobs": "Khám phá việc làm",
          "chat_community": "Chat Cộng Đồng"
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