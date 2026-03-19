import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { adminAuthApi } from "@/lib/adminApi";
import { Edit, Trash2, Save, X } from "lucide-react";

interface ChatMessage {
  id: string;
  content: string;
  createdAt: string;
  userId: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    avatarUrl?: string;
  };
}

export default function AdminChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");

  // Fetch all chat messages
  const fetchMessages = async () => {
    try {
      const token = adminAuthApi.getToken();
      if (!token) {
        toast.error("Unauthorized access");
        return;
      }

      const response = await fetch('/api/admin/chat/messages', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch messages');
      
      const data = await response.json();
      setMessages(data.messages || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error("Không thể tải tin nhắn");
    } finally {
      setLoading(false);
    }
  };

  // Delete a message
  const deleteMessage = async (messageId: string) => {
    try {
      const token = adminAuthApi.getToken();
      if (!token) {
        toast.error("Unauthorized access");
        return;
      }

      const response = await fetch(`/api/admin/chat/messages/${messageId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to delete message');
      
      setMessages(prev => prev.filter(msg => msg.id !== messageId));
      toast.success("Tin nhắn đã được xóa");
    } catch (error) {
      console.error('Error deleting message:', error);
      toast.error("Không thể xóa tin nhắn");
    }
  };

  // Start editing a message
  const startEditing = (message: ChatMessage) => {
    setEditingMessageId(message.id);
    setEditContent(message.content);
  };

  // Cancel editing
  const cancelEditing = () => {
    setEditingMessageId(null);
    setEditContent("");
  };

  // Save edited message
  const saveEdit = async (messageId: string) => {
    try {
      const token = adminAuthApi.getToken();
      if (!token) {
        toast.error("Unauthorized access");
        return;
      }

      const response = await fetch(`/api/admin/chat/messages/${messageId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ content: editContent.trim() }),
      });

      if (!response.ok) throw new Error('Failed to edit message');
      
      const data = await response.json();
      setMessages(prev => prev.map(msg => 
        msg.id === messageId ? data.message : msg
      ));
      
      setEditingMessageId(null);
      setEditContent("");
      toast.success("Tin nhắn đã được cập nhật");
    } catch (error) {
      console.error('Error editing message:', error);
      toast.error("Không thể cập nhật tin nhắn");
    }
  };

  // Load messages on component mount
  useEffect(() => {
    fetchMessages();
  }, []);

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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Quản lý Chat</h2>
        <Button onClick={fetchMessages} variant="outline">
          Làm mới
        </Button>
      </div>

      <div className="rounded-xl border border-slate-200/50 bg-white/80 dark:border-slate-700 dark:bg-slate-800/50">
        <ScrollArea className="h-[600px] p-4">
          <div className="space-y-4">
            {messages.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                Chưa có tin nhắn nào trong hệ thống.
              </div>
            ) : (
              messages.map((message) => (
                <div 
                  key={message.id} 
                  className="flex gap-3 p-4 rounded-lg border border-slate-200/50 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <Avatar className="h-10 w-10 border">
                    <AvatarImage 
                      src={getAvatarUrl(message.user.avatarUrl)} 
                      alt={message.user.name}
                    />
                    <AvatarFallback className="bg-gradient-to-br from-primary/20 to-accent/20 text-foreground dark:text-white">
                      {getInitials(message.user.name)}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-foreground">
                        {message.user.name}
                      </span>
                      <Badge 
                        variant={message.user.role === 'ADMIN' ? 'default' : 'secondary'}
                        className={message.user.role === 'ADMIN' ? 'bg-red-500' : ''}
                      >
                        {message.user.role === 'ADMIN' ? 'Admin' : 'User'}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(message.createdAt).toLocaleString('vi-VN')}
                      </span>
                    </div>
                    
                    {editingMessageId === message.id ? (
                      <div className="space-y-2">
                        <Input
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          className="w-full"
                        />
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            onClick={() => saveEdit(message.id)}
                            className="bg-green-500 hover:bg-green-600"
                          >
                            <Save className="h-4 w-4 mr-1" />
                            Lưu
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            onClick={cancelEditing}
                          >
                            <X className="h-4 w-4 mr-1" />
                            Hủy
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-foreground">{message.content}</p>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline" 
                            onClick={() => startEditing(message)}
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Sửa
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive" 
                            onClick={() => deleteMessage(message.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            Xóa
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}