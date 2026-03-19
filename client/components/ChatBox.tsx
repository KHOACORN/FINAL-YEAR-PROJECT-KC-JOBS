import { useState, useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send, Settings, X, Sun, Moon, Palette, Bell, Volume2, VolumeX, Smile, Heart, ThumbsUp, Laugh, Frown, Angry, Plus } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { toast } from "sonner";
import { useChatNotifications } from "@/hooks/useChatNotifications";
import { adminAuthApi } from "@/lib/adminApi";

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
      <div className={`border rounded-lg p-4 ${getThemeClasses()}`}>
        <p className={`text-center text-sm ${getMutedTextClasses()}`}>
          Đăng nhập để tham gia trò chuyện
        </p>
      </div>
    );
  }

  return (
    <div className={`border rounded-lg backdrop-blur-sm shadow-sm ${getThemeClasses()}`}>
      {/* Chat Header */}
      <div className="p-3 sm:p-4 border-b flex justify-between items-center">
        <h3 className={`font-semibold flex items-center gap-2 text-sm sm:text-base ${getMessageTextClasses()}`}>
          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
          Chat Cộng Đồng
        </h3>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setShowSettings(!showSettings)}
          aria-label="Chat settings"
          className={`min-h-[44px] min-w-[44px] ${theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : ''}`}
        >
          <Settings className="h-4 w-4" />
        </Button>
      </div>
      
      {/* Settings Panel */}
      {showSettings && (
        <div className={`border-b p-3 sm:p-4 ${theme === 'dark' ? 'bg-gray-800' : 'bg-muted/10'} max-h-[60vh] overflow-y-auto`}>
          <div className="flex justify-between items-center mb-3">
            <h4 className={`font-medium flex items-center gap-2 text-sm sm:text-base ${getMessageTextClasses()}`}>
              <Settings className="h-4 w-4" />
              Cài đặt Chat
            </h4>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setShowSettings(false)}
              aria-label="Close settings"
              className={`min-h-[44px] min-w-[44px] ${theme === 'dark' ? 'text-gray-300 hover:bg-gray-700' : ''}`}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="space-y-4">
            {/* Theme Selection */}
            <div>
              <h5 className={`text-sm font-medium mb-2 flex items-center gap-2 ${getMessageTextClasses()}`}>
                <Palette className="h-4 w-4" />
                Giao diện
              </h5>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(['light', 'dark', 'blue', 'green', 'purple'] as ChatTheme[]).map((themeOption) => (
                  <Button
                    key={themeOption}
                    variant={theme === themeOption ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTheme(themeOption)}
                    className={`min-h-[44px] ${getButtonVariantClasses(theme === themeOption)}`}
                  >
                    {themeOption === 'light' && 'Sáng'}
                    {themeOption === 'dark' && 'Tối'}
                    {themeOption === 'blue' && 'Xanh dương'}
                    {themeOption === 'green' && 'Xanh lá'}
                    {themeOption === 'purple' && 'Tím'}
                  </Button>
                ))}
              </div>
            </div>
            
            {/* Size Selection */}
            <div>
              <h5 className={`text-sm font-medium mb-2 ${getMessageTextClasses()}`}>Kích thước</h5>
              <div className="flex gap-2 flex-wrap">
                {(['small', 'medium', 'large'] as ChatSize[]).map((sizeOption) => (
                  <Button
                    key={sizeOption}
                    variant={size === sizeOption ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSize(sizeOption)}
                    className={`min-h-[44px] flex-1 sm:flex-none ${getButtonVariantClasses(size === sizeOption)}`}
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
              <h5 className={`text-sm font-medium mb-2 ${getMessageTextClasses()}`}>Độ mờ tin nhắn</h5>
              <div className="flex items-center gap-2">
                <span className={`text-xs ${getMutedTextClasses()}`}>0%</span>
                <Input
                  type="range"
                  min="20"
                  max="100"
                  step="10"
                  value={messageOpacity}
                  onChange={(e) => setMessageOpacity(Number(e.target.value))}
                  className="flex-1"
                />
                <span className={`text-xs ${getMutedTextClasses()}`}>100%</span>
                <span className={`text-xs w-10 ${getMutedTextClasses()}`}>{messageOpacity}%</span>
              </div>
            </div>
            
            {/* Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className={`h-4 w-4 ${getMessageTextClasses()}`} />
                <span className={`text-sm ${getMessageTextClasses()}`}>Thông báo</span>
              </div>
              <Button
                variant={enableNotifications ? "default" : "outline"}
                size="sm"
                onClick={() => setEnableNotifications(!enableNotifications)}
                className={getButtonVariantClasses(enableNotifications)}
              >
                {enableNotifications ? 'Bật' : 'Tắt'}
              </Button>
            </div>
            
            {/* Sound */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {enableSound ? 
                  <Volume2 className={`h-4 w-4 ${getMessageTextClasses()}`} /> : 
                  <VolumeX className={`h-4 w-4 ${getMessageTextClasses()}`} />
                }
                <span className={`text-sm ${getMessageTextClasses()}`}>Âm thanh</span>
              </div>
              <Button
                variant={enableSound ? "default" : "outline"}
                size="sm"
                onClick={() => setEnableSound(!enableSound)}
                className={getButtonVariantClasses(enableSound)}
              >
                {enableSound ? 'Bật' : 'Tắt'}
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {/* Messages Area */}
      <ScrollArea className="h-[300px] sm:h-96 p-3 sm:p-4" ref={scrollAreaRef}>
        <div className="space-y-3 sm:space-y-4">
          {messages.map((message) => (
            <div 
              key={message.id} 
              className={`flex gap-2 sm:gap-3 ${message.userId === currentUserId ? 'flex-row-reverse' : ''}`}
            >
              <Avatar className="h-7 w-7 sm:h-8 sm:w-8 border">
                <AvatarImage 
                  src={getAvatarUrl(message.user.avatarUrl)} 
                  alt={message.user.name}
                />
                <AvatarFallback className="bg-gradient-to-br from-amber-400 to-orange-500 text-white text-xs">
                  {getInitials(message.user.name)}
                </AvatarFallback>
              </Avatar>
              <div className={`max-w-[85%] sm:max-w-[80%] ${message.userId === currentUserId ? 'text-right' : ''}`}>
                <div className={`text-xs mb-1 flex items-center gap-2 ${getMutedTextClasses()}`}>
                  <span>{message.user.name}</span>
                  {isAdminUser && (
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                      message.user.role === 'ADMIN' 
                        ? theme === 'dark' 
                          ? 'bg-red-900/50 text-red-200 border border-red-700' 
                          : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200' 
                        : theme === 'dark' 
                          ? 'bg-blue-900/50 text-blue-200 border border-blue-700' 
                          : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200'
                    }`}>
                      {message.user.role === 'ADMIN' ? 'Admin' : 'User'}
                    </span>
                  )}
                </div>
                
                <div 
                  className={`rounded-2xl px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm ${
                    message.userId === currentUserId
                      ? `${getUserMessageBgClass()} text-white rounded-tr-none` 
                      : `${getOtherMessageBgClass()} ${getMessageTextClasses()} rounded-tl-none`
                  } ${getMessageOpacityClass()} ${getSizeClasses()}`}
                >
                  {message.content}
                </div>
                

                <div className={`text-xs mt-1 ${getMutedTextClasses()}`}>
                  {new Date(message.createdAt).toLocaleTimeString('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              </div>
            </div>
          ))}
          
          {messages.length === 0 && (
            <div className={`text-center py-8 ${getMutedTextClasses()}`}>
              Chưa có tin nhắn nào. Hãy bắt đầu cuộc trò chuyện!
            </div>
          )}
        </div>
      </ScrollArea>
      
      {/* Message Input */}
      <div className="p-3 sm:p-4 border-t relative">
        <div className="flex gap-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Nhập tin nhắn..."
            className={`flex-1 min-h-[44px] text-base ${
              theme === 'dark' 
                ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400' 
                : ''
            }`}
            disabled={isLoading}
          />
          <Button 
            onClick={sendMessage}
            disabled={!newMessage.trim() || isLoading}
            size="icon"
            className={`min-h-[44px] min-w-[44px] ${
              theme === 'dark' 
                ? 'bg-amber-600 hover:bg-amber-700' 
                : ''
            }`}
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default ChatBox;