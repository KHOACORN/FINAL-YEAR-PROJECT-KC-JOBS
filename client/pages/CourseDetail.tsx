import { useParams, Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Clock,
  Users,
  BookOpen,
  Star,
  Award,
  Video,
  FileText,
  CheckCircle,
  ArrowLeft,
  ShoppingCart,
  Heart,
  Share2,
  Play,
  Download,
  Loader2,
  AlertCircle,
  X,
} from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { coursesApi } from "@/lib/api";
import VideoPlayer from "@/components/ui/VideoPlayer";

// Mock data - Will be replaced with API call
const MOCK_COURSES = [
  {
    id: "1",
    title: "Lập trình React từ cơ bản đến nâng cao",
    instructor: {
      name: "Nguyễn Văn A",
      avatar: "https://ui-avatars.com/api/?name=NVA&background=4F46E5&color=fff",
      title: "Senior Frontend Developer",
      bio: "10+ năm kinh nghiệm giảng dạy và phát triển ứng dụng web",
    },
    duration: "10 tuần",
    level: "Trung cấp",
    students: 1250,
    price: 1200000,
    originalPrice: 2000000,
    image: "https://r2s.edu.vn/wp-content/uploads/2023/03/2.reactjs-la-gi-tai-sao-can-hoc-reactjs-online-1024x576.png",
    description: "Khóa học toàn diện về React, giúp bạn xây dựng các ứng dụng web hiện đại từ cơ bản đến nâng cao. Bạn sẽ học cách sử dụng React Hooks, Redux, Router và nhiều thư viện phổ biến khác.",
    tags: ["React", "JavaScript", "Frontend"],
    rating: 4.8,
    reviews: 324,
    lessons: 45,
    videos: 38,
    exercises: 20,
    language: "Tiếng Việt",
    certificate: true,
    lastUpdated: "Tháng 10, 2025",
    requirements: [
      "Kiến thức cơ bản về HTML, CSS",
      "Hiểu biết về JavaScript ES6+",
      "Máy tính có kết nối internet",
      "Kiến thức về REST APIs",
      "Hiểu biết về mobile development concepts",
      "Máy tính có cài đặt Android Studio/Xcode",
    ],
    whatYouLearn: [
      "Xây dựng ứng dụng React từ đầu",
      "Sử dụng React Hooks hiệu quả",
      "Quản lý state với Redux",
      "Tích hợp API và xử lý bất đồng bộ",
      "Tối ưu hiệu suất ứng dụng",
      "Testing và debugging",
    ],
    curriculum: [
      {
        title: "Phần 1: Giới thiệu về React",
        lessons: 8,
        duration: "2 giờ 30 phút",
        items: [
          { title: "React là gì?", duration: "15 phút", type: "video", videoId: "SqcY0GlETPk" },
          { title: "Cài đặt môi trường", duration: "20 phút", type: "video", videoId: "x4rFhThSX04" },
          { title: "JSX và Components", duration: "25 phút", type: "video", videoId: "CgkZ7MvWUAA" },
          { title: "Props và State", duration: "30 phút", type: "video", videoId: "RVFAyFWO4go" },
        ],
      },
      {
        title: "Phần 2: React Hooks",
        lessons: 12,
        duration: "4 giờ",
        items: [
          { title: "useState Hook", duration: "25 phút", type: "video", videoId: "3OqiKTyH4r0" },
          { title: "useEffect Hook", duration: "30 phút", type: "video", videoId: "Ke90Tje7VS0" },
          { title: "Custom Hooks", duration: "35 phút", type: "video", videoId: "I2Bgi0Qcdvc" },
        ],
      },
      {
        title: "Phần 3: Quản lý State với Redux",
        lessons: 10,
        duration: "3 giờ 30 phút",
        items: [
          { title: "Redux cơ bản", duration: "30 phút", type: "video", videoId: "N-xuqy6x1Bw" },
          { title: "Redux Toolkit", duration: "40 phút", type: "video", videoId: "I0-vBdh4sZ8" },
          { title: "Async với Redux Thunk", duration: "35 phút", type: "video", videoId: "cKZEgtQUxlU" },
        ],
      },
    ],
    instructor_courses: 12,
    instructor_students: 15000,
    instructor_rating: 4.9,
  },
  {
    id: "2",
    title: "Thiết kế UX/UI chuyên nghiệp",
    instructor: {
      name: "Trần Thị B",
      avatar: "https://ui-avatars.com/api/?name=TTB&background=10B981&color=fff",
      title: "Senior UX Designer",
      bio: "8 năm kinh nghiệm trong lĩnh vực thiết kế trải nghiệm người dùng",
    },
    duration: "8 tuần",
    level: "Cơ bản",
    students: 980,
    price: 1500000,
    originalPrice: 2500000,
    image: "https://ticketgo.vn/photos/2/62d51412b6453.jpg",
    description: "Khóa học giúp bạn nắm vững các nguyên lý thiết kế UX/UI, tạo ra sản phẩm số hấp dẫn và dễ sử dụng.",
    tags: ["UI Design", "UX", "Figma"],
    rating: 4.9,
    reviews: 276,
    lessons: 32,
    videos: 28,
    exercises: 15,
    language: "Tiếng Việt",
    certificate: true,
    lastUpdated: "Tháng 9, 2025",
    requirements: [
      "Máy tính có cài đặt Figma",
      "Đam mê thiết kế",
      "Tư duy sáng tạo",
    ],
    whatYouLearn: [
      "Nguyên lý thiết kế UX cơ bản",
      "Tạo wireframe và prototype",
      "Thiết kế giao diện người dùng đẹp mắt",
      "Nghiên cứu người dùng",
      "Kiểm thử khả năng sử dụng",
      "Thiết kế hệ thống thiết kế (Design System)",
    ],
    curriculum: [
      {
        title: "Phần 1: Cơ sở thiết kế UX",
        lessons: 6,
        duration: "2 giờ 5 phút",
        items: [
          { title: "Giới thiệu về UX", duration: "20 phút", type: "video", videoId: "ODpB9-MCa5s" },
          { title: "Nguyên lý thiết kế", duration: "8 phút", type: "video", videoId: "c9Wg6Cb_YlU" },
          { title: "Nghiên cứu người dùng", duration: "1 giờ 26 phút", type: "video", videoId: "cvm_ECH94x4" },
          { title: "Persona và Journey Map", duration: "8 phút", type: "video", videoId: "L4E1yupkISI" },
        ],
      },
      {
        title: "Phần 2: Thiết kế UI với Figma",
        lessons: 10,
        duration: "3 giờ 20 phút",
        items: [
          { title: "Giới thiệu Figma", duration: "20 phút", type: "video", videoId: "N-xuqy6x1Bw" },
          { title: "Layout và Grid", duration: "25 phút", type: "video", videoId: "cvm_ECH94x4" },
          { title: "Typography", duration: "20 phút", type: "video", videoId: "QeT7eydBrJ4" },
          { title: "Color và Spacing", duration: "25 phút", type: "video", videoId: "cf95Z7Ngg8k" },
          { title: "Components và Variants", duration: "30 phút", type: "video", videoId: "XjPUyGKRjZs" },
          { title: "Auto layout", duration: "20 phút", type: "video", videoId: "SpfO55NPhx8" },
        ],
      },
    ],
    instructor_courses: 8,
    instructor_students: 12000,
    instructor_rating: 4.8,
  },
  {
    id: "3",
    title: "Node.js và Express cho Backend",
    instructor: {
      name: "Lê Văn C",
      avatar: "https://ui-avatars.com/api/?name=LVC&background=EF4444&color=fff",
      title: "Backend Engineer",
      bio: "12 năm kinh nghiệm phát triển backend và kiến trúc hệ thống",
    },
    duration: "12 tuần",
    level: "Nâng cao",
    students: 750,
    price: 1800000,
    originalPrice: 3000000,
    image: "https://zendvn.com/images/coursesOffline/EbiQpQXPSI.jpeg",
    description: "Khóa học chuyên sâu về Node.js và Express, giúp bạn xây dựng RESTful API và backend mạnh mẽ.",
    tags: ["Node.js", "Express", "Backend"],
    rating: 4.7,
    reviews: 198,
    lessons: 50,
    videos: 45,
    exercises: 25,
    language: "Tiếng Việt",
    certificate: true,
    lastUpdated: "Tháng 8, 2025",
    requirements: [
      "Kiến thức JavaScript cơ bản",
      "Hiểu biết về HTTP và REST API",
      "Máy tính có cài đặt Node.js",
      "Kiến thức về version control (Git)",
      "Hiểu biết về scripting (Bash/Python)",
      "Máy tính có cài đặt Jenkins",
    ],
    whatYouLearn: [
      "Xây dựng RESTful API với Express",
      "Quản lý database với MongoDB",
      "Authentication và Authorization",
      "Testing và debugging backend",
      "Deployment và monitoring",
      "Microservices architecture",
    ],
    curriculum: [
      {
        title: "Phần 1: Node.js cơ bản",
        lessons: 8,
        duration: "2 giờ 15 phút",
        items: [
          { title: "Giới thiệu Node.js", duration: "20 phút", type: "video", videoId: "f2EqECiTBL8" },
          { title: "Module system", duration: "25 phút", type: "video", videoId: "V8ePZHOjRQo" },
          { title: "NPM và package management", duration: "20 phút", type: "video", videoId: "H9M02of22z4" },
          { title: "File system", duration: "25 phút", type: "video", videoId: "UYGLAyHA4pw" },
          { title: "Event loop", duration: "25 phút", type: "video", videoId: "lqLSNG_79lI" },
        ],
      },
      {
        title: "Phần 2: Express.js",
        lessons: 12,
        duration: "3 giờ 45 phút",
        items: [
          { title: "Giới thiệu Express", duration: "20 phút", type: "video", videoId: "SccSCuHhOw0" },
          { title: "Routing", duration: "30 phút", type: "video", videoId: "jivyItmsu18" },
          { title: "Middleware", duration: "25 phút", type: "video", videoId: "_GJKAs7A0_4" },
          { title: "RESTful API design", duration: "30 phút", type: "video", videoId: "ekRpc5YgVZU" },
          { title: "Error handling", duration: "20 phút", type: "video", videoId: "mGPj-pCGS2c" },
        ],
      },
    ],
    instructor_courses: 15,
    instructor_students: 18000,
    instructor_rating: 4.9,
  },
  {
    id: "4",
    title: "Phát triển ứng dụng di động với React Native",
    instructor: {
      name: "Phạm Thị D",
      avatar: "https://ui-avatars.com/api/?name=PTD&background=F59E0B&color=fff",
      title: "Mobile Developer",
      bio: "7 năm kinh nghiệm phát triển ứng dụng di động đa nền tảng",
    },
    duration: "10 tuần",
    level: "Trung cấp",
    students: 820,
    price: 1600000,
    originalPrice: 2600000,
    image: "https://online.unicode.vn/storage/images/la%CC%A3%CC%82p%20tri%CC%80nh%20app%20mobile.png",
    description: "Học cách xây dựng ứng dụng di động đa nền tảng với React Native.",
    tags: ["React Native", "Mobile", "JavaScript"],
    rating: 4.6,
    reviews: 156,
    lessons: 12,
    videos: 12,
    exercises: 16,
    language: "Tiếng Việt",
    certificate: true,
    lastUpdated: "Tháng 11, 2025",
    requirements: [
      "Kiến thức cơ bản về JavaScript",
      "Hiểu biết về React cơ bản",
      "Máy tính có cài đặt Node.js",
    ],
    whatYouLearn: [
      "Xây dựng ứng dụng di động với React Native",
      "Navigation và quản lý trạng thái",
      "Tương tác với API",
      "Deploy ứng dụng lên App Store và Google Play",
      "Tối ưu hiệu suất ứng dụng mobile",
      "Testing và debugging",
      "State management với Context API và Redux",
      "Platform-specific code implementation",
      "Async storage và data persistence",
      "Event handling và user interactions",
      "UI components và styling",
      "Debugging techniques",
    ],
    curriculum: [
      {
        title: "Phần 1: React Native cơ bản",
        lessons: 6,
        duration: "2 giờ 15 phút",
        items: [
          { title: "Giới thiệu React Native", duration: "20 phút", type: "video", videoId: "0-S5a0eXPoc" },
          { title: "Components và Styling", duration: "25 phút", type: "video", videoId: "J2j1yk-34OY" },
          { title: "Flexbox layout", duration: "30 phút", type: "video", videoId: "wAMTxMWPvAk" },
          { title: "State và Props", duration: "25 phút", type: "video", videoId: "BBgSB2bLy60" },
          { title: "Handling Events", duration: "20 phút", type: "video", videoId: "wABfSKNYVtw" },
          { title: "Platform Specific Code", duration: "15 phút", type: "video", videoId: "1iAxA7z5r8k" },
        ],
      },
      {
        title: "Phần 2: Navigation và State Management",
        lessons: 6,
        duration: "3 giờ 20 phút",
        items: [
          { title: "React Navigation", duration: "30 phút", type: "video", videoId: "XoumiwHbKDg" },
          { title: "Context API", duration: "25 phút", type: "video", videoId: "Ky43ve3b9Ss" },
          { title: "Redux với React Native", duration: "35 phút", type: "video", videoId: "5yEG6GhoJBs" },
          { title: "Async Storage", duration: "20 phút", type: "video", videoId: "PRGHWgTydyQ" },
          { title: "API Integration", duration: "30 phút", type: "video", videoId: "kXVJYXd3C8k" },
          { title: "Debugging", duration: "20 phút", type: "video", videoId: "BayDYRigP5I" },
        ],
      },
    ],
    instructor_courses: 6,
    instructor_students: 8200,
    instructor_rating: 4.6,
  },
  {
    id: "5",
    title: "DevOps và CI/CD cho nhà phát triển",
    instructor: {
      name: "Hoàng Văn E",
      avatar: "https://ui-avatars.com/api/?name=HVE&background=8B5CF6&color=fff",
      title: "DevOps Engineer",
      bio: "9 năm kinh nghiệm trong lĩnh vực DevOps và tự động hóa",
    },
    duration: "8 tuần",
    level: "Nâng cao",
    students: 560,
    price: 2000000,
    originalPrice: 3200000,
    image: "https://khoahochatde.com/wp-content/uploads/2025/01/devops-for-backend-developer.webp",
    description: "Tìm hiểu về DevOps và thiết lập quy trình CI/CD cho dự án của bạn.",
    tags: ["DevOps", "Docker", "CI/CD"],
    rating: 4.5,
    reviews: 134,
    lessons: 12,
    videos: 12,
    exercises: 14,
    language: "Tiếng Việt",
    certificate: true,
    lastUpdated: "Tháng 11, 2025",
    requirements: [
      "Kiến thức cơ bản về Linux",
      "Hiểu biết về networking",
      "Máy tính có cài đặt Docker",
      "Kiến thức về version control (Git)",
      "Hiểu biết về scripting (Bash/Python)",
      "Máy tính có cài đặt Jenkins",
    ],
    whatYouLearn: [
      "Thiết lập pipeline CI/CD",
      "Containerization với Docker",
      "Orchestration với Kubernetes",
      "Monitoring và logging",
      "Infrastructure as Code",
      "Security trong DevOps",
      "Docker networking và volumes",
      "Automated testing in CI/CD",
      "Deployment strategies",
      "System monitoring and alerting",
      "Docker security best practices",
      "Jenkins and GitHub Actions integration",
    ],
    curriculum: [
      {
        title: "Phần 1: Docker và Containerization",
        lessons: 6,
        duration: "2 giờ",
        items: [
          { title: "Giới thiệu Docker", duration: "20 phút", type: "video", videoId: "eGz9DS-aIeY" },
          { title: "Dockerfile và Images", duration: "25 phút", type: "video", videoId: "SnSH8Ht3MIc" },
          { title: "Docker Compose", duration: "30 phút", type: "video", videoId: "vQmk9moF8vw" },
          { title: "Docker Networking", duration: "25 phút", type: "video", videoId: "bKFMS5C4CG0" },
          { title: "Docker Volumes", duration: "20 phút", type: "video", videoId: "dpVaSUamHto" },
          { title: "Docker Security", duration: "53 phút", type: "video", videoId: "KINjI1tlo2w" },
        ],
      },
      {
        title: "Phần 2: CI/CD Pipeline",
        lessons: 6,
        duration: "3 giờ",
        items: [
          { title: "Giới thiệu CI/CD", duration: "20 phút", type: "video", videoId: "z7nLsJvEyMY" },
          { title: "GitHub Actions", duration: "30 phút", type: "video", videoId: "R8_veQiYBjI" },
          { title: "Jenkins cơ bản", duration: "2 giờ 56 phút", type: "video", videoId: "FX322RVNGj4" },
          { title: "Testing Automation", duration: "25 phút", type: "video", videoId: "ptjmtckAIno" },
          { title: "Deployment Strategies", duration: "30 phút", type: "video", videoId: "lFfqBxZf-6c" },
          { title: "Monitoring", duration: "66 phút", type: "video", videoId: "M4CXOocovZ4" },
        ],
      },
    ],
    instructor_courses: 9,
    instructor_students: 7500,
    instructor_rating: 4.7,
  },
  {
    id: "6",
    title: "Python cho Khoa học Dữ liệu",
    instructor: {
      name: "Nguyễn Thị F",
      avatar: "https://ui-avatars.com/api/?name=NTF&background=10B981&color=fff",
      title: "Data Scientist",
      bio: "8 năm kinh nghiệm trong lĩnh vực khoa học dữ liệu và machine learning",
    },
    duration: "12 tuần",
    level: "Trung cấp",
    students: 1100,
    price: 1700000,
    originalPrice: 2800000,
    image: "https://cdn.mcivietnam.com/nhanvien/media/post/uploads/2021/08/B%E1%BA%A3n-sao-c%E1%BB%A7a-IT-Business-analyst-min.png",
    description: "Khóa học Python chuyên sâu cho phân tích dữ liệu và machine learning.",
    tags: ["Python", "Data Science", "Machine Learning"],
    rating: 4.8,
    reviews: 210,
    lessons: 12,
    videos: 12,
    exercises: 22,
    language: "Tiếng Việt",
    certificate: true,
    lastUpdated: "Tháng 11, 2025",
    requirements: [
      "Kiến thức cơ bản về lập trình",
      "Toán học cơ bản",
      "Máy tính có cài đặt Python",
      "Kiến thức về statistics",
      "Hiểu biết về data structures",
      "Máy tính có cài đặt Jupyter Notebook",
    ],
    whatYouLearn: [
      "Phân tích dữ liệu với Pandas và NumPy",
      "Visualization với Matplotlib và Seaborn",
      "Machine Learning với Scikit-learn",
      "Deep Learning với TensorFlow",
      "Xử lý dữ liệu lớn",
      "Deploy model ML",
      "Data preprocessing and cleaning",
      "Statistical analysis techniques",
      "Data visualization best practices",
      "Clustering and neural networks",
      "Model evaluation and validation",
      "Feature engineering",
    ],
    curriculum: [
      {
        title: "Phần 1: Python cho Data Science",
        lessons: 6,
        duration: "2 giờ 45 phút",
        items: [
          { title: "NumPy cơ bản", duration: "1 giờ 25 phút", type: "video", videoId: "1qz7qUM6yUI" },
          { title: "Pandas cho xử lý dữ liệu", duration: "35 phút", type: "video", videoId: "vmEHCJofslg" },
          { title: "Data cleaning", duration: "38 phút", type: "video", videoId: "bDhvCp3_lYw" },
          { title: "Data Visualization", duration: "30 phút", type: "video", videoId: "DAQNHzOcO5A" },
          { title: "Statistical Analysis", duration: "9 giờ", type: "video", videoId: "GPVsHOlRBBI" },
          { title: "Data Preprocessing", duration: "20 phút", type: "video", videoId: "GP-2634exqA" },
        ],
      },
      {
        title: "Phần 2: Machine Learning",
        lessons: 6,
        duration: "3 giờ 30 phút",
        items: [
          { title: "Giới thiệu ML", duration: "20 phút", type: "video", videoId: "0B5eIE_1vpU" },
          { title: "Linear Regression", duration: "18 phút", type: "video", videoId: "R15LjD8aCzc" },
          { title: "Classification", duration: "35 phút", type: "video", videoId: "eOu-h_XxjHQ" },
          { title: "Clustering", duration: "25 phút", type: "video", videoId: "EItlUEPCIzM" },
          { title: "Neural Networks", duration: "35 phút", type: "video", videoId: "pauPCy_s0Ok" },
          { title: "Model Evaluation", duration: "25 phút", type: "video", videoId: "7eh4d6sabA0" },
        ],
      },
    ],
    instructor_courses: 8,
    instructor_students: 12500,
    instructor_rating: 4.8,
  },
  {
    id: "7",
    title: "AWS Cloud Practitioner",
    instructor: {
      name: "Trần Văn G",
      avatar: "https://ui-avatars.com/api/?name=TVG&background=3B82F6&color=fff",
      title: "Cloud Solutions Architect",
      bio: "10 năm kinh nghiệm trong lĩnh vực cloud computing và hạ tầng",
    },
    duration: "6 tuần",
    level: "Cơ bản",
    students: 920,
    price: 1300000,
    originalPrice: 2200000,
    image: "https://trainocate.com.vn/upload/images/banner/top-5-khoa-hoc-aws-quan-trong-ma-ban-nen-theo-hoc.jpg",
    description: "Chứng chỉ AWS Cloud Practitioner - Bước đầu tiên vào thế giới cloud computing.",
    tags: ["AWS", "Cloud", "DevOps"],
    rating: 4.7,
    reviews: 187,
    lessons: 28,
    videos: 25,
    exercises: 12,
    language: "Tiếng Việt",
    certificate: true,
    lastUpdated: "Tháng 7, 2025",
    requirements: [
      "Kiến thức cơ bản về IT",
      "Máy tính có kết nối internet",
    ],
    whatYouLearn: [
      "Kiến thức nền tảng về AWS Cloud",
      "Các dịch vụ chính của AWS",
      "Bảo mật và compliance trên AWS",
      "Giá cả và hỗ trợ của AWS",
      "Chuẩn bị cho chứng chỉ AWS Cloud Practitioner",
    ],
    curriculum: [
      {
        title: "Phần 1: Giới thiệu AWS Cloud",
        lessons: 6,
        duration: "1 giờ 30 phút",
        items: [
          { title: "Tổng quan về Cloud Computing", duration: "20 phút", type: "video", videoId: "NhDYbskXRgc" },
          { title: "Giới thiệu AWS", duration: "25 phút", type: "video", videoId: "SpfO55NPhx8" },
          { title: "Các mô hình dịch vụ cloud", duration: "25 phút", type: "video", videoId: "XjPUyGKRjZs" },
        ],
      },
      {
        title: "Phần 2: Các dịch vụ chính của AWS",
        lessons: 10,
        duration: "2 giờ 45 phút",
        items: [
          { title: "Amazon EC2", duration: "25 phút", type: "video", videoId: "K3bclpu1kus" },
          { title: "Amazon S3", duration: "2 giờ", type: "video", videoId: "A2N9OIun9dU" },
          { title: "Amazon RDS", duration: "25 phút", type: "video", videoId: "SOTamWNgDKc" },
          { title: "Networking và Content Delivery", duration: "2 giờgiờ", type: "video", videoId: "ilTopqGfCMk" },
          { title: "Security và Identity", duration: "25 phút", type: "video", videoId: "DWRcRECw8-A" },
        ],
      },
    ],
    instructor_courses: 10,
    instructor_students: 11000,
    instructor_rating: 4.8,
  },
  {
    id: "8",
    title: "Angular từ cơ bản đến nâng cao",
    instructor: {
      name: "Lê Thị H",
      avatar: "https://ui-avatars.com/api/?name=LTH&background=EC4899&color=fff",
      title: "Frontend Developer",
      bio: "8 năm kinh nghiệm phát triển ứng dụng web với Angular",
    },
    duration: "10 tuần",
    level: "Trung cấp",
    students: 780,
    price: 1400000,
    originalPrice: 2400000,
    image: "https://tothost.vn/wp-content/uploads/2023/12/Angular-1024x577.png",
    description: "Khóa học toàn diện về Angular framework cho phát triển ứng dụng web.",
    tags: ["Angular", "TypeScript", "Frontend"],
    rating: 4.6,
    reviews: 165,
    lessons: 42,
    videos: 36,
    exercises: 18,
    language: "Tiếng Việt",
    certificate: true,
    lastUpdated: "Tháng 6, 2025",
    requirements: [
      "Kiến thức cơ bản về HTML, CSS, JavaScript",
      "Máy tính có cài đặt Node.js",
    ],
    whatYouLearn: [
      "Xây dựng ứng dụng Angular từ đầu",
      "Sử dụng TypeScript hiệu quả",
      "Quản lý state với RxJS",
      "Routing và Navigation",
      "Testing và debugging",
      "Deployment ứng dụng Angular",
    ],
    curriculum: [
      {
        title: "Phần 1: Angular cơ bản",
        lessons: 8,
        duration: "2 giờ 15 phút",
        items: [
          { title: "Giới thiệu Angular", duration: "20 phút", type: "video", videoId: "htPYk6QxacQ" },
          { title: "Components và Templates", duration: "30 phút", type: "video", videoId: "jUml0EyBUrY" },
          { title: "Directives và Pipes", duration: "25 phút", type: "video", videoId: "5BEApOqCKNI" },
        ],
      },
      {
        title: "Phần 2: Angular nâng cao",
        lessons: 12,
        duration: "3 giờ 30 phút",
        items: [
          { title: "Services và Dependency Injection", duration: "25 phút", type: "video", videoId: "-jRxG84AzCI" },
          { title: "RxJS và Observables", duration: "30 phút", type: "video", videoId: "Tux1nhBPl_w" },
          { title: "Routing", duration: "25 phút", type: "video", videoId: "BUDQTd1DQAg" },
          { title: "Forms và Validation", duration: "30 phút", type: "video", videoId: "iTjafzvkoV4" },
        ],
      },
    ],
    instructor_courses: 7,
    instructor_students: 9500,
    instructor_rating: 4.7,
  },
];

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isFavorite, setIsFavorite] = useState(false);
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enrollmentData, setEnrollmentData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [selectedVideo, setSelectedVideo] = useState<{videoId: string, title: string} | null>(null);

  // Get course by ID - Replace with actual API call
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setLoading(true);
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Find course in mock data
        const foundCourse = MOCK_COURSES.find((c) => c.id === id) || MOCK_COURSES[0];
        setCourse(foundCourse);
        
        if (!foundCourse) {
          setError(t('courses.no_results', 'Course not found'));
        }
      } catch (err) {
        setError(t('admin.dashboard.error.title', 'Error loading course information'));
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [id]);

  const discount = course ? Math.round(((course.originalPrice - course.price) / course.originalPrice) * 100) : 0;

  const handleFavorite = () => {
    setIsFavorite(!isFavorite);
    toast.success(isFavorite ? t('course.removed_from_favorites', 'Removed from favorites') : t('course.added_to_favorites', 'Added to favorites'));
  };

  const handleShare = async () => {
    if (!course) return;
    
    const shareData = {
      title: course.title,
      text: course.description,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        // Fallback for browsers that don't support Web Share API
        await navigator.clipboard.writeText(window.location.href);
        toast.success(t('course.link_copied', 'Link copied to clipboard!'));
      }
    } catch (err) {
      console.error('Error sharing:', err);
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(window.location.href);
        toast.success(t('course.link_copied', 'Link copied to clipboard!'));
      } catch (copyErr) {
        console.error('Error copying to clipboard:', copyErr);
        toast.error(t('course.share_error', 'Unable to share course'));
      }
    }
  };

  const handlePlayVideo = (videoId: string, title: string) => {
    setSelectedVideo({ videoId, title });
  };

  const handleEnroll = () => {
    // Here you would typically make an API call to enroll the user
    toast.success(t('course.review_submitted', 'Your review has been submitted successfully!'));
    console.log("Enrollment data:", enrollmentData);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">{t('admin.dashboard.error.title', 'Error occurred')}</h2>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={() => navigate("/courses")}>{t('courses.view_all', 'Quay lại danh sách khóa học')}</Button>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">{t('courses.no_results', 'Course not found')}</h2>
          <p className="text-muted-foreground mb-4">{t('courses.no_results', 'Khóa học bạn tìm kiếm không tồn tại hoặc đã bị xóa.')}</p>
          <Button onClick={() => navigate("/courses")}>{t('courses.view_all', 'Quay lại danh sách khóa học')}</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-background border-b">
        <div className="container py-8">
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button variant="ghost" asChild className="mb-4">
              <Link to="/courses">
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t('courses.view_all', 'Quay lại danh sách')}
              </Link>
            </Button>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Course Info */}
            <motion.div
              className="lg:col-span-2 space-y-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
              >
                <Badge className="w-fit bg-gradient-to-r from-primary to-secondary text-white shadow-lg">
                  {course.level}
                </Badge>
              </motion.div>
              <motion.h1 
                className="text-4xl font-bold leading-tight bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                {course.title}
              </motion.h1>
              <motion.p 
                className="text-lg text-muted-foreground"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                {course.description}
              </motion.p>

              <motion.div 
                className="flex items-center gap-4 flex-wrap"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                <div className="flex items-center gap-2 bg-yellow-50 dark:bg-yellow-900/20 px-3 py-1 rounded-full">
                  <div className="flex items-center text-amber-500">
                    <Star className="h-5 w-5 fill-current" />
                    <span className="font-semibold ml-1">{course.rating}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">({course.reviews} {t('course.reviews', 'reviews')})</span>
                </div>
                <Separator orientation="vertical" className="h-6" />
                <div className="flex items-center gap-2 text-sm">
                  <Users className="h-4 w-4 text-primary" />
                  <span className="font-medium">{course.students.toLocaleString()} {t('courses.students', 'students')}</span>
                </div>
                <Separator orientation="vertical" className="h-6" />
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-primary" />
                  <span className="font-medium">{course.duration}</span>
                </div>
              </motion.div>

              <motion.div 
                className="flex items-center gap-3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }}
              >
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Avatar className="h-12 w-12 border-2 border-primary shadow-lg">
                    <AvatarImage src={course.instructor.avatar} />
                    <AvatarFallback className="bg-gradient-to-r from-primary to-secondary text-white">
                      {course.instructor.name[0]}
                    </AvatarFallback>
                  </Avatar>
                </motion.div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('course.instructor', 'Instructor')}</p>
                  <p className="font-semibold">{course.instructor.name}</p>
                </div>
              </motion.div>
            </motion.div>

            {/* Purchase Card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              whileHover={{ y: -10 }}
              className="transition-all duration-300"
            >
              <Card className="sticky top-24 shadow-xl border-0 bg-gradient-to-br from-white to-muted/30 dark:from-background dark:to-muted/10 rounded-2xl overflow-hidden">
                {selectedVideo ? (
                  <>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                          {t('course.playing', 'Playing')}: {selectedVideo.title}
                        </CardTitle>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setSelectedVideo(null)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="p-0">
                      <VideoPlayer 
                        videoId={selectedVideo.videoId} 
                        title={selectedVideo.title}
                        className="rounded-b-lg"
                      />
                    </CardContent>
                  </>
                ) : (
                  <>
                    <div className="aspect-video bg-gradient-to-r from-primary/20 to-secondary/20 relative overflow-hidden">
                      <img
                        src={course.image}
                        alt={course.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <motion.div
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <Button 
                            size="lg" 
                            variant="secondary" 
                            className="rounded-full h-16 w-16 bg-white/90 hover:bg-white shadow-2xl"
                            onClick={() => handlePlayVideo(
                              course?.curriculum?.[0]?.items?.[0]?.videoId || 'SqcY0GlETPk', 
                              course?.curriculum?.[0]?.items?.[0]?.title || 'Giới thiệu khóa học'
                            )}
                          >
                            <Play className="h-8 w-8 text-primary" />
                          </Button>
                        </motion.div>
                      </div>
                      <div className="absolute top-4 right-4">
                        <motion.div
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <Badge variant="destructive" className="px-3 py-1 text-sm font-bold animate-pulse">
                            {discount}% OFF
                          </Badge>
                        </motion.div>
                      </div>
                    </div>
                    <CardContent className="p-6 space-y-4">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                            {course.price.toLocaleString()} VND
                          </span>
                          {discount > 0 && (
                            <>
                              <span className="text-lg text-muted-foreground line-through">
                                {course.originalPrice.toLocaleString()}
                              </span>
                            </>
                          )}
                        </div>
                        <motion.p 
                          className="text-sm text-destructive font-medium mt-1"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 1 }}
                        >
                          {t('course.discount_ends', 'Discount ends in 2 days!')}
                        </motion.p>
                      </div>

                      <Separator />

                      <div className="space-y-2">
                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Button className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white shadow-lg">
                            <ShoppingCart className="h-5 w-5 mr-2" />
{t('course.buy_now', 'Buy Now')}
                          </Button>
                        </motion.div>
                        <div className="grid grid-cols-2 gap-2">
                          <motion.div
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <Button 
                              variant="outline" 
                              className="w-full border-primary/30 hover:bg-primary/10"
                              onClick={handleFavorite}
                            >
                              <Heart className={`h-4 w-4 mr-2 ${isFavorite ? 'fill-primary text-primary' : ''}`} />
{t('course.favorite', 'Favorite')}
                            </Button>
                          </motion.div>
                          <motion.div
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <Button 
                              variant="outline" 
                              className="w-full border-primary/30 hover:bg-primary/10"
                              onClick={handleShare}
                            >
                              <Share2 className="h-4 w-4 mr-2" />
{t('course.share', 'Share')}
                            </Button>
                          </motion.div>
                        </div>
                      </div>

                      <Separator />

                      <div className="space-y-3 text-sm">
                        <h4 className="font-semibold">{t('course.includes', 'Course includes:')}</h4>
                        <div className="space-y-2">
                          <motion.div 
                            className="flex items-center gap-2"
                            whileHover={{ x: 5 }}
                          >
                            <Video className="h-4 w-4 text-primary" />
                            <span>{course.videos} {t('course.videos', 'lecture videos')}</span>
                          </motion.div>
                          <motion.div 
                            className="flex items-center gap-2"
                            whileHover={{ x: 5 }}
                          >
                            <FileText className="h-4 w-4 text-primary" />
                            <span>{course.exercises} {t('course.exercises', 'practice exercises')}</span>
                          </motion.div>
                          <motion.div 
                            className="flex items-center gap-2"
                            whileHover={{ x: 5 }}
                          >
                            <Download className="h-4 w-4 text-primary" />
                            <span>{t('course.downloadable_materials', 'Downloadable materials')}</span>
                          </motion.div>
                          {course.certificate && (
                            <motion.div 
                              className="flex items-center gap-2"
                              whileHover={{ x: 5 }}
                            >
                              <Award className="h-4 w-4 text-primary" />
                              <span>{t('course.completion_certificate', 'Completion certificate')}</span>
                            </motion.div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </>
                )}
              </Card>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Tabs defaultValue="overview" className="space-y-6">
                <TabsList className="grid w-full grid-cols-4 bg-gradient-to-r from-primary/10 to-secondary/10 p-1 rounded-xl">
                  <TabsTrigger value="overview" className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg">
{t('course.overview', 'Overview')}
                  </TabsTrigger>
                  <TabsTrigger value="curriculum" className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg">
{t('course.content', 'Content')}
                  </TabsTrigger>
                  <TabsTrigger value="instructor" className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg">
{t('course.instructor_tab', 'Instructor')}
                  </TabsTrigger>
                  <TabsTrigger value="reviews" className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg">
                    Đánh giá
                  </TabsTrigger>
                </TabsList>

                {/* Overview Tab */}
                <TabsContent value="overview" className="space-y-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                  >
                    <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-muted/30 dark:from-background dark:to-muted/10 rounded-2xl">
                      <CardHeader>
                        <CardTitle className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                          {t('course.what_youll_learn', 'What you\'ll learn')}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {course.whatYouLearn.map((item: string, index: number) => (
                            <motion.div 
                              key={index} 
                              className="flex items-start gap-2 p-3 rounded-lg hover:bg-primary/5 transition-colors"
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.3, delay: index * 0.1 }}
                              whileHover={{ x: 10 }}
                            >
                              <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                                <CheckCircle className="h-4 w-4 text-primary" />
                              </div>
                              <span className="text-sm">{item}</span>
                            </motion.div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                  >
                    <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-muted/30 dark:from-background dark:to-muted/10 rounded-2xl">
                      <CardHeader>
                        <CardTitle className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                          {t('course.requirements', 'Requirements')}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {course.requirements.map((req: string, index: number) => (
                            <motion.li 
                              key={index} 
                              className="text-sm flex items-start gap-2"
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.3, delay: index * 0.1 }}
                            >
                              <span className="h-2 w-2 rounded-full bg-primary flex-shrink-0 mt-2 block" />
                              {req}
                            </motion.li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                  >
                    <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-muted/30 dark:from-background dark:to-muted/10 rounded-2xl">
                      <CardHeader>
                        <CardTitle className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                          {t('admin.courses.title', 'Thông tin khóa học')}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="grid grid-cols-2 gap-4">
                        {[
                          { label: t('admin.courses.form.level', 'Cấp độ'), value: course.level },
                          { label: t('admin.courses.form.duration', 'Thời lượng'), value: course.duration },
                          { label: t('course.react.title', 'Bài học'), value: `${course.lessons} ${t('course.level.beginner', 'bài')}` },
                          { label: t('job.industry', 'Ngôn ngữ'), value: course.language },
                          { label: t('company_detail.founded', 'Cập nhật'), value: course.lastUpdated },
                          { label: t('admin.courses.form.featured', 'Chứng chỉ'), value: course.certificate ? t('candidates.apply', 'Có') : t('auth.noAccount', 'Không') },
                        ].map((item, index) => (
                          <motion.div 
                            key={index}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: index * 0.1 }}
                            whileHover={{ scale: 1.05 }}
                            className="p-3 rounded-lg bg-primary/5"
                          >
                            <p className="text-sm text-muted-foreground">{item.label}</p>
                            <p className="font-semibold">{item.value}</p>
                          </motion.div>
                        ))}
                      </CardContent>
                    </Card>
                  </motion.div>
                </TabsContent>

                {/* Curriculum Tab */}
                <TabsContent value="curriculum" className="space-y-4">
                  {selectedVideo && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mb-6"
                    >
                      <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-muted/30 dark:from-background dark:to-muted/10 rounded-2xl overflow-hidden">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                              {t('course.popup.expand', 'Đang phát')}: {selectedVideo.title}
                            </CardTitle>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => setSelectedVideo(null)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent className="p-0">
                          <VideoPlayer 
                            videoId={selectedVideo.videoId} 
                            title={selectedVideo.title}
                            className="rounded-b-lg"
                          />
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}
                  
                  {course.curriculum.map((section: any, index: number) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                    >
                      <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-muted/30 dark:from-background dark:to-muted/10 rounded-2xl">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <div>
                              <CardTitle className="text-lg bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                                {section.title}
                              </CardTitle>
                              <CardDescription>
                                {section.lessons} {t('course.level.beginner', 'bài học')} • {section.duration}
                              </CardDescription>
                            </div>
                            <motion.div
                              whileHover={{ rotate: 180 }}
                              transition={{ duration: 0.3 }}
                            >
                              <Award className="h-6 w-6 text-primary" />
                            </motion.div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            {section.items.map((item: any, itemIndex: number) => (
                              <motion.div
                                key={itemIndex}
                                className="flex items-center justify-between p-3 rounded-lg hover:bg-primary/5 transition-colors cursor-pointer"
                                onClick={() => item.type === "video" && handlePlayVideo(item.videoId, item.title)}
                                whileHover={{ backgroundColor: "rgba(var(--primary) / 0.1)", x: 5 }}
                                whileTap={{ scale: 0.98 }}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3, delay: itemIndex * 0.05 }}
                              >
                                <div className="flex items-center gap-3">
                                  <motion.div
                                    whileHover={{ scale: 1.2, rotate: 360 }}
                                    transition={{ duration: 0.3 }}
                                    className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center"
                                  >
                                    {item.type === "video" ? (
                                      <Play className="h-4 w-4 text-primary" />
                                    ) : (
                                      <FileText className="h-4 w-4 text-primary" />
                                    )}
                                  </motion.div>
                                  <span className="text-sm">{item.title}</span>
                                </div>
                                <span className="text-sm text-muted-foreground">{item.duration}</span>
                              </motion.div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </TabsContent>

                {/* Instructor Tab */}
                <TabsContent value="instructor">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                  >
                    <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-muted/30 dark:from-background dark:to-muted/10 rounded-2xl">
                      <CardHeader>
                        <div className="flex items-start gap-4">
                          <motion.div
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <Avatar className="h-20 w-20 border-4 border-primary/20 shadow-xl">
                              <AvatarImage src={course.instructor.avatar} />
                              <AvatarFallback className="text-2xl bg-gradient-to-r from-primary to-secondary text-white">
                                {course.instructor.name[0]}
                              </AvatarFallback>
                            </Avatar>
                          </motion.div>
                          <div className="flex-1">
                            <CardTitle className="text-2xl mb-1 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                              {course.instructor.name}
                            </CardTitle>
                            <CardDescription className="text-base">
                              {course.instructor.title}
                            </CardDescription>
                            <div className="flex items-center gap-1 mt-2 text-amber-500">
                              <Star className="h-4 w-4 fill-current" />
                              <span className="font-semibold text-sm">
                                {course.instructor_rating} {t('admin.courses.form.rating', 'Đánh giá giảng viên')}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <p className="text-muted-foreground">{course.instructor.bio}</p>

                        <div className="grid grid-cols-3 gap-4">
                          {[
                            { label: t('admin.courses.form.rating', 'Đánh giá'), value: course.instructor_rating },
                            { label: t('admin.courses.form.students', 'Học viên'), value: course.instructor_students.toLocaleString() },
                            { label: t('admin.courses.table.title', 'Khóa học'), value: course.instructor_courses },
                          ].map((item, index) => (
                            <motion.div 
                              key={index}
                              className="text-center p-4 rounded-lg bg-primary/5"
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.3, delay: index * 0.1 }}
                            >
                              <p className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                                {item.value}
                              </p>
                              <p className="text-sm text-muted-foreground">{item.label}</p>
                            </motion.div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </TabsContent>

                {/* Reviews Tab */}
                <TabsContent value="reviews">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                  >
                    <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-muted/30 dark:from-background dark:to-muted/10 rounded-2xl">
                      <CardHeader>
                        <CardTitle className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                          {t('course.reviews_from_students', 'Đánh giá từ học viên')}
                        </CardTitle>
                        <div className="flex items-center gap-6 mt-4">
                          <motion.div 
                            className="text-center"
                            whileHover={{ scale: 1.1 }}
                          >
                            <div className="text-5xl font-bold bg-gradient-to-r from-amber-500 to-amber-600 bg-clip-text text-transparent">
                              {course.rating}
                            </div>
                            <div className="flex items-center justify-center gap-1 mt-2 text-amber-500">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} className="h-5 w-5 fill-current" />
                              ))}
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              {course.reviews} {t('course.reviews', 'đánh giá')}
                            </p>
                          </motion.div>
                          <div className="flex-1 space-y-2">
                            {[5, 4, 3, 2, 1].map((stars) => (
                              <motion.div 
                                key={stars} 
                                className="flex items-center gap-2"
                                whileHover={{ x: 5 }}
                              >
                                <span className="text-sm w-12">{stars} {t('course.stars', 'sao')}</span>
                                <Progress value={stars === 5 ? 80 : stars === 4 ? 15 : 5} className="flex-1" />
                                <span className="text-sm text-muted-foreground w-12 text-right">
                                  {stars === 5 ? "80%" : stars === 4 ? "15%" : "5%"}
                                </span>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-6">
                          <div className="border-t pt-6">
                            <h3 className="text-lg font-semibold mb-4">{t('course.leave_your_review', 'Leave your review')}</h3>
                            <div className="space-y-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <label htmlFor="name" className="block text-sm font-medium mb-1">
                                    {t('course.full_name', 'Full name')}
                                  </label>
                                  <Input
                                    id="name"
                                    value={enrollmentData.name}
                                    onChange={(e) => setEnrollmentData({...enrollmentData, name: e.target.value})}
                                    placeholder={t('course.full_name_placeholder', 'Nhập họ và tên')}
                                  />
                                </div>
                                <div>
                                  <label htmlFor="email" className="block text-sm font-medium mb-1">
                                    {t('course.email', 'Email')}
                                  </label>
                                  <Input
                                    id="email"
                                    type="email"
                                    value={enrollmentData.email}
                                    onChange={(e) => setEnrollmentData({...enrollmentData, email: e.target.value})}
                                    placeholder={t('course.email_placeholder', 'Nhập email')}
                                  />
                                </div>
                              </div>
                              <div>
                                <label htmlFor="phone" className="block text-sm font-medium mb-1">
                                  {t('course.phone', 'Phone number')}
                                </label>
                                <Input
                                  id="phone"
                                  value={enrollmentData.phone}
                                  onChange={(e) => setEnrollmentData({...enrollmentData, phone: e.target.value})}
                                  placeholder={t('course.phone_placeholder', 'Nhập số điện thoại')}
                                />
                              </div>
                              <div>
                                <label htmlFor="message" className="block text-sm font-medium mb-1">
                                  {t('course.review', 'Review')}
                                </label>
                                <Textarea
                                  id="message"
                                  value={enrollmentData.message}
                                  onChange={(e) => setEnrollmentData({...enrollmentData, message: e.target.value})}
                                  placeholder={t('course.share_experience', 'Share your experience about the course')}
                                  rows={4}
                                />
                              </div>
                              <Button onClick={handleEnroll} className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white">
                                {t('course.submit_review', 'Submit review')}
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </TabsContent>
              </Tabs>
            </motion.div>
          </div>

          {/* Sidebar - Related Courses */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-muted/30 dark:from-background dark:to-muted/10 rounded-2xl">
                <CardHeader>
                  <CardTitle className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    {t('course.related_courses', 'Related Courses')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {MOCK_COURSES.filter((c: any) => c.id !== course.id).slice(0, 3).map((relatedCourse: any) => (
                    <motion.div
                      key={relatedCourse.id}
                      className="flex gap-3 p-3 rounded-lg hover:bg-primary/5 cursor-pointer transition-colors"
                      whileHover={{ x: 5 }}
                      onClick={() => navigate(`/courses/${relatedCourse.id}`)}
                    >
                      <img 
                        src={relatedCourse.image} 
                        alt={relatedCourse.title} 
                        className="h-16 w-16 rounded-lg object-cover flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm line-clamp-2">{relatedCourse.title}</h4>
                        <div className="flex items-center gap-1 mt-1">
                          <Star className="h-3 w-3 text-amber-500 fill-current" />
                          <span className="text-xs">{relatedCourse.rating}</span>
                        </div>
                        <p className="text-primary font-semibold text-sm mt-1">
                          {relatedCourse.price.toLocaleString()} VND
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
