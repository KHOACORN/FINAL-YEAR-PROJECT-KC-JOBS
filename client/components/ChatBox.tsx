import { useState, useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send, Settings, X, Sun, Moon, Palette, Bell, Volume2, VolumeX, Smile, Heart, ThumbsUp, Laugh, Frown, Angry, Plus, Users, Sparkles, Zap } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { toast } from "sonner";
import { useChatNotifications } from "@/hooks/useChatNotifications";
import { adminAuthApi } from "@/lib/adminApi";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  id: string;
  content: string;
  createdAt: string;
  userId: string;
  user: {
    id: string;
    name: string;
    avatarUrl?: string;
    role: string;
  };
  reactions?: { emoji: string; userId: string }[];
}

// Define theme types
type ChatTheme = 'light' | 'dark' | 'blue' | 'green' | 'purple';
type ChatSize = 'small' | 'medium' | 'large';



export function ChatBox({ showLoginPrompt = true }: { showLoginPrompt?: boolean }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { user, token } = useAuth();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  // Settings state
  const [showSettings, setShowSettings] = useState(false);
  const [theme, setTheme] = useState<ChatTheme>('light');
  const [size, setSize] = useState<ChatSize>('medium');
  const [enableNotifications, setEnableNotifications] = useState(true);
  const [enableSound, setEnableSound] = useState(true);
  const [messageOpacity, setMessageOpacity] = useState(100);
  
  // Use chat notifications hook
  const { resetUnreadCount } = useChatNotifications();

  // Create a unique storage key based on user ID
  const getStorageKey = (key: string) => {
    return user?.id ? `chatSettings_${user.id}_${key}` : `chatSettings_${key}`;
  };

  // Load settings from localStorage on component mount
  useEffect(() => {
    const loadSettings = () => {
      const savedSettings = localStorage.getItem(getStorageKey('settings'));
      if (savedSettings) {
        try {
          const settings = JSON.parse(savedSettings);
          setTheme(settings.theme || 'light');
          setSize(settings.size || 'medium');
          setEnableNotifications(settings.enableNotifications !== false); // default to true
          setEnableSound(settings.enableSound !== false); // default to true
          setMessageOpacity(settings.messageOpacity || 100);
        } catch (e) {
          console.error('Failed to parse chat settings', e);
        }
      }
    };

    // Load settings immediately
    loadSettings();
  }, [user?.id]);

  // Save settings to localStorage whenever they change
  useEffect(() => {
    const settings = {
      theme,
      size,
      enableNotifications,
      enableSound,
      messageOpacity
    };
    localStorage.setItem(getStorageKey('settings'), JSON.stringify(settings));
  }, [theme, size, enableNotifications, enableSound, messageOpacity, user?.id]);

  // Fetch messages
  const fetchMessages = async () => {
    try {
      const authToken = token || adminAuthApi.getToken();
      
      if (!authToken) {
        console.log('[ChatBox] No auth token, skipping message fetch');
        return;
      }
      
      const response = await fetch('/api/chat/messages?limit=50', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch messages');
      
      const data = await response.json();
      setMessages(data.messages || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error("Không thể tải tin nhắn");
    }
  };

  // Send text message
  const sendMessage = async () => {
    if (!newMessage.trim()) return;
    
    // Check if user is authenticated (either regular user or admin)
    const authToken = token || adminAuthApi.getToken();
    
    if (!authToken) {
      toast.error("Vui lòng đăng nhập để gửi tin nhắn");
      return;
    }
    
    try {
      setIsLoading(true);
      const response = await fetch('/api/chat/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
        body: JSON.stringify({ content: newMessage.trim() }),
      });
      
      if (!response.ok) throw new Error('Failed to send message');
      
      const data = await response.json();
      setMessages(prev => [...prev, { ...data.message, reactions: [] }]);
      setNewMessage("");
      
      // Reset unread count after sending a message
      resetUnreadCount();
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error("Không thể gửi tin nhắn");
    } finally {
      setIsLoading(false);
    }
  };



  // Load messages on component mount
  useEffect(() => {
    fetchMessages();
    
    // Poll for new messages every 5 seconds
    const interval = setInterval(fetchMessages, 5000);
    return () => clearInterval(interval);
  }, []);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollViewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollViewport) {
        scrollViewport.scrollTop = scrollViewport.scrollHeight;
      }
    }
  }, [messages]);

  // Handle Enter key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Get avatar URL
  const getAvatarUrl = (avatarUrl?: string) => {
    if (!avatarUrl) return undefined;
    
    // If it's already a full URL, return as is
    if (avatarUrl.startsWith('http://') || avatarUrl.startsWith('https://')) {
      return avatarUrl;
    }
    
    // If it's a relative path, prepend the base URL
    const cleanPath = avatarUrl.startsWith('/') ? avatarUrl.substring(1) : avatarUrl;
    return `${window.location.origin}/${cleanPath}`;
  };

  // Get initials for avatar fallback
  const getInitials = (name: string) => {
    if (name) {
      const parts = name.split(" ");
      if (parts.length >= 2) {
        return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
      }
      return name.substring(0, 2).toUpperCase();
    }
    return "?";
  };

  // Get theme classes with proper text colors
  const getThemeClasses = () => {
    switch (theme) {
      case 'dark':
        return 'bg-gray-900 text-gray-100 border-gray-700';
      case 'blue':
        return 'bg-blue-50 text-blue-900 border-blue-200';
      case 'green':
        return 'bg-green-50 text-green-900 border-green-200';
      case 'purple':
        return 'bg-purple-50 text-purple-900 border-purple-200';
      default: // light
        return 'bg-white text-gray-900 border-gray-200';
    }
  };

  // Get button variant classes based on theme
  const getButtonVariantClasses = (isSelected: boolean) => {
    const baseClasses = "text-xs";
    
    if (isSelected) {
      return baseClasses; // Default variant for selected buttons
    }
    
    // Variant classes for unselected buttons based on theme
    switch (theme) {
      case 'dark':
        return `${baseClasses} border-gray-600 text-orange-500 hover:bg-orange-700`;
      case 'blue':
        return `${baseClasses} border-blue-300 text-blue-700 hover:bg-blue-100`;
      case 'green':
        return `${baseClasses} border-green-300 text-green-700 hover:bg-green-100`;
      case 'purple':
        return `${baseClasses} border-purple-300 text-purple-700 hover:bg-purple-100`;
      default: // light
        return `${baseClasses} border-gray-300 text-amber-500 hover:bg-gray-100`;
    }
  };

  // Get message text color classes based on theme
  const getMessageTextClasses = () => {
    switch (theme) {
      case 'dark':
        return 'text-gray-100';
      case 'blue':
        return 'text-blue-900';
      case 'green':
        return 'text-green-900';
      case 'purple':
        return 'text-purple-900';
      default: // light
        return 'text-gray-900';
    }
  };

  // Get muted text color classes based on theme
  const getMutedTextClasses = () => {
    switch (theme) {
      case 'dark':
        return 'text-gray-400';
      case 'blue':
        return 'text-blue-700/70';
      case 'green':
        return 'text-green-700/70';
      case 'purple':
        return 'text-purple-700/70';
      default: // light
        return 'text-gray-500';
    }
  };

  // Get user message background color based on theme
  const getUserMessageBgClass = () => {
    switch (theme) {
      case 'dark':
        return 'bg-amber-600';
      case 'blue':
        return 'bg-blue-500';
      case 'green':
        return 'bg-green-500';
      case 'purple':
        return 'bg-purple-500';
      default: // light
        return 'bg-amber-500';
    }
  };

  // Get other message background color based on theme
  const getOtherMessageBgClass = () => {
    switch (theme) {
      case 'dark':
        return 'bg-gray-700';
      case 'blue':
        return 'bg-blue-100';
      case 'green':
        return 'bg-green-100';
      case 'purple':
        return 'bg-purple-100';
      default: // light
        return 'bg-gray-100';
    }
  };

  // Get message opacity class
  const getMessageOpacityClass = () => {
    return `opacity-${messageOpacity}`;
  };

  // Get size classes
  const getSizeClasses = () => {
    switch (size) {
      case 'small':
        return 'text-sm';
      case 'large':
        return 'text-2xl';
      case 'medium':
      default:
        return 'text-base';
    }
  };

  // Check if user is authenticated (either regular user or admin)
  const isRegularUser = !!user && !!token;
  const isAdminUser = adminAuthApi.isAuthenticated();
  const isAuthenticated = isRegularUser || isAdminUser;

  // Get current user ID (regular user or admin)
  let currentUserId = null;
  if (isRegularUser) {
    // Regular user
    currentUserId = user.id;
  } else if (isAdminUser) {
    // Admin user - get actual admin ID from stored user data
    try {
      const adminData = sessionStorage.getItem('user') || localStorage.getItem('user');
      if (adminData) {
        const admin = JSON.parse(adminData);
        currentUserId = admin.id;
      }
    } catch (error) {
      console.error('Error parsing admin data:', error);
    }
  }

  if (!isAuthenticated || !currentUserId) {
    if (!showLoginPrompt) {
      return null;
    }
    
    return (
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`border rounded-xl p-6 ${getThemeClasses()}`}
      >
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30 flex items-center justify-center">
            <Users className="h-8 w-8 text-amber-500" />
          </div>
          <div>
            <p className={`text-sm font-semibold mb-1 ${getMessageTextClasses()}`}>
              Tham gia cộng đồng
            </p>
            <p className={`text-xs ${getMutedTextClasses()}`}>
              Đăng nhập để tham gia trò chuyện với mọi người
            </p>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className={`border rounded-xl backdrop-blur-sm shadow-lg overflow-hidden transition-all duration-300 ${getThemeClasses()}`}>
      {/* Chat Header with Gradient */}
      <div className="p-4 sm:p-5 border-b bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-red-500/10 dark:from-amber-500/20 dark:via-orange-500/20 dark:to-red-500/20 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg">
              <Users className="h-5 w-5 text-white" />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-800"></div>
          </div>
          <div>
            <h3 className={`font-bold flex items-center gap-2 text-base sm:text-lg ${getMessageTextClasses()}`}>
              Chat Cộng Đồng
              <Sparkles className="h-4 w-4 text-amber-500 animate-pulse" />
            </h3>
            <p className={`text-xs ${getMutedTextClasses()}`}>
              {messages.length > 0 ? `${messages.length} tin nhắn` : 'Chưa có tin nhắn'}
            </p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setShowSettings(!showSettings)}
          aria-label="Chat settings"
          className={`min-h-[44px] min-w-[44px] rounded-full hover:bg-amber-500/10 transition-all duration-200 ${theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : ''}`}
        >
          <Settings className="h-5 w-5" />
        </Button>
      </div>
      
      {/* Settings Panel with Animation */}
      <AnimatePresence>
        {showSettings && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className={`border-b p-4 sm:p-5 ${theme === 'dark' ? 'bg-gray-800/50' : 'bg-gradient-to-br from-amber-50/50 via-orange-50/50 to-red-50/50 dark:from-gray-900/50'} max-h-[60vh] overflow-y-auto`}
          >
            <div className="flex justify-between items-center mb-4">
              <h4 className={`font-bold flex items-center gap-2 text-base sm:text-lg ${getMessageTextClasses()}`}>
                <Settings className="h-5 w-5 text-amber-500" />
                Cài đặt Chat
              </h4>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setShowSettings(false)}
                aria-label="Close settings"
                className={`min-h-[44px] min-w-[44px] rounded-full hover:bg-amber-500/10 transition-all duration-200 ${theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : ''}`}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            
            <div className="space-y-5">
              {/* Theme Selection */}
              <div>
                <h5 className={`text-sm font-semibold mb-3 flex items-center gap-2 ${getMessageTextClasses()}`}>
                  <Palette className="h-4 w-4 text-amber-500" />
                  Giao diện
                </h5>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(['light', 'dark', 'blue', 'green', 'purple'] as ChatTheme[]).map((themeOption) => (
                    <Button
                      key={themeOption}
                      variant={theme === themeOption ? "default" : "outline"}
                      size="sm"
                      onClick={() => setTheme(themeOption)}
                      className={`min-h-[44px] rounded-lg transition-all duration-200 ${getButtonVariantClasses(theme === themeOption)} ${theme === themeOption ? 'shadow-md scale-105' : 'hover:scale-105'}`}
                    >
                      {themeOption === 'light' && '☀️ Sáng'}
                      {themeOption === 'dark' && '🌙 Tối'}
                      {themeOption === 'blue' && '💙 Xanh dương'}
                      {themeOption === 'green' && '💚 Xanh lá'}
                      {themeOption === 'purple' && '💜 Tím'}
                    </Button>
                  ))}
                </div>
              </div>
              
              {/* Size Selection */}
              <div>
                <h5 className={`text-sm font-semibold mb-3 ${getMessageTextClasses()}`}>Kích thước chữ</h5>
                <div className="flex gap-2 flex-wrap">
                  {(['small', 'medium', 'large'] as ChatSize[]).map((sizeOption) => (
                    <Button
                      key={sizeOption}
                      variant={size === sizeOption ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSize(sizeOption)}
                      className={`min-h-[44px] flex-1 sm:flex-none rounded-lg transition-all duration-200 ${getButtonVariantClasses(size === sizeOption)} ${size === sizeOption ? 'shadow-md scale-105' : 'hover:scale-105'}`}
                    >
                      {sizeOption === 'small' && 'Nhỏ'}
                      {sizeOption === 'medium' && 'Vừa'}
                      {sizeOption === 'large' && 'Lớn'}
                    </Button>
                  ))}
                </div>
              </div>
              
              {/* Message Opacity */}
              <div>
                <h5 className={`text-sm font-semibold mb-3 ${getMessageTextClasses()}`}>Độ mờ tin nhắn</h5>
                <div className="flex items-center gap-3">
                  <span className={`text-xs ${getMutedTextClasses()}`}>0%</span>
                  <Input
                    type="range"
                    min="20"
                    max="100"
                    step="10"
                    value={messageOpacity}
                    onChange={(e) => setMessageOpacity(Number(e.target.value))}
                    className="flex-1 cursor-pointer"
                  />
                  <span className={`text-xs ${getMutedTextClasses()}`}>100%</span>
                  <span className={`text-sm font-semibold w-12 text-center px-2 py-1 rounded-md bg-amber-500/10 ${getMessageTextClasses()}`}>{messageOpacity}%</span>
                </div>
              </div>
              
              {/* Notifications */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-background/50 border">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${enableNotifications ? 'bg-amber-500/20' : 'bg-gray-200 dark:bg-gray-700'}`}>
                    <Bell className={`h-4 w-4 ${enableNotifications ? 'text-amber-600' : getMessageTextClasses()}`} />
                  </div>
                  <span className={`text-sm font-medium ${getMessageTextClasses()}`}>Thông báo</span>
                </div>
                <Button
                  variant={enableNotifications ? "default" : "outline"}
                  size="sm"
                  onClick={() => setEnableNotifications(!enableNotifications)}
                  className={`rounded-lg transition-all duration-200 ${getButtonVariantClasses(enableNotifications)}`}
                >
                  {enableNotifications ? '✓ Bật' : '✗ Tắt'}
                </Button>
              </div>
              
              {/* Sound */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-background/50 border">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${enableSound ? 'bg-amber-500/20' : 'bg-gray-200 dark:bg-gray-700'}`}>
                    {enableSound ? 
                      <Volume2 className={`h-4 w-4 text-amber-600`} /> : 
                      <VolumeX className={`h-4 w-4 ${getMessageTextClasses()}`} />
                    }
                  </div>
                  <span className={`text-sm font-medium ${getMessageTextClasses()}`}>Âm thanh</span>
                </div>
                <Button
                  variant={enableSound ? "default" : "outline"}
                  size="sm"
                  onClick={() => setEnableSound(!enableSound)}
                  className={`rounded-lg transition-all duration-200 ${getButtonVariantClasses(enableSound)}`}
                >
                  {enableSound ? '✓ Bật' : '✗ Tắt'}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Messages Area with Enhanced Styling */}
      <ScrollArea className="h-[350px] sm:h-[450px] p-4 sm:p-5 bg-gradient-to-b from-transparent to-muted/5" ref={scrollAreaRef}>
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {messages.map((message, index) => (
              <motion.div 
                key={message.id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className={`flex gap-3 ${message.userId === currentUserId ? 'flex-row-reverse' : ''}`}
              >
                <Avatar className="h-8 w-8 sm:h-9 sm:w-9 border-2 border-white dark:border-gray-700 shadow-md hover:scale-110 transition-transform duration-200">
                  <AvatarImage 
                    src={getAvatarUrl(message.user.avatarUrl)} 
                    alt={message.user.name}
                  />
                  <AvatarFallback className="bg-gradient-to-br from-amber-400 to-orange-500 text-white text-xs font-bold">
                    {getInitials(message.user.name)}
                  </AvatarFallback>
                </Avatar>
                <div className={`max-w-[85%] sm:max-w-[75%] ${message.userId === currentUserId ? 'text-right' : ''}`}>
                  <div className={`text-xs mb-1.5 flex items-center gap-2 ${message.userId === currentUserId ? 'justify-end' : ''} ${getMutedTextClasses()}`}>
                    <span className="font-semibold">{message.user.name}</span>
                    {isAdminUser && (
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        message.user.role === 'ADMIN' 
                          ? theme === 'dark' 
                            ? 'bg-red-900/50 text-red-200 border border-red-700' 
                            : 'bg-gradient-to-r from-red-100 to-red-200 text-red-800 dark:bg-red-900/30 dark:text-red-200' 
                          : theme === 'dark' 
                            ? 'bg-blue-900/50 text-blue-200 border border-blue-700' 
                            : 'bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200'
                      }`}>
                        {message.user.role === 'ADMIN' ? '👑 Admin' : '👤 User'}
                      </span>
                    )}
                  </div>
                  
                  <motion.div 
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.2 }}
                    className={`rounded-2xl px-4 py-2.5 sm:px-5 sm:py-3 text-sm sm:text-base shadow-md ${
                      message.userId === currentUserId
                        ? `${getUserMessageBgClass()} text-white rounded-tr-none bg-gradient-to-br from-amber-500 to-orange-600` 
                        : `${getOtherMessageBgClass()} ${getMessageTextClasses()} rounded-tl-none`
                    } ${getMessageOpacityClass()} ${getSizeClasses()}`}
                  >
                    {message.content}
                  </motion.div>
                  

                  <div className={`text-xs mt-1.5 ${getMutedTextClasses()}`}>
                    {new Date(message.createdAt).toLocaleTimeString('vi-VN', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {messages.length === 0 && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`text-center py-12 ${getMutedTextClasses()}`}
            >
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30 flex items-center justify-center">
                  <Zap className="h-8 w-8 text-amber-500" />
                </div>
                <p className="text-sm font-medium">Chưa có tin nhắn nào</p>
                <p className="text-xs">Hãy bắt đầu cuộc trò chuyện!</p>
              </div>
            </motion.div>
          )}
        </div>
      </ScrollArea>
      
      {/* Message Input with Enhanced Design */}
      <div className="p-4 sm:p-5 border-t bg-gradient-to-t from-muted/10 to-transparent">
        <div className="flex gap-3">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="✍️ Nhập tin nhắn..."
            className={`flex-1 min-h-[48px] text-base rounded-xl border-2 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all duration-200 ${
              theme === 'dark' 
                ? 'bg-gray-800/50 border-gray-700 text-white placeholder-gray-400' 
                : 'bg-white/50 border-gray-200'
            }`}
            disabled={isLoading}
          />
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button 
              onClick={sendMessage}
              disabled={!newMessage.trim() || isLoading}
              size="icon"
              className={`min-h-[48px] min-w-[48px] rounded-xl shadow-lg transition-all duration-200 ${
                !newMessage.trim() || isLoading
                  ? 'bg-gray-300 dark:bg-gray-700 cursor-not-allowed'
                  : theme === 'dark' 
                    ? 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700' 
                    : 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700'
              }`}
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </Button>
          </motion.div>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <p className={`text-xs ${getMutedTextClasses()}`}>
            Nhấn <kbd className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">Enter</kbd> để gửi
          </p>
          {newMessage.length > 0 && (
            <p className={`text-xs ${getMutedTextClasses()}`}>
              {newMessage.length} ký tự
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default ChatBox;