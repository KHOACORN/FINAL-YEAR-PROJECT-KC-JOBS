import { useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';

export function useChatNotifications() {
  const { user, token } = useAuth();
  const isAuthenticated = !!user && !!token;
  
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [lastMessageId, setLastMessageId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Poll for new messages
  useEffect(() => {
    if (!isAuthenticated || !token) return;
    
    let intervalId: NodeJS.Timeout;
    
    const checkForNewMessages = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('/api/chat/messages?limit=50', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (!response.ok) return;
        
        const data = await response.json();
        const messages = data.messages || [];
        
        if (messages.length > 0) {
          // Messages are already sorted oldest first from the backend
          const latestMessage = messages[messages.length - 1];
          
          // If we haven't recorded a last message ID yet, set it to the current latest
          // but don't increment unread count as this is the initialization
          if (!lastMessageId) {
            setLastMessageId(latestMessage.id);
            return;
          }
          
          // If the latest message is different from our last recorded one, 
          // it means there are new messages
          if (latestMessage.id !== lastMessageId) {
            // Count how many messages are newer than our last recorded message
            const lastMessageIndex = messages.findIndex((msg: any) => msg.id === lastMessageId);
            let newMessageCount = 0;
            
            if (lastMessageIndex === -1) {
              // If we can't find our last message, count all messages as new
              newMessageCount = messages.length;
            } else {
              // Count messages that came after our last message
              newMessageCount = messages.length - 1 - lastMessageIndex;
            }
            
            // Update to the actual latest message ID
            setLastMessageId(latestMessage.id);
            
            // Only increment if we found new messages
            if (newMessageCount > 0) {
              setUnreadMessages(prev => prev + newMessageCount);
            }
          }
        }
      } catch (error) {
        console.error('Error checking for new messages:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    // Check for new messages immediately
    checkForNewMessages();
    
    // Then check every 5 seconds (same as ChatBox polling interval)
    intervalId = setInterval(checkForNewMessages, 5000);
    
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isAuthenticated, token, lastMessageId]);
  
  // Reset unread count
  const resetUnreadCount = () => {
    setUnreadMessages(0);
  };
  
  // Mark messages as read
  const markAsRead = (messageId: string) => {
    setLastMessageId(messageId);
    resetUnreadCount();
  };

  return {
    unreadMessages,
    isLoading,
    resetUnreadCount,
    markAsRead
  };
}