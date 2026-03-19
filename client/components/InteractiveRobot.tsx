import { motion } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useTheme } from "@/components/ThemeProvider";
import { 
  Clock, 
  Calendar, 
  User, 
  HelpCircle, 
  X, 
  MessageSquare, 
  Search,
  MapPin,
  Briefcase,
  GraduationCap,
  Building2
} from "lucide-react";
import { Link } from "react-router-dom";

const InteractiveRobot = () => {
  const [particles, setParticles] = useState<Array<{id: number, x: number, y: number, size: number, color: string}>>([]);
  const [stars, setStars] = useState<Array<{id: number, x: number, y: number, size: number}>>([]);
  const [showSpeechBubble, setShowSpeechBubble] = useState(false);
  const [showChatInterface, setShowChatInterface] = useState(false);
  const [userMessage, setUserMessage] = useState("");
  const [chatMessages, setChatMessages] = useState<Array<{text: string, isUser: boolean}>>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const { theme } = useTheme();

  useEffect(() => {
    // Generate energy particles
    const generateParticles = () => {
      const newParticles = [];
      const colors = ['bg-blue-300', 'bg-purple-300', 'bg-cyan-300', 'bg-indigo-300', 'bg-teal-300'];
      // Reduce particle count on mobile for better performance
      const particleCount = isMobile ? 15 : 30;
      for (let i = 0; i < particleCount; i++) {
        newParticles.push({
          id: i,
          x: Math.random() * 100,
          y: Math.random() * 100,
          size: Math.random() * 6 + 2,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
      setParticles(newParticles);
    };

    // Generate background stars
    const generateStars = () => {
      const newStars = [];
      // Reduce star count on mobile for better performance
      const starCount = isMobile ? 20 : 40;
      for (let i = 0; i < starCount; i++) {
        newStars.push({
          id: i,
          x: Math.random() * 100,
          y: Math.random() * 100,
          size: Math.random() * 3 + 1
        });
      }
      setStars(newStars);
    };

    generateParticles();
    generateStars();
    // Adjust interval based on mobile for better performance
    const interval = setInterval(generateParticles, isMobile ? 3000 : 2000);
    return () => clearInterval(interval);
  }, [isMobile]);

  useEffect(() => {
    // Handle window resize for mobile detection
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    // Show automatic greeting when user is logged in and on homepage
    if (user && window.location.pathname === '/home' && chatMessages.length === 0) {
      // Only show greeting if we're on the home page and haven't shown any messages yet
      setTimeout(() => {
        setChatMessages(prev => {
          // Only add greeting if no messages exist yet
          if (prev.length === 0) {
            return [{
              text: `Xin chào ${user.name}! Chào mừng bạn đến với KC Jobs. Tôi là trợ lý ảo của bạn, sẵn sàng hỗ trợ bạn tìm kiếm công việc mơ ước!`,
              isUser: false
            }];
          }
          return prev;
        });
        setShowChatInterface(true);
      }, 2000);
    }
  }, [user]);

  useEffect(() => {
    // Scroll to bottom of chat when new messages are added
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const handleRobotClick = () => {
    if (showChatInterface) {
      setShowChatInterface(false);
    } else {
      // Open the chat interface directly instead of just showing a speech bubble
      handleChatToggle();
    }
  };

  const handleChatToggle = () => {
    setShowChatInterface(!showChatInterface);
    setShowSpeechBubble(false);
    // Add initial greeting if chat is opened for the first time
    if (!showChatInterface && chatMessages.length === 0) {
      setTimeout(() => {
        setChatMessages([
          {text: `Xin chào${user?.name ? ` ${user.name}` : ''}! Tôi là trợ lý ảo của KC Jobs.

Tôi có thể giúp bạn:
• Tìm việc làm phù hợp
• Quản lý hồ sơ và CV
• Hướng dẫn sử dụng nền tảng
• Cung cấp thông tin thời gian thực

Hãy hỏi tôi bất cứ điều gì bạn muốn biết!`, isUser: false}
        ]);
      }, 500);
    }
  };

  const getCurrentTime = () => {
    const now = new Date();
    return now.toLocaleTimeString('vi-VN', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getCurrentDate = () => {
    const now = new Date();
    return now.toLocaleDateString('vi-VN', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Chào buổi sáng";
    if (hour < 18) return "Chào buổi chiều";
    return "Chào buổi tối";
  };

  const processUserMessage = (message: string) => {
    const lowerMsg = message.toLowerCase();
    
    // Time-related queries
    if (lowerMsg.includes("mấy giờ") || lowerMsg.includes("thời gian") || lowerMsg.includes("giờ")) {
      return `Bây giờ là ${getCurrentTime()}`;
    }
    
    // Date-related queries
    if (lowerMsg.includes("ngày") || lowerMsg.includes("hôm nay") || lowerMsg.includes("thứ")) {
      return `Hôm nay là ${getCurrentDate()}`;
    }
    
    // Greeting
    if (lowerMsg.includes("chào") || lowerMsg.includes("xin chào") || lowerMsg.includes("hello")) {
      return `${getGreeting()}${user?.name ? ` ${user.name}` : ''}! Tôi là trợ lý ảo của KC Jobs. Tôi có thể giúp gì cho bạn?`;
    }
    
    // Help
    if (lowerMsg.includes("giúp") || lowerMsg.includes("trợ giúp") || lowerMsg.includes("hỗ trợ") || lowerMsg.includes("làm gì")) {
      return "Tôi có thể giúp bạn với các thông tin sau:\n• Thời gian hiện tại\n• Ngày hôm nay\n• Hướng dẫn sử dụng trang web\n• Tìm kiếm việc làm\n• Tìm kiếm khóa học\n• Thông tin công ty\n• Hồ sơ cá nhân\n• Ứng tuyển việc làm";
    }
    
    // Platform information
    if (lowerMsg.includes("kc jobs") || lowerMsg.includes("giới thiệu") || lowerMsg.includes("là gì")) {
      return "KC Jobs là nền tảng kết nối việc làm hàng đầu Việt Nam, giúp người tìm việc kết nối với nhà tuyển dụng một cách hiệu quả. Chúng tôi cung cấp hàng ngàn cơ hội việc làm từ các công ty uy tín.";
    }
    
    // Job search assistance
    if (lowerMsg.includes("tìm việc") || lowerMsg.includes("việc làm") || lowerMsg.includes("công việc")) {
      return "Bạn có thể tìm việc làm tại đây: [Tìm việc làm](/jobs)\n\nMẹo tìm việc hiệu quả:\n• Sử dụng bộ lọc để tìm theo địa điểm, mức lương, ngành nghề\n• Cập nhật hồ sơ cá nhân đầy đủ\n• Ứng tuyển vào các vị trí phù hợp với kỹ năng của bạn";
    }
    
    // Course recommendations
    if (lowerMsg.includes("khóa học") || lowerMsg.includes("course") || lowerMsg.includes("học")) {
      return "Bạn có thể tìm các khóa học phù hợp tại đây: [Khóa học](/courses)\n\nChúng tôi cung cấp các khóa học giúp bạn nâng cao kỹ năng và tăng cơ hội việc làm.";
    }
    
    // Company information
    if (lowerMsg.includes("công ty") || lowerMsg.includes("company") || lowerMsg.includes("nhà tuyển dụng")) {
      return "Bạn có thể xem danh sách các công ty tại đây: [Công ty](/companies)\n\nBạn cũng có thể tìm hiểu về các công ty trước khi ứng tuyển.";
    }
    
    // Profile management
    if (lowerMsg.includes("hồ sơ") || lowerMsg.includes("profile") || lowerMsg.includes("cá nhân")) {
      return "Bạn có thể quản lý hồ sơ cá nhân của mình tại: [Hồ sơ](/profile)\n\nMẹo để có hồ sơ ấn tượng:\n• Cập nhật ảnh đại diện chuyên nghiệp\n• Mô tả kỹ năng và kinh nghiệm rõ ràng\n• Thêm CV và các chứng chỉ liên quan";
    }
    
    // Application management
    if (lowerMsg.includes("ứng tuyển") || lowerMsg.includes("application") || lowerMsg.includes("đơn")) {
      return "Bạn có thể theo dõi các đơn ứng tuyển của mình tại: [Dashboard](/dashboard)\n\nỞ đây bạn có thể xem trạng thái ứng tuyển và nhận phản hồi từ nhà tuyển dụng.";
    }
    
    // For employers
    if (lowerMsg.includes("nhà tuyển dụng") || lowerMsg.includes("employer") || lowerMsg.includes("tuyển dụng") || lowerMsg.includes("đăng tin")) {
      if (user?.role === "EMPLOYER" || user?.role === "ADMIN") {
        return "Là nhà tuyển dụng, bạn có thể:\n• [Đăng tin tuyển dụng](/post-job)\n• [Xem hồ sơ ứng viên](/candidates)\n• [Quản lý đơn ứng tuyển](/applications)";
      } else {
        return "Nếu bạn là nhà tuyển dụng, vui lòng đăng nhập với tài khoản nhà tuyển dụng để truy cập các tính năng dành riêng cho nhà tuyển dụng.";
      }
    }
    
    // Contact support
    if (lowerMsg.includes("liên hệ") || lowerMsg.includes("contact") || lowerMsg.includes("hỗ trợ")) {
      return "Bạn có thể liên hệ với chúng tôi tại: [Liên hệ](/contact)\n\nHoặc gửi email đến support@kcjobs.vn để được hỗ trợ nhanh chóng.";
    }
    
    // CV management
    if (lowerMsg.includes("cv") || lowerMsg.includes("resume") || lowerMsg.includes("ứng tuyển")) {
      return "Bạn có thể quản lý CV của mình tại: [Quản lý CV](/cv-management)\n\nMẹo để có CV ấn tượng:\n• Định dạng rõ ràng, dễ đọc\n• Liệt kê kinh nghiệm phù hợp với vị trí ứng tuyển\n• Cập nhật thường xuyên";
    }
    
    // Settings
    if (lowerMsg.includes("cài đặt") || lowerMsg.includes("settings") || lowerMsg.includes("thiết lập")) {
      return "Bạn có thể thay đổi cài đặt tài khoản của mình tại: [Cài đặt](/settings)\n\nỞ đây bạn có thể cập nhật thông tin cá nhân, thay đổi mật khẩu, và quản lý thông báo.";
    }
    
    // Account management
    if (lowerMsg.includes("tài khoản") || lowerMsg.includes("account") || lowerMsg.includes("đăng nhập") || lowerMsg.includes("đăng ký")) {
      if (user) {
        return "Bạn đã đăng nhập với tài khoản: " + (user.name || user.email) + "\n\nBạn có thể quản lý tài khoản tại: [Hồ sơ](/profile) hoặc [Cài đặt](/settings)";
      } else {
        return "Bạn chưa đăng nhập. Bạn có thể [Đăng nhập/Đăng ký](/auth) để truy cập các tính năng đầy đủ của nền tảng.";
      }
    }
    
    // Job alerts
    if (lowerMsg.includes("thông báo") || lowerMsg.includes("alert") || lowerMsg.includes("thông báo việc làm")) {
      return "Bạn có thể thiết lập thông báo việc làm phù hợp trong [Cài đặt](/settings).\n\nChúng tôi sẽ gửi email thông báo khi có việc làm mới phù hợp với hồ sơ của bạn.";
    }
    
    // Salary information
    if (lowerMsg.includes("lương") || lowerMsg.includes("salary") || lowerMsg.includes("mức lương")) {
      return "Thông tin lương được hiển thị trong từng tin tuyển dụng. Bạn cũng có thể sử dụng bộ lọc theo mức lương khi tìm kiếm việc làm để tìm các vị trí phù hợp với mong đợi của bạn.";
    }
    
    // Interview preparation
    if (lowerMsg.includes("phỏng vấn") || lowerMsg.includes("interview") || lowerMsg.includes("chuẩn bị")) {
      return "Chúng tôi có các khóa học và bài viết hướng dẫn chuẩn bị phỏng vấn trong phần [Khóa học](/courses). Một số mẹo:\n• Nghiên cứu về công ty\n• Chuẩn bị câu trả lời cho các câu hỏi phổ biến\n• Mặc trang phục phù hợp\n• Đến đúng giờ";
    }
    
    // Default response with more helpful suggestions
    return "Xin lỗi, tôi chưa hiểu yêu cầu của bạn. Bạn có thể hỏi tôi về:\n• Thời gian hiện tại\n• Cách tìm việc làm\n• Cách đăng tin tuyển dụng (nếu bạn là nhà tuyển dụng)\n• Cách quản lý hồ sơ cá nhân\n• Thông tin về các khóa học\n\nHoặc gõ 'giúp đỡ' để xem danh sách các câu hỏi tôi có thể trả lời.";
  };

  // Focus handler for mobile devices
  const handleInputFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    // On mobile, scroll the chat interface up when input is focused
    if (isMobile) {
      setTimeout(() => {
        const chatElement = e.target.closest('.absolute');
        if (chatElement) {
          chatElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 300); // Delay to allow keyboard to appear
    }
  };

  const handleSendMessage = () => {
    if (userMessage.trim() === "") return;
    
    // Add user message
    const newUserMessage = {text: userMessage, isUser: true};
    setChatMessages(prev => [...prev, newUserMessage]);
    
    // Clear input
    setUserMessage("");
    
    // Show typing indicator
    setIsTyping(true);
    
    // Process and respond after a short delay
    setTimeout(() => {
      // Add thank you message before processing the actual query
      const thankYouMessage = "Cảm ơn bạn đã tin tưởng và sử dụng dịch vụ của KC Jobs! Chúng tôi rất vui được hỗ trợ bạn và hy vọng bạn sẽ có được trải nghiệm tuyệt vời cùng với việc tìm kiếm công việc mơ ước của mình!";
      
      // Process the user's actual message
      const response = processUserMessage(userMessage);
      
      // Add both messages to the chat
      setChatMessages(prev => [...prev, {text: thankYouMessage, isUser: false}]);
      
      // Add a small delay before showing the actual response
      setTimeout(() => {
        setChatMessages(prev => [...prev, {text: response, isUser: false}]);
        setIsTyping(false);
      }, 1000);
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Theme-based colors with multiple color schemes
  const getRobotColors = (colorScheme: string = 'default') => {
    // Define color mappings for all 20 schemes
    const colorMap: Record<string, any> = {
      default: {
        light: {
          head: 'from-slate-300 to-slate-500',
          headBorder: 'border-slate-400',
          body: 'from-slate-400 to-slate-600',
          bodyBorder: 'border-slate-500',
          panel: 'from-blue-200 to-blue-400',
          panelBorder: 'border-blue-300',
          panelText: 'text-blue-800',
          arms: 'from-slate-300 to-slate-500',
          armsBorder: 'border-slate-400',
          legs: 'from-slate-300 to-slate-500',
          legsBorder: 'border-slate-400',
          antenna: 'bg-slate-400',
          glow: 'bg-blue-400 opacity-20',
          speechBubble: 'bg-white',
          speechText: 'text-gray-800',
          speechBorder: 'border-gray-300',
          chatBg: 'bg-white',
          chatBorder: 'border-gray-300',
          chatHeader: 'bg-gradient-to-r from-blue-500 to-indigo-600',
          userMessage: 'bg-blue-500 text-white',
          botMessage: 'bg-gray-100 text-gray-800'
        },
        dark: {
          head: 'from-slate-700 to-slate-900',
          headBorder: 'border-slate-600',
          body: 'from-slate-800 to-slate-900',
          bodyBorder: 'border-slate-700',
          panel: 'from-blue-900 to-blue-950',
          panelBorder: 'border-blue-700',
          panelText: 'text-cyan-300',
          arms: 'from-slate-700 to-slate-900',
          armsBorder: 'border-slate-600',
          legs: 'from-slate-700 to-slate-900',
          legsBorder: 'border-slate-600',
          antenna: 'bg-slate-500',
          glow: 'bg-blue-500 opacity-15',
          speechBubble: 'bg-slate-800',
          speechText: 'text-white',
          speechBorder: 'border-slate-600',
          chatBg: 'bg-slate-800',
          chatBorder: 'border-slate-700',
          chatHeader: 'bg-gradient-to-r from-blue-700 to-indigo-800',
          userMessage: 'bg-blue-700 text-white',
          botMessage: 'bg-slate-700 text-white'
        }
      },
      alternative: {
        light: {
          head: 'from-pink-100 to-rose-200',
          headBorder: 'border-pink-200',
          body: 'from-pink-50 to-rose-100',
          bodyBorder: 'border-pink-200',
          panel: 'from-pink-50/80 to-rose-50/80',
          panelBorder: 'border-pink-100',
          panelText: 'text-rose-700',
          arms: 'from-pink-100 to-rose-200',
          armsBorder: 'border-pink-200',
          legs: 'from-pink-100 to-rose-200',
          legsBorder: 'border-pink-200',
          antenna: 'bg-pink-300',
          glow: 'bg-pink-200 opacity-20',
          speechBubble: 'bg-white',
          speechText: 'text-rose-900',
          speechBorder: 'border-gray-300',
          chatBg: 'bg-white',
          chatBorder: 'border-gray-300',
          chatHeader: 'bg-gradient-to-r from-rose-500 to-pink-600',
          userMessage: 'bg-rose-500 text-white',
          botMessage: 'bg-gray-100 text-gray-800'
        },
        dark: {
          head: 'from-rose-800 to-pink-900',
          headBorder: 'border-rose-700',
          body: 'from-rose-900 to-pink-950',
          bodyBorder: 'border-rose-800',
          panel: 'from-rose-900 to-pink-950',
          panelBorder: 'border-rose-700',
          panelText: 'text-pink-300',
          arms: 'from-rose-800 to-pink-900',
          armsBorder: 'border-rose-700',
          legs: 'from-rose-800 to-pink-900',
          legsBorder: 'border-rose-700',
          antenna: 'bg-rose-500',
          glow: 'bg-pink-500 opacity-15',
          speechBubble: 'bg-slate-800',
          speechText: 'text-pink-100',
          speechBorder: 'border-slate-600',
          chatBg: 'bg-slate-800',
          chatBorder: 'border-slate-700',
          chatHeader: 'bg-gradient-to-r from-rose-700 to-pink-800',
          userMessage: 'bg-rose-700 text-white',
          botMessage: 'bg-slate-700 text-white'
        }
      },
      red: {
        light: {
          head: 'from-red-100 to-red-200',
          headBorder: 'border-red-200',
          body: 'from-red-50 to-red-100',
          bodyBorder: 'border-red-200',
          panel: 'from-red-50/80 to-red-50/80',
          panelBorder: 'border-red-100',
          panelText: 'text-red-700',
          arms: 'from-red-100 to-red-200',
          armsBorder: 'border-red-200',
          legs: 'from-red-100 to-red-200',
          legsBorder: 'border-red-200',
          antenna: 'bg-red-300',
          glow: 'bg-red-200 opacity-20',
          speechBubble: 'bg-white',
          speechText: 'text-red-900',
          speechBorder: 'border-gray-300',
          chatBg: 'bg-white',
          chatBorder: 'border-gray-300',
          chatHeader: 'bg-gradient-to-r from-red-500 to-red-600',
          userMessage: 'bg-red-500 text-white',
          botMessage: 'bg-gray-100 text-gray-800'
        },
        dark: {
          head: 'from-red-800 to-red-900',
          headBorder: 'border-red-700',
          body: 'from-red-900 to-red-950',
          bodyBorder: 'border-red-800',
          panel: 'from-red-900 to-red-950',
          panelBorder: 'border-red-700',
          panelText: 'text-red-300',
          arms: 'from-red-800 to-red-900',
          armsBorder: 'border-red-700',
          legs: 'from-red-800 to-red-900',
          legsBorder: 'border-red-700',
          antenna: 'bg-red-500',
          glow: 'bg-red-500 opacity-15',
          speechBubble: 'bg-slate-800',
          speechText: 'text-red-100',
          speechBorder: 'border-slate-600',
          chatBg: 'bg-slate-800',
          chatBorder: 'border-slate-700',
          chatHeader: 'bg-gradient-to-r from-red-700 to-red-800',
          userMessage: 'bg-red-700 text-white',
          botMessage: 'bg-slate-700 text-white'
        }
      },
      blue: {
        light: {
          head: 'from-blue-100 to-blue-200',
          headBorder: 'border-blue-200',
          body: 'from-blue-50 to-blue-100',
          bodyBorder: 'border-blue-200',
          panel: 'from-blue-50/80 to-blue-50/80',
          panelBorder: 'border-blue-100',
          panelText: 'text-blue-700',
          arms: 'from-blue-100 to-blue-200',
          armsBorder: 'border-blue-200',
          legs: 'from-blue-100 to-blue-200',
          legsBorder: 'border-blue-200',
          antenna: 'bg-blue-300',
          glow: 'bg-blue-200 opacity-20',
          speechBubble: 'bg-white',
          speechText: 'text-blue-900',
          speechBorder: 'border-gray-300',
          chatBg: 'bg-white',
          chatBorder: 'border-gray-300',
          chatHeader: 'bg-gradient-to-r from-blue-500 to-blue-600',
          userMessage: 'bg-blue-500 text-white',
          botMessage: 'bg-gray-100 text-gray-800'
        },
        dark: {
          head: 'from-blue-800 to-blue-900',
          headBorder: 'border-blue-700',
          body: 'from-blue-900 to-blue-950',
          bodyBorder: 'border-blue-800',
          panel: 'from-blue-900 to-blue-950',
          panelBorder: 'border-blue-700',
          panelText: 'text-blue-300',
          arms: 'from-blue-800 to-blue-900',
          armsBorder: 'border-blue-700',
          legs: 'from-blue-800 to-blue-900',
          legsBorder: 'border-blue-700',
          antenna: 'bg-blue-500',
          glow: 'bg-blue-500 opacity-15',
          speechBubble: 'bg-slate-800',
          speechText: 'text-blue-100',
          speechBorder: 'border-slate-600',
          chatBg: 'bg-slate-800',
          chatBorder: 'border-slate-700',
          chatHeader: 'bg-gradient-to-r from-blue-700 to-blue-800',
          userMessage: 'bg-blue-700 text-white',
          botMessage: 'bg-slate-700 text-white'
        }
      },
      green: {
        light: {
          head: 'from-green-100 to-green-200',
          headBorder: 'border-green-200',
          body: 'from-green-50 to-green-100',
          bodyBorder: 'border-green-200',
          panel: 'from-green-50/80 to-green-50/80',
          panelBorder: 'border-green-100',
          panelText: 'text-green-700',
          arms: 'from-green-100 to-green-200',
          armsBorder: 'border-green-200',
          legs: 'from-green-100 to-green-200',
          legsBorder: 'border-green-200',
          antenna: 'bg-green-300',
          glow: 'bg-green-200 opacity-20',
          speechBubble: 'bg-white',
          speechText: 'text-green-900',
          speechBorder: 'border-gray-300',
          chatBg: 'bg-white',
          chatBorder: 'border-gray-300',
          chatHeader: 'bg-gradient-to-r from-green-500 to-green-600',
          userMessage: 'bg-green-500 text-white',
          botMessage: 'bg-gray-100 text-gray-800'
        },
        dark: {
          head: 'from-green-800 to-green-900',
          headBorder: 'border-green-700',
          body: 'from-green-900 to-green-950',
          bodyBorder: 'border-green-800',
          panel: 'from-green-900 to-green-950',
          panelBorder: 'border-green-700',
          panelText: 'text-green-300',
          arms: 'from-green-800 to-green-900',
          armsBorder: 'border-green-700',
          legs: 'from-green-800 to-green-900',
          legsBorder: 'border-green-700',
          antenna: 'bg-green-500',
          glow: 'bg-green-500 opacity-15',
          speechBubble: 'bg-slate-800',
          speechText: 'text-green-100',
          speechBorder: 'border-slate-600',
          chatBg: 'bg-slate-800',
          chatBorder: 'border-slate-700',
          chatHeader: 'bg-gradient-to-r from-green-700 to-green-800',
          userMessage: 'bg-green-700 text-white',
          botMessage: 'bg-slate-700 text-white'
        }
      },
      yellow: {
        light: {
          head: 'from-yellow-100 to-yellow-200',
          headBorder: 'border-yellow-200',
          body: 'from-yellow-50 to-yellow-100',
          bodyBorder: 'border-yellow-200',
          panel: 'from-yellow-50/80 to-yellow-50/80',
          panelBorder: 'border-yellow-100',
          panelText: 'text-yellow-700',
          arms: 'from-yellow-100 to-yellow-200',
          armsBorder: 'border-yellow-200',
          legs: 'from-yellow-100 to-yellow-200',
          legsBorder: 'border-yellow-200',
          antenna: 'bg-yellow-300',
          glow: 'bg-yellow-200 opacity-20',
          speechBubble: 'bg-white',
          speechText: 'text-yellow-900',
          speechBorder: 'border-gray-300',
          chatBg: 'bg-white',
          chatBorder: 'border-gray-300',
          chatHeader: 'bg-gradient-to-r from-yellow-500 to-yellow-600',
          userMessage: 'bg-yellow-500 text-white',
          botMessage: 'bg-gray-100 text-gray-800'
        },
        dark: {
          head: 'from-yellow-800 to-yellow-900',
          headBorder: 'border-yellow-700',
          body: 'from-yellow-900 to-yellow-950',
          bodyBorder: 'border-yellow-800',
          panel: 'from-yellow-900 to-yellow-950',
          panelBorder: 'border-yellow-700',
          panelText: 'text-yellow-300',
          arms: 'from-yellow-800 to-yellow-900',
          armsBorder: 'border-yellow-700',
          legs: 'from-yellow-800 to-yellow-900',
          legsBorder: 'border-yellow-700',
          antenna: 'bg-yellow-500',
          glow: 'bg-yellow-500 opacity-15',
          speechBubble: 'bg-slate-800',
          speechText: 'text-yellow-100',
          speechBorder: 'border-slate-600',
          chatBg: 'bg-slate-800',
          chatBorder: 'border-slate-700',
          chatHeader: 'bg-gradient-to-r from-yellow-700 to-yellow-800',
          userMessage: 'bg-yellow-700 text-white',
          botMessage: 'bg-slate-700 text-white'
        }
      },
      purple: {
        light: {
          head: 'from-purple-100 to-purple-200',
          headBorder: 'border-purple-200',
          body: 'from-purple-50 to-purple-100',
          bodyBorder: 'border-purple-200',
          panel: 'from-purple-50/80 to-purple-50/80',
          panelBorder: 'border-purple-100',
          panelText: 'text-purple-700',
          arms: 'from-purple-100 to-purple-200',
          armsBorder: 'border-purple-200',
          legs: 'from-purple-100 to-purple-200',
          legsBorder: 'border-purple-200',
          antenna: 'bg-purple-300',
          glow: 'bg-purple-200 opacity-20',
          speechBubble: 'bg-white',
          speechText: 'text-purple-900',
          speechBorder: 'border-gray-300',
          chatBg: 'bg-white',
          chatBorder: 'border-gray-300',
          chatHeader: 'bg-gradient-to-r from-purple-500 to-purple-600',
          userMessage: 'bg-purple-500 text-white',
          botMessage: 'bg-gray-100 text-gray-800'
        },
        dark: {
          head: 'from-purple-800 to-purple-900',
          headBorder: 'border-purple-700',
          body: 'from-purple-900 to-purple-950',
          bodyBorder: 'border-purple-800',
          panel: 'from-purple-900 to-purple-950',
          panelBorder: 'border-purple-700',
          panelText: 'text-purple-300',
          arms: 'from-purple-800 to-purple-900',
          armsBorder: 'border-purple-700',
          legs: 'from-purple-800 to-purple-900',
          legsBorder: 'border-purple-700',
          antenna: 'bg-purple-500',
          glow: 'bg-purple-500 opacity-15',
          speechBubble: 'bg-slate-800',
          speechText: 'text-purple-100',
          speechBorder: 'border-slate-600',
          chatBg: 'bg-slate-800',
          chatBorder: 'border-slate-700',
          chatHeader: 'bg-gradient-to-r from-purple-700 to-purple-800',
          userMessage: 'bg-purple-700 text-white',
          botMessage: 'bg-slate-700 text-white'
        }
      },
      pink: {
        light: {
          head: 'from-pink-100 to-pink-200',
          headBorder: 'border-pink-200',
          body: 'from-pink-50 to-pink-100',
          bodyBorder: 'border-pink-200',
          panel: 'from-pink-50/80 to-pink-50/80',
          panelBorder: 'border-pink-100',
          panelText: 'text-pink-700',
          arms: 'from-pink-100 to-pink-200',
          armsBorder: 'border-pink-200',
          legs: 'from-pink-100 to-pink-200',
          legsBorder: 'border-pink-200',
          antenna: 'bg-pink-300',
          glow: 'bg-pink-200 opacity-20',
          speechBubble: 'bg-white',
          speechText: 'text-pink-900',
          speechBorder: 'border-gray-300',
          chatBg: 'bg-white',
          chatBorder: 'border-gray-300',
          chatHeader: 'bg-gradient-to-r from-pink-500 to-pink-600',
          userMessage: 'bg-pink-500 text-white',
          botMessage: 'bg-gray-100 text-gray-800'
        },
        dark: {
          head: 'from-pink-800 to-pink-900',
          headBorder: 'border-pink-700',
          body: 'from-pink-900 to-pink-950',
          bodyBorder: 'border-pink-800',
          panel: 'from-pink-900 to-pink-950',
          panelBorder: 'border-pink-700',
          panelText: 'text-pink-300',
          arms: 'from-pink-800 to-pink-900',
          armsBorder: 'border-pink-700',
          legs: 'from-pink-800 to-pink-900',
          legsBorder: 'border-pink-700',
          antenna: 'bg-pink-500',
          glow: 'bg-pink-500 opacity-15',
          speechBubble: 'bg-slate-800',
          speechText: 'text-pink-100',
          speechBorder: 'border-slate-600',
          chatBg: 'bg-slate-800',
          chatBorder: 'border-slate-700',
          chatHeader: 'bg-gradient-to-r from-pink-700 to-pink-800',
          userMessage: 'bg-pink-700 text-white',
          botMessage: 'bg-slate-700 text-white'
        }
      },
      indigo: {
        light: {
          head: 'from-indigo-100 to-indigo-200',
          headBorder: 'border-indigo-200',
          body: 'from-indigo-50 to-indigo-100',
          bodyBorder: 'border-indigo-200',
          panel: 'from-indigo-50/80 to-indigo-50/80',
          panelBorder: 'border-indigo-100',
          panelText: 'text-indigo-700',
          arms: 'from-indigo-100 to-indigo-200',
          armsBorder: 'border-indigo-200',
          legs: 'from-indigo-100 to-indigo-200',
          legsBorder: 'border-indigo-200',
          antenna: 'bg-indigo-300',
          glow: 'bg-indigo-200 opacity-20',
          speechBubble: 'bg-white',
          speechText: 'text-indigo-900',
          speechBorder: 'border-gray-300',
          chatBg: 'bg-white',
          chatBorder: 'border-gray-300',
          chatHeader: 'bg-gradient-to-r from-indigo-500 to-indigo-600',
          userMessage: 'bg-indigo-500 text-white',
          botMessage: 'bg-gray-100 text-gray-800'
        },
        dark: {
          head: 'from-indigo-800 to-indigo-900',
          headBorder: 'border-indigo-700',
          body: 'from-indigo-900 to-indigo-950',
          bodyBorder: 'border-indigo-800',
          panel: 'from-indigo-900 to-indigo-950',
          panelBorder: 'border-indigo-700',
          panelText: 'text-indigo-300',
          arms: 'from-indigo-800 to-indigo-900',
          armsBorder: 'border-indigo-700',
          legs: 'from-indigo-800 to-indigo-900',
          legsBorder: 'border-indigo-700',
          antenna: 'bg-indigo-500',
          glow: 'bg-indigo-500 opacity-15',
          speechBubble: 'bg-slate-800',
          speechText: 'text-indigo-100',
          speechBorder: 'border-slate-600',
          chatBg: 'bg-slate-800',
          chatBorder: 'border-slate-700',
          chatHeader: 'bg-gradient-to-r from-indigo-700 to-indigo-800',
          userMessage: 'bg-indigo-700 text-white',
          botMessage: 'bg-slate-700 text-white'
        }
      },
      teal: {
        light: {
          head: 'from-teal-100 to-teal-200',
          headBorder: 'border-teal-200',
          body: 'from-teal-50 to-teal-100',
          bodyBorder: 'border-teal-200',
          panel: 'from-teal-50/80 to-teal-50/80',
          panelBorder: 'border-teal-100',
          panelText: 'text-teal-700',
          arms: 'from-teal-100 to-teal-200',
          armsBorder: 'border-teal-200',
          legs: 'from-teal-100 to-teal-200',
          legsBorder: 'border-teal-200',
          antenna: 'bg-teal-300',
          glow: 'bg-teal-200 opacity-20',
          speechBubble: 'bg-white',
          speechText: 'text-teal-900',
          speechBorder: 'border-gray-300',
          chatBg: 'bg-white',
          chatBorder: 'border-gray-300',
          chatHeader: 'bg-gradient-to-r from-teal-500 to-teal-600',
          userMessage: 'bg-teal-500 text-white',
          botMessage: 'bg-gray-100 text-gray-800'
        },
        dark: {
          head: 'from-teal-800 to-teal-900',
          headBorder: 'border-teal-700',
          body: 'from-teal-900 to-teal-950',
          bodyBorder: 'border-teal-800',
          panel: 'from-teal-900 to-teal-950',
          panelBorder: 'border-teal-700',
          panelText: 'text-teal-300',
          arms: 'from-teal-800 to-teal-900',
          armsBorder: 'border-teal-700',
          legs: 'from-teal-800 to-teal-900',
          legsBorder: 'border-teal-700',
          antenna: 'bg-teal-500',
          glow: 'bg-teal-500 opacity-15',
          speechBubble: 'bg-slate-800',
          speechText: 'text-teal-100',
          speechBorder: 'border-slate-600',
          chatBg: 'bg-slate-800',
          chatBorder: 'border-slate-700',
          chatHeader: 'bg-gradient-to-r from-teal-700 to-teal-800',
          userMessage: 'bg-teal-700 text-white',
          botMessage: 'bg-slate-700 text-white'
        }
      },
      orange: {
        light: {
          head: 'from-orange-100 to-orange-200',
          headBorder: 'border-orange-200',
          body: 'from-orange-50 to-orange-100',
          bodyBorder: 'border-orange-200',
          panel: 'from-orange-50/80 to-orange-50/80',
          panelBorder: 'border-orange-100',
          panelText: 'text-orange-700',
          arms: 'from-orange-100 to-orange-200',
          armsBorder: 'border-orange-200',
          legs: 'from-orange-100 to-orange-200',
          legsBorder: 'border-orange-200',
          antenna: 'bg-orange-300',
          glow: 'bg-orange-200 opacity-20',
          speechBubble: 'bg-white',
          speechText: 'text-orange-900',
          speechBorder: 'border-gray-300',
          chatBg: 'bg-white',
          chatBorder: 'border-gray-300',
          chatHeader: 'bg-gradient-to-r from-orange-500 to-orange-600',
          userMessage: 'bg-orange-500 text-white',
          botMessage: 'bg-gray-100 text-gray-800'
        },
        dark: {
          head: 'from-orange-800 to-orange-900',
          headBorder: 'border-orange-700',
          body: 'from-orange-900 to-orange-950',
          bodyBorder: 'border-orange-800',
          panel: 'from-orange-900 to-orange-950',
          panelBorder: 'border-orange-700',
          panelText: 'text-orange-300',
          arms: 'from-orange-800 to-orange-900',
          armsBorder: 'border-orange-700',
          legs: 'from-orange-800 to-orange-900',
          legsBorder: 'border-orange-700',
          antenna: 'bg-orange-500',
          glow: 'bg-orange-500 opacity-15',
          speechBubble: 'bg-slate-800',
          speechText: 'text-orange-100',
          speechBorder: 'border-slate-600',
          chatBg: 'bg-slate-800',
          chatBorder: 'border-slate-700',
          chatHeader: 'bg-gradient-to-r from-orange-700 to-orange-800',
          userMessage: 'bg-orange-700 text-white',
          botMessage: 'bg-slate-700 text-white'
        }
      },
      cyan: {
        light: {
          head: 'from-cyan-100 to-cyan-200',
          headBorder: 'border-cyan-200',
          body: 'from-cyan-50 to-cyan-100',
          bodyBorder: 'border-cyan-200',
          panel: 'from-cyan-50/80 to-cyan-50/80',
          panelBorder: 'border-cyan-100',
          panelText: 'text-cyan-700',
          arms: 'from-cyan-100 to-cyan-200',
          armsBorder: 'border-cyan-200',
          legs: 'from-cyan-100 to-cyan-200',
          legsBorder: 'border-cyan-200',
          antenna: 'bg-cyan-300',
          glow: 'bg-cyan-200 opacity-20',
          speechBubble: 'bg-white',
          speechText: 'text-cyan-900',
          speechBorder: 'border-gray-300',
          chatBg: 'bg-white',
          chatBorder: 'border-gray-300',
          chatHeader: 'bg-gradient-to-r from-cyan-500 to-cyan-600',
          userMessage: 'bg-cyan-500 text-white',
          botMessage: 'bg-gray-100 text-gray-800'
        },
        dark: {
          head: 'from-cyan-800 to-cyan-900',
          headBorder: 'border-cyan-700',
          body: 'from-cyan-900 to-cyan-950',
          bodyBorder: 'border-cyan-800',
          panel: 'from-cyan-900 to-cyan-950',
          panelBorder: 'border-cyan-700',
          panelText: 'text-cyan-300',
          arms: 'from-cyan-800 to-cyan-900',
          armsBorder: 'border-cyan-700',
          legs: 'from-cyan-800 to-cyan-900',
          legsBorder: 'border-cyan-700',
          antenna: 'bg-cyan-500',
          glow: 'bg-cyan-500 opacity-15',
          speechBubble: 'bg-slate-800',
          speechText: 'text-cyan-100',
          speechBorder: 'border-slate-600',
          chatBg: 'bg-slate-800',
          chatBorder: 'border-slate-700',
          chatHeader: 'bg-gradient-to-r from-cyan-700 to-cyan-800',
          userMessage: 'bg-cyan-700 text-white',
          botMessage: 'bg-slate-700 text-white'
        }
      },
      lime: {
        light: {
          head: 'from-lime-100 to-lime-200',
          headBorder: 'border-lime-200',
          body: 'from-lime-50 to-lime-100',
          bodyBorder: 'border-lime-200',
          panel: 'from-lime-50/80 to-lime-50/80',
          panelBorder: 'border-lime-100',
          panelText: 'text-lime-700',
          arms: 'from-lime-100 to-lime-200',
          armsBorder: 'border-lime-200',
          legs: 'from-lime-100 to-lime-200',
          legsBorder: 'border-lime-200',
          antenna: 'bg-lime-300',
          glow: 'bg-lime-200 opacity-20',
          speechBubble: 'bg-white',
          speechText: 'text-lime-900',
          speechBorder: 'border-gray-300',
          chatBg: 'bg-white',
          chatBorder: 'border-gray-300',
          chatHeader: 'bg-gradient-to-r from-lime-500 to-lime-600',
          userMessage: 'bg-lime-500 text-white',
          botMessage: 'bg-gray-100 text-gray-800'
        },
        dark: {
          head: 'from-lime-800 to-lime-900',
          headBorder: 'border-lime-700',
          body: 'from-lime-900 to-lime-950',
          bodyBorder: 'border-lime-800',
          panel: 'from-lime-900 to-lime-950',
          panelBorder: 'border-lime-700',
          panelText: 'text-lime-300',
          arms: 'from-lime-800 to-lime-900',
          armsBorder: 'border-lime-700',
          legs: 'from-lime-800 to-lime-900',
          legsBorder: 'border-lime-700',
          antenna: 'bg-lime-500',
          glow: 'bg-lime-500 opacity-15',
          speechBubble: 'bg-slate-800',
          speechText: 'text-lime-100',
          speechBorder: 'border-slate-600',
          chatBg: 'bg-slate-800',
          chatBorder: 'border-slate-700',
          chatHeader: 'bg-gradient-to-r from-lime-700 to-lime-800',
          userMessage: 'bg-lime-700 text-white',
          botMessage: 'bg-slate-700 text-white'
        }
      },
      emerald: {
        light: {
          head: 'from-emerald-100 to-emerald-200',
          headBorder: 'border-emerald-200',
          body: 'from-emerald-50 to-emerald-100',
          bodyBorder: 'border-emerald-200',
          panel: 'from-emerald-50/80 to-emerald-50/80',
          panelBorder: 'border-emerald-100',
          panelText: 'text-emerald-700',
          arms: 'from-emerald-100 to-emerald-200',
          armsBorder: 'border-emerald-200',
          legs: 'from-emerald-100 to-emerald-200',
          legsBorder: 'border-emerald-200',
          antenna: 'bg-emerald-300',
          glow: 'bg-emerald-200 opacity-20',
          speechBubble: 'bg-white',
          speechText: 'text-emerald-900',
          speechBorder: 'border-gray-300',
          chatBg: 'bg-white',
          chatBorder: 'border-gray-300',
          chatHeader: 'bg-gradient-to-r from-emerald-500 to-emerald-600',
          userMessage: 'bg-emerald-500 text-white',
          botMessage: 'bg-gray-100 text-gray-800'
        },
        dark: {
          head: 'from-emerald-800 to-emerald-900',
          headBorder: 'border-emerald-700',
          body: 'from-emerald-900 to-emerald-950',
          bodyBorder: 'border-emerald-800',
          panel: 'from-emerald-900 to-emerald-950',
          panelBorder: 'border-emerald-700',
          panelText: 'text-emerald-300',
          arms: 'from-emerald-800 to-emerald-900',
          armsBorder: 'border-emerald-700',
          legs: 'from-emerald-800 to-emerald-900',
          legsBorder: 'border-emerald-700',
          antenna: 'bg-emerald-500',
          glow: 'bg-emerald-500 opacity-15',
          speechBubble: 'bg-slate-800',
          speechText: 'text-emerald-100',
          speechBorder: 'border-slate-600',
          chatBg: 'bg-slate-800',
          chatBorder: 'border-slate-700',
          chatHeader: 'bg-gradient-to-r from-emerald-700 to-emerald-800',
          userMessage: 'bg-emerald-700 text-white',
          botMessage: 'bg-slate-700 text-white'
        }
      },
      rose: {
        light: {
          head: 'from-rose-100 to-rose-200',
          headBorder: 'border-rose-200',
          body: 'from-rose-50 to-rose-100',
          bodyBorder: 'border-rose-200',
          panel: 'from-rose-50/80 to-rose-50/80',
          panelBorder: 'border-rose-100',
          panelText: 'text-rose-700',
          arms: 'from-rose-100 to-rose-200',
          armsBorder: 'border-rose-200',
          legs: 'from-rose-100 to-rose-200',
          legsBorder: 'border-rose-200',
          antenna: 'bg-rose-300',
          glow: 'bg-rose-200 opacity-20',
          speechBubble: 'bg-white',
          speechText: 'text-rose-900',
          speechBorder: 'border-gray-300',
          chatBg: 'bg-white',
          chatBorder: 'border-gray-300',
          chatHeader: 'bg-gradient-to-r from-rose-500 to-rose-600',
          userMessage: 'bg-rose-500 text-white',
          botMessage: 'bg-gray-100 text-gray-800'
        },
        dark: {
          head: 'from-rose-800 to-rose-900',
          headBorder: 'border-rose-700',
          body: 'from-rose-900 to-rose-950',
          bodyBorder: 'border-rose-800',
          panel: 'from-rose-900 to-rose-950',
          panelBorder: 'border-rose-700',
          panelText: 'text-rose-300',
          arms: 'from-rose-800 to-rose-900',
          armsBorder: 'border-rose-700',
          legs: 'from-rose-800 to-rose-900',
          legsBorder: 'border-rose-700',
          antenna: 'bg-rose-500',
          glow: 'bg-rose-500 opacity-15',
          speechBubble: 'bg-slate-800',
          speechText: 'text-rose-100',
          speechBorder: 'border-slate-600',
          chatBg: 'bg-slate-800',
          chatBorder: 'border-slate-700',
          chatHeader: 'bg-gradient-to-r from-rose-700 to-rose-800',
          userMessage: 'bg-rose-700 text-white',
          botMessage: 'bg-slate-700 text-white'
        }
      },
      violet: {
        light: {
          head: 'from-violet-100 to-violet-200',
          headBorder: 'border-violet-200',
          body: 'from-violet-50 to-violet-100',
          bodyBorder: 'border-violet-200',
          panel: 'from-violet-50/80 to-violet-50/80',
          panelBorder: 'border-violet-100',
          panelText: 'text-violet-700',
          arms: 'from-violet-100 to-violet-200',
          armsBorder: 'border-violet-200',
          legs: 'from-violet-100 to-violet-200',
          legsBorder: 'border-violet-200',
          antenna: 'bg-violet-300',
          glow: 'bg-violet-200 opacity-20',
          speechBubble: 'bg-white',
          speechText: 'text-violet-900',
          speechBorder: 'border-gray-300',
          chatBg: 'bg-white',
          chatBorder: 'border-gray-300',
          chatHeader: 'bg-gradient-to-r from-violet-500 to-violet-600',
          userMessage: 'bg-violet-500 text-white',
          botMessage: 'bg-gray-100 text-gray-800'
        },
        dark: {
          head: 'from-violet-800 to-violet-900',
          headBorder: 'border-violet-700',
          body: 'from-violet-900 to-violet-950',
          bodyBorder: 'border-violet-800',
          panel: 'from-violet-900 to-violet-950',
          panelBorder: 'border-violet-700',
          panelText: 'text-violet-300',
          arms: 'from-violet-800 to-violet-900',
          armsBorder: 'border-violet-700',
          legs: 'from-violet-800 to-violet-900',
          legsBorder: 'border-violet-700',
          antenna: 'bg-violet-500',
          glow: 'bg-violet-500 opacity-15',
          speechBubble: 'bg-slate-800',
          speechText: 'text-violet-100',
          speechBorder: 'border-slate-600',
          chatBg: 'bg-slate-800',
          chatBorder: 'border-slate-700',
          chatHeader: 'bg-gradient-to-r from-violet-700 to-violet-800',
          userMessage: 'bg-violet-700 text-white',
          botMessage: 'bg-slate-700 text-white'
        }
      },
      fuchsia: {
        light: {
          head: 'from-fuchsia-100 to-fuchsia-200',
          headBorder: 'border-fuchsia-200',
          body: 'from-fuchsia-50 to-fuchsia-100',
          bodyBorder: 'border-fuchsia-200',
          panel: 'from-fuchsia-50/80 to-fuchsia-50/80',
          panelBorder: 'border-fuchsia-100',
          panelText: 'text-fuchsia-700',
          arms: 'from-fuchsia-100 to-fuchsia-200',
          armsBorder: 'border-fuchsia-200',
          legs: 'from-fuchsia-100 to-fuchsia-200',
          legsBorder: 'border-fuchsia-200',
          antenna: 'bg-fuchsia-300',
          glow: 'bg-fuchsia-200 opacity-20',
          speechBubble: 'bg-white',
          speechText: 'text-fuchsia-900',
          speechBorder: 'border-gray-300',
          chatBg: 'bg-white',
          chatBorder: 'border-gray-300',
          chatHeader: 'bg-gradient-to-r from-fuchsia-500 to-fuchsia-600',
          userMessage: 'bg-fuchsia-500 text-white',
          botMessage: 'bg-gray-100 text-gray-800'
        },
        dark: {
          head: 'from-fuchsia-800 to-fuchsia-900',
          headBorder: 'border-fuchsia-700',
          body: 'from-fuchsia-900 to-fuchsia-950',
          bodyBorder: 'border-fuchsia-800',
          panel: 'from-fuchsia-900 to-fuchsia-950',
          panelBorder: 'border-fuchsia-700',
          panelText: 'text-fuchsia-300',
          arms: 'from-fuchsia-800 to-fuchsia-900',
          armsBorder: 'border-fuchsia-700',
          legs: 'from-fuchsia-800 to-fuchsia-900',
          legsBorder: 'border-fuchsia-700',
          antenna: 'bg-fuchsia-500',
          glow: 'bg-fuchsia-500 opacity-15',
          speechBubble: 'bg-slate-800',
          speechText: 'text-fuchsia-100',
          speechBorder: 'border-slate-600',
          chatBg: 'bg-slate-800',
          chatBorder: 'border-slate-700',
          chatHeader: 'bg-gradient-to-r from-fuchsia-700 to-fuchsia-800',
          userMessage: 'bg-fuchsia-700 text-white',
          botMessage: 'bg-slate-700 text-white'
        }
      },
      amber: {
        light: {
          head: 'from-amber-100 to-amber-200',
          headBorder: 'border-amber-200',
          body: 'from-amber-50 to-amber-100',
          bodyBorder: 'border-amber-200',
          panel: 'from-amber-50/80 to-amber-50/80',
          panelBorder: 'border-amber-100',
          panelText: 'text-amber-700',
          arms: 'from-amber-100 to-amber-200',
          armsBorder: 'border-amber-200',
          legs: 'from-amber-100 to-amber-200',
          legsBorder: 'border-amber-200',
          antenna: 'bg-amber-300',
          glow: 'bg-amber-200 opacity-20',
          speechBubble: 'bg-white',
          speechText: 'text-amber-900',
          speechBorder: 'border-gray-300',
          chatBg: 'bg-white',
          chatBorder: 'border-gray-300',
          chatHeader: 'bg-gradient-to-r from-amber-500 to-amber-600',
          userMessage: 'bg-amber-500 text-white',
          botMessage: 'bg-gray-100 text-gray-800'
        },
        dark: {
          head: 'from-amber-800 to-amber-900',
          headBorder: 'border-amber-700',
          body: 'from-amber-900 to-amber-950',
          bodyBorder: 'border-amber-800',
          panel: 'from-amber-900 to-amber-950',
          panelBorder: 'border-amber-700',
          panelText: 'text-amber-300',
          arms: 'from-amber-800 to-amber-900',
          armsBorder: 'border-amber-700',
          legs: 'from-amber-800 to-amber-900',
          legsBorder: 'border-amber-700',
          antenna: 'bg-amber-500',
          glow: 'bg-amber-500 opacity-15',
          speechBubble: 'bg-slate-800',
          speechText: 'text-amber-100',
          speechBorder: 'border-slate-600',
          chatBg: 'bg-slate-800',
          chatBorder: 'border-slate-700',
          chatHeader: 'bg-gradient-to-r from-amber-700 to-amber-800',
          userMessage: 'bg-amber-700 text-white',
          botMessage: 'bg-slate-700 text-white'
        }
      },
      sky: {
        light: {
          head: 'from-sky-100 to-sky-200',
          headBorder: 'border-sky-200',
          body: 'from-sky-50 to-sky-100',
          bodyBorder: 'border-sky-200',
          panel: 'from-sky-50/80 to-sky-50/80',
          panelBorder: 'border-sky-100',
          panelText: 'text-sky-700',
          arms: 'from-sky-100 to-sky-200',
          armsBorder: 'border-sky-200',
          legs: 'from-sky-100 to-sky-200',
          legsBorder: 'border-sky-200',
          antenna: 'bg-sky-300',
          glow: 'bg-sky-200 opacity-20',
          speechBubble: 'bg-white',
          speechText: 'text-sky-900',
          speechBorder: 'border-gray-300',
          chatBg: 'bg-white',
          chatBorder: 'border-gray-300',
          chatHeader: 'bg-gradient-to-r from-sky-500 to-sky-600',
          userMessage: 'bg-sky-500 text-white',
          botMessage: 'bg-gray-100 text-gray-800'
        },
        dark: {
          head: 'from-sky-800 to-sky-900',
          headBorder: 'border-sky-700',
          body: 'from-sky-900 to-sky-950',
          bodyBorder: 'border-sky-800',
          panel: 'from-sky-900 to-sky-950',
          panelBorder: 'border-sky-700',
          panelText: 'text-sky-300',
          arms: 'from-sky-800 to-sky-900',
          armsBorder: 'border-sky-700',
          legs: 'from-sky-800 to-sky-900',
          legsBorder: 'border-sky-700',
          antenna: 'bg-sky-500',
          glow: 'bg-sky-500 opacity-15',
          speechBubble: 'bg-slate-800',
          speechText: 'text-sky-100',
          speechBorder: 'border-slate-600',
          chatBg: 'bg-slate-800',
          chatBorder: 'border-slate-700',
          chatHeader: 'bg-gradient-to-r from-sky-700 to-sky-800',
          userMessage: 'bg-sky-700 text-white',
          botMessage: 'bg-slate-700 text-white'
        }
      },
      mint: {
        light: {
          head: 'from-emerald-50 to-emerald-100',
          headBorder: 'border-emerald-200',
          body: 'from-emerald-100 to-emerald-200',
          bodyBorder: 'border-emerald-200',
          panel: 'from-emerald-50/80 to-emerald-100/80',
          panelBorder: 'border-emerald-100',
          panelText: 'text-emerald-700',
          arms: 'from-emerald-50 to-emerald-100',
          armsBorder: 'border-emerald-200',
          legs: 'from-emerald-50 to-emerald-100',
          legsBorder: 'border-emerald-200',
          antenna: 'bg-emerald-300',
          glow: 'bg-emerald-200 opacity-20',
          speechBubble: 'bg-white',
          speechText: 'text-emerald-900',
          speechBorder: 'border-gray-300',
          chatBg: 'bg-white',
          chatBorder: 'border-gray-300',
          chatHeader: 'bg-gradient-to-r from-emerald-400 to-emerald-500',
          userMessage: 'bg-emerald-400 text-white',
          botMessage: 'bg-gray-100 text-gray-800'
        },
        dark: {
          head: 'from-emerald-800 to-emerald-900',
          headBorder: 'border-emerald-700',
          body: 'from-emerald-900 to-emerald-950',
          bodyBorder: 'border-emerald-800',
          panel: 'from-emerald-900 to-emerald-950',
          panelBorder: 'border-emerald-700',
          panelText: 'text-emerald-300',
          arms: 'from-emerald-800 to-emerald-900',
          armsBorder: 'border-emerald-700',
          legs: 'from-emerald-800 to-emerald-900',
          legsBorder: 'border-emerald-700',
          antenna: 'bg-emerald-500',
          glow: 'bg-emerald-500 opacity-15',
          speechBubble: 'bg-slate-800',
          speechText: 'text-emerald-100',
          speechBorder: 'border-slate-600',
          chatBg: 'bg-slate-800',
          chatBorder: 'border-slate-700',
          chatHeader: 'bg-gradient-to-r from-emerald-600 to-emerald-700',
          userMessage: 'bg-emerald-600 text-white',
          botMessage: 'bg-slate-700 text-white'
        }
      }
    };
    
    // Get the color scheme configuration
    const scheme = colorMap[colorScheme] || colorMap.default;
    
    // Return the appropriate theme colors
    return theme === 'light' ? scheme.light : scheme.dark;
  };

  // Get the current color scheme from localStorage
  const robotColorScheme = localStorage.getItem('robotColorScheme') || 'default';
  const robotColors = getRobotColors(robotColorScheme);

  const userName = user?.name || user?.email || 'User';

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Background stars */}
      {stars.map((star) => (
        <div
          key={`star-${star.id}`}
          className="absolute rounded-full bg-white opacity-70"
          style={{
            width: `${star.size}px`,
            height: `${star.size}px`,
            left: `${star.x}%`,
            top: `${star.y}%`,
          }}
        />
      ))}

      {/* Robot - Mobile Version */}
      <motion.div
        className="absolute z-20 cursor-pointer pointer-events-auto md:hidden"
        initial={{ x: -100, y: "100vh" }}
        animate={{ 
          x: ["-20%", "10%", "40%", "70%", "100%", "120%"],
          y: ["110%", "70%", "30%", "-10%"],
        }}
        transition={{ 
          duration: 20,
          repeat: Infinity,
          repeatType: "reverse",
          ease: "easeInOut"
        }}
        onClick={handleRobotClick}
      >
        {/* Robot body - Mobile */}
        <div className="relative">
          {/* Speech bubble */}
          {showSpeechBubble && !showChatInterface && (
            <motion.div 
              className={`absolute -top-12 left-1/2 transform -translate-x-1/2 w-32 p-1.5 rounded-lg ${robotColors.speechBubble} ${robotColors.speechBorder} border shadow-md z-30`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className={`text-[10px] font-medium ${robotColors.speechText} text-center`}>
                Xin chào, {userName}!
              </div>
              <div className={`absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-2 border-r-2 border-t-2 border-l-transparent border-r-transparent border-t-current ${robotColors.speechBubble}`}></div>
            </motion.div>
          )}

          {/* Robot head */}
          <div className={`w-12 h-12 bg-gradient-to-b ${robotColors.head} rounded-t-lg relative shadow-lg border-2 ${robotColors.headBorder} mx-auto flex items-center justify-center`}>
            {/* Eyes */}
            <div className="absolute top-3 left-2 w-3 h-3 bg-gradient-to-b from-cyan-300 to-blue-500 rounded-full flex items-center justify-center">
              <motion.div 
                className="w-1 h-1 rounded-full bg-white"
                animate={{ 
                  opacity: [0.7, 1, 0.7],
                }}
                transition={{ 
                  duration: 1.5,
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
              />
            </div>
            <div className="absolute top-3 right-2 w-3 h-3 bg-gradient-to-b from-cyan-300 to-blue-500 rounded-full flex items-center justify-center">
              <motion.div 
                className="w-1 h-1 rounded-full bg-white"
                animate={{ 
                  opacity: [0.7, 1, 0.7],
                }}
                transition={{ 
                  duration: 1.5,
                  repeat: Infinity,
                  repeatType: "reverse",
                  delay: 0.5
                }}
              />
            </div>
            
            {/* Antenna */}
            <div className={`absolute -top-2 left-1/2 transform -translate-x-1/2 w-0.5 h-2 ${robotColors.antenna}`}></div>
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-gradient-to-b from-cyan-400 to-blue-600 rounded-full flex items-center justify-center">
              <motion.div 
                className="w-1 h-1 rounded-full bg-white opacity-80"
                animate={{ 
                  opacity: [0.3, 0.8, 0.3],
                }}
                transition={{ 
                  duration: 1,
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
              />
            </div>
            
            {/* Mouth */}
            <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-4 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent rounded-full"></div>
          </div>
          
          {/* Robot body */}
          <div className={`w-14 h-16 bg-gradient-to-b ${robotColors.body} rounded-b-lg relative shadow-lg border-2 ${robotColors.bodyBorder} mx-auto -mt-1 flex flex-col items-center`}>
            {/* Chest panel */}
            <div className={`absolute top-2 left-1/2 transform -translate-x-1/2 w-8 h-5 bg-gradient-to-b ${robotColors.panel} rounded-sm border ${robotColors.panelBorder} flex flex-col items-center justify-center p-1`}>
              <div className="flex space-x-0.5 mb-0.5">
                <motion.div 
                  className="w-1 h-1 bg-cyan-400 rounded-full"
                  animate={{ 
                    opacity: [0.5, 1, 0.5],
                  }}
                  transition={{ 
                    duration: 1,
                    repeat: Infinity,
                    repeatType: "reverse"
                  }}
                />
                <motion.div 
                  className="w-1 h-1 bg-cyan-400 rounded-full"
                  animate={{ 
                    opacity: [0.5, 1, 0.5],
                  }}
                  transition={{ 
                    duration: 1,
                    repeat: Infinity,
                    repeatType: "reverse",
                    delay: 0.3
                  }}
                />
                <motion.div 
                  className="w-1 h-1 bg-cyan-400 rounded-full"
                  animate={{ 
                    opacity: [0.5, 1, 0.5],
                  }}
                  transition={{ 
                    duration: 1,
                    repeat: Infinity,
                    repeatType: "reverse",
                    delay: 0.6
                  }}
                />
              </div>
              <div className={`text-[6px] font-bold ${robotColors.panelText} tracking-widest`}>KC JOBS</div>
            </div>
            
            {/* Arms */}
            <div className={`absolute top-4 -left-2.5 w-2.5 h-8 bg-gradient-to-b ${robotColors.arms} rounded-sm border ${robotColors.armsBorder} flex items-center justify-center`}>
              <motion.div 
                className="w-1 h-1 bg-cyan-400 rounded-full"
                animate={{ 
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{ 
                  duration: 1,
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
              />
            </div>
            <div className={`absolute top-4 -right-2.5 w-2.5 h-8 bg-gradient-to-b ${robotColors.arms} rounded-sm border ${robotColors.armsBorder} flex items-center justify-center`}>
              <motion.div 
                className="w-1 h-1 bg-cyan-400 rounded-full"
                animate={{ 
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{ 
                  duration: 1,
                  repeat: Infinity,
                  repeatType: "reverse",
                  delay: 0.5
                }}
              />
            </div>
            
            {/* Legs */}
            <div className={`absolute -bottom-2.5 left-1.5 w-3 h-5 bg-gradient-to-b ${robotColors.legs} rounded-b-sm border ${robotColors.legsBorder}`}></div>
            <div className={`absolute -bottom-2.5 right-1.5 w-3 h-5 bg-gradient-to-b ${robotColors.legs} rounded-b-sm border ${robotColors.legsBorder}`}></div>
            
            {/* Energy core */}
            <motion.div 
              className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-gradient-to-b from-cyan-400 to-blue-600 rounded-full border border-cyan-300 flex items-center justify-center"
              animate={{ 
                scale: [1, 1.1, 1],
                boxShadow: [
                  "0 0 4px rgba(56, 189, 248, 0.6)",
                  "0 0 10px rgba(56, 189, 248, 0.9)",
                  "0 0 4px rgba(56, 189, 248, 0.6)"
                ]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                repeatType: "reverse"
              }}
            >
              <div className="w-2 h-2 rounded-full bg-cyan-200 opacity-80"></div>
            </motion.div>
          </div>
          
          {/* Energy glow */}
          <div className={`absolute -inset-2 rounded-lg ${robotColors.glow} blur-lg`}></div>
        </div>
      </motion.div>

      {/* Desktop Robot */}
      <motion.div
        className="absolute z-20 cursor-pointer pointer-events-auto hidden md:block"
        initial={{ x: -100, y: "100vh" }}
        animate={{ 
          x: ["-15%", "5%", "25%", "45%", "65%", "85%", "105%"],
          y: ["110%", "85%", "65%", "45%", "25%", "5%", "-15%"],
        }}
        transition={{ 
          duration: 25,
          repeat: Infinity,
          repeatType: "reverse",
          ease: "easeInOut"
        }}
        onClick={handleRobotClick}
      >
        {/* Robot body */}
        <div className="relative">
          {/* Speech bubble */}
          {showSpeechBubble && !showChatInterface && (
            <motion.div 
              className={`absolute -top-20 left-1/2 transform -translate-x-1/2 w-48 p-3 rounded-2xl ${robotColors.speechBubble} ${robotColors.speechBorder} border shadow-lg z-30`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className={`text-sm font-medium ${robotColors.speechText} text-center`}>
                Xin chào, {userName}!
              </div>
              <div className={`absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-current ${robotColors.speechBubble}`}></div>
            </motion.div>
          )}

          {/* Robot head */}
          <div className={`w-20 h-20 bg-gradient-to-b ${robotColors.head} rounded-t-2xl relative shadow-2xl border-2 ${robotColors.headBorder} mx-auto flex items-center justify-center`}>
            {/* Eyes */}
            <div className="absolute top-5 left-4 w-5 h-5 bg-gradient-to-b from-cyan-300 to-blue-500 rounded-full flex items-center justify-center">
              <motion.div 
                className="w-2 h-2 rounded-full bg-white"
                animate={{ 
                  opacity: [0.7, 1, 0.7],
                }}
                transition={{ 
                  duration: 1.5,
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
              />
            </div>
            <div className="absolute top-5 right-4 w-5 h-5 bg-gradient-to-b from-cyan-300 to-blue-500 rounded-full flex items-center justify-center">
              <motion.div 
                className="w-2 h-2 rounded-full bg-white"
                animate={{ 
                  opacity: [0.7, 1, 0.7],
                }}
                transition={{ 
                  duration: 1.5,
                  repeat: Infinity,
                  repeatType: "reverse",
                  delay: 0.5
                }}
              />
            </div>
            
            {/* Antenna */}
            <div className={`absolute -top-4 left-1/2 transform -translate-x-1/2 w-1.5 h-4 ${robotColors.antenna}`}></div>
            <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-gradient-to-b from-cyan-400 to-blue-600 rounded-full flex items-center justify-center">
              <motion.div 
                className="w-2 h-2 rounded-full bg-white opacity-80"
                animate={{ 
                  opacity: [0.3, 0.8, 0.3],
                }}
                transition={{ 
                  duration: 1,
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
              />
            </div>
            
            {/* Mouth */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 w-8 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent rounded-full"></div>
          </div>
          
          {/* Robot body */}
          <div className={`w-24 h-28 bg-gradient-to-b ${robotColors.body} rounded-b-2xl relative shadow-2xl border-2 ${robotColors.bodyBorder} mx-auto -mt-2 flex flex-col items-center`}>
            {/* Chest panel */}
            <div className={`absolute top-4 left-1/2 transform -translate-x-1/2 w-16 h-10 bg-gradient-to-b ${robotColors.panel} rounded-lg border ${robotColors.panelBorder} flex flex-col items-center justify-center p-2`}>
              <div className="flex space-x-1 mb-1">
                <motion.div 
                  className="w-2 h-2 bg-cyan-400 rounded-full"
                  animate={{ 
                    opacity: [0.5, 1, 0.5],
                  }}
                  transition={{ 
                    duration: 1,
                    repeat: Infinity,
                    repeatType: "reverse"
                  }}
                />
                <motion.div 
                  className="w-2 h-2 bg-cyan-400 rounded-full"
                  animate={{ 
                    opacity: [0.5, 1, 0.5],
                  }}
                  transition={{ 
                    duration: 1,
                    repeat: Infinity,
                    repeatType: "reverse",
                    delay: 0.3
                  }}
                />
                <motion.div 
                  className="w-2 h-2 bg-cyan-400 rounded-full"
                  animate={{ 
                    opacity: [0.5, 1, 0.5],
                  }}
                  transition={{ 
                    duration: 1,
                    repeat: Infinity,
                    repeatType: "reverse",
                    delay: 0.6
                  }}
                />
              </div>
              <div className={`text-[8px] font-bold ${robotColors.panelText} tracking-widest`}>KC JOBS</div>
            </div>
            
            {/* Arms */}
            <div className={`absolute top-8 -left-5 w-5 h-14 bg-gradient-to-b ${robotColors.arms} rounded-lg border ${robotColors.armsBorder} flex items-center justify-center`}>
              <motion.div 
                className="w-2 h-2 bg-cyan-400 rounded-full"
                animate={{ 
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{ 
                  duration: 1,
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
              />
            </div>
            <div className={`absolute top-8 -right-5 w-5 h-14 bg-gradient-to-b ${robotColors.arms} rounded-lg border ${robotColors.armsBorder} flex items-center justify-center`}>
              <motion.div 
                className="w-2 h-2 bg-cyan-400 rounded-full"
                animate={{ 
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{ 
                  duration: 1,
                  repeat: Infinity,
                  repeatType: "reverse",
                  delay: 0.5
                }}
              />
            </div>
            
            {/* Legs */}
            <div className={`absolute -bottom-5 left-3 w-6 h-10 bg-gradient-to-b ${robotColors.legs} rounded-b-lg border ${robotColors.legsBorder}`}></div>
            <div className={`absolute -bottom-5 right-3 w-6 h-10 bg-gradient-to-b ${robotColors.legs} rounded-b-lg border ${robotColors.legsBorder}`}></div>
            
            {/* Energy core */}
            <motion.div 
              className="absolute bottom-4 left-1/2 transform -translate-x-1/2 w-8 h-8 bg-gradient-to-b from-cyan-400 to-blue-600 rounded-full border-2 border-cyan-300 flex items-center justify-center"
              animate={{ 
                scale: [1, 1.1, 1],
                boxShadow: [
                  "0 0 8px rgba(56, 189, 248, 0.6)",
                  "0 0 20px rgba(56, 189, 248, 0.9)",
                  "0 0 8px rgba(56, 189, 248, 0.6)"
                ]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                repeatType: "reverse"
              }}
            >
              <div className="w-4 h-4 rounded-full bg-cyan-200 opacity-80"></div>
            </motion.div>
          </div>
          
          {/* Energy glow */}
          <div className={`absolute -inset-4 rounded-2xl ${robotColors.glow} blur-2xl`}></div>
        </div>
      </motion.div>

      {/* Chat Interface */}
      {showChatInterface && (
        <motion.div
          className={`absolute rounded-2xl shadow-2xl z-30 border ${robotColors.chatBorder} flex flex-col ${robotColors.chatBg} pointer-events-auto
          ${isMobile ? 'inset-x-4 bottom-24 w-auto h-80 max-h-[50vh]' : 'bottom-24 right-4 w-80 h-96 md:w-80 md:h-96 sm:w-72 sm:h-80'}
          max-w-[calc(100vw-2rem)]`}
          initial={{ opacity: 0, scale: 0.8, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Chat header */}
          <div className={`rounded-t-2xl p-4 ${robotColors.chatHeader} text-white flex justify-between items-center`}>
            <div className="flex items-center">
              <MessageSquare className="w-5 h-5 mr-2" />
              <h3 className="font-bold">Trợ lý ảo KC Jobs</h3>
            </div>
            <button 
              onClick={handleChatToggle}
              className="text-white hover:text-gray-200 transition-colors"
              aria-label="Đóng hộp thoại chat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          {/* Chat messages */}
          <div 
            ref={chatContainerRef}
            className="flex-1 overflow-y-auto p-4 space-y-3"
          >
            {chatMessages.map((msg, index) => (
              <div 
                key={index} 
                className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                  msg.isUser 
                    ? `${robotColors.userMessage} ml-auto rounded-br-none` 
                    : `${robotColors.botMessage} mr-auto rounded-bl-none`
                }`}
              >
                {msg.text.split('\n').map((line, i) => {
                  // Check if line contains a link pattern [text](url)
                  const linkPattern = /\[(.*?)\]\((.*?)\)/;
                  const match = line.match(linkPattern);
                  
                  if (match) {
                    const [, linkText, url] = match;
                    const parts = line.split(linkPattern);
                    return (
                      <div key={i}>
                        {parts[0]}
                        <Link 
                          to={url} 
                          className="text-white underline hover:text-gray-200"
                          onClick={() => setShowChatInterface(false)}
                        >
                          {linkText}
                        </Link>
                        {parts[2]}
                      </div>
                    );
                  }
                  return <div key={i}>{line}</div>;
                })}
              </div>
            ))}
            
            {isTyping && (
              <div className={`${robotColors.botMessage} mr-auto rounded-2xl rounded-bl-none px-4 py-2 max-w-[80%]`}>
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            )}
          </div>
          
          {/* Input area */}
          <div className="p-3 border-t border-gray-200 dark:border-gray-700">
            <div className="flex gap-2">
              <input
                type="text"
                value={userMessage}
                onChange={(e) => setUserMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                onFocus={(e) => {
                  // On mobile, scroll the chat interface up when input is focused
                  if (isMobile) {
                    setTimeout(() => {
                      const chatElement = e.target.closest('.absolute');
                      if (chatElement) {
                        chatElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }
                    }, 300); // Delay to allow keyboard to appear
                  }
                }}
                placeholder="Nhập tin nhắn..."
                className="flex-1 border border-gray-300 dark:border-gray-600 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
              />
              <button
                onClick={handleSendMessage}
                className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded-xl transition-colors text-sm whitespace-nowrap"
              >
                Gửi
              </button>
            </div>
            <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 text-center">
              Gợi ý: Hỏi về thời gian, ngày tháng, hoặc cách sử dụng trang web
            </div>
          </div>
        </motion.div>
      )}

      {/* Chat toggle button */}
      <motion.button
        onClick={handleChatToggle}
        className={`absolute bottom-4 right-4 w-14 h-14 rounded-full ${robotColors.chatHeader} text-white shadow-lg z-30 flex items-center justify-center pointer-events-auto`}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        aria-label={showChatInterface ? "Đóng chat" : "Mở chat"}
      >
        {showChatInterface ? (
          <X className="w-6 h-6" />
        ) : (
          <MessageSquare className="w-6 h-6" />
        )}
      </motion.button>

      {/* Energy particles */}
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className={`absolute rounded-full ${particle.color} opacity-50`}
          style={{
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            left: `${particle.x}%`,
            top: `${particle.y}%`,
          }}
          initial={{ 
            opacity: 0,
            scale: 0,
            x: 0,
            y: 0
          }}
          animate={{ 
            opacity: [0, 0.8, 0],
            scale: [0, 2, 0],
            x: [0, (Math.random() - 0.5) * 200],
            y: [0, (Math.random() - 0.5) * 200],
          }}
          transition={{ 
            duration: Math.random() * 5 + 4,
            repeat: Infinity,
            repeatType: "loop",
            delay: Math.random() * 4
          }}
        />
      ))}
    </div>
  );
};

export default InteractiveRobot;