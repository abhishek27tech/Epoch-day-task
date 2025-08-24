import { useState, useEffect, useRef } from 'react';
import { 
  Box, 
  Paper, 
  Typography, 
  TextField, 
  IconButton, 
  CircularProgress,
  Avatar,
  Divider,
  useTheme
} from '@mui/material';
import { 
  Send,
  MoreVertical,
  Circle,
  Users,
  Paperclip,
  Smile
} from 'react-feather';
import { useAuth } from '../../context/AuthContext';
import { chatApi } from '../../services/api';
import { safeApiCall } from '../../utils/apiUtils';
import chatService from '../../services/chatService';
import type { ChatMessage } from '../../types/models';
import ChatMessageComponent from './ChatMessage';

interface ChatWindowProps {
  selectedUserId: number | null;
  selectedUsername: string;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ selectedUserId, selectedUsername }) => {
  const theme = useTheme();
  const { isAuthenticated, user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (!isAuthenticated || !user) return;

    const handleGlobalMessage = (message: ChatMessage) => {
      if (selectedUserId === null) {
        setMessages(prevMessages => [...prevMessages, message]);
        scrollToBottom();
      }
    };
    
    const handleDirectMessage = (message: ChatMessage) => {
      if (
        (selectedUserId !== null) && 
        ((message.senderId === selectedUserId) || (message.receiverId === selectedUserId))
      ) {
        setMessages(prevMessages => [...prevMessages, message]);
        scrollToBottom();
      }
    };
    
    chatService.onMessage(handleGlobalMessage);
    
    return () => {
      chatService.removeMessageHandler(handleGlobalMessage);
    };
  }, [selectedUserId, isAuthenticated, user]);
  
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchMessages();
    }
  }, [selectedUserId, isAuthenticated, user]);
  
  const fetchMessages = async () => {
    // Don't attempt if not authenticated
    if (!isAuthenticated || !user) {
      setMessages([]);
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      let chatMessages: ChatMessage[] = [];
      
      if (selectedUserId === null) {
        // Fetch global chat messages using safe API call
        chatMessages = await safeApiCall(
          () => chatApi.getGlobalChatHistory(50),
          [] as ChatMessage[]
        );
      } else {
        // Fetch direct messages between current user and selected user
        chatMessages = await safeApiCall(
          () => chatApi.getDirectMessages(selectedUserId, 50),
          [] as ChatMessage[]
        );
      }
      
      setMessages(chatMessages);
    } catch (err) {
      console.error('Error fetching messages:', err);
      // Don't show error to user - just show empty state
      setMessages([]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newMessage.trim() || !isAuthenticated || !user) return;
    
    setIsSending(true);
    try {
      try {
        if (selectedUserId === null) {
          // Send global message
          await chatService.sendMessage({ receiverId: undefined, content: newMessage });
        } else {
          // Send direct message
          await chatService.sendMessage({ receiverId: selectedUserId, content: newMessage });
        }
        
        // Clear message on success
        setNewMessage('');
        setError(null);
      } catch (apiErr) {
        console.error('API error sending message:', apiErr);
        // Don't show error to user - silently fail
      }
    } catch (err) {
      console.error('Error sending message:', err);
      // Don't show error to user - silently fail
    } finally {
      setIsSending(false);
    }
  };
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Generate initials for the avatar
  const getInitials = (name: string) => {
    return name.substring(0, 2).toUpperCase();
  };

  // Generate avatar color based on username
  const getAvatarColor = (username: string) => {
    const colors = [
      '#1976d2', '#388e3c', '#d32f2f', '#7b1fa2', '#f57c00',
      '#303f9f', '#c2185b', '#5d4037', '#455a64', '#ff6f00'
    ];
    const index = username.charCodeAt(0) % colors.length;
    return colors[index];
  };
  
  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100%', 
      width: '100%'
    }}>
      {/* Messages area - Takes remaining height */}
      <Box 
        sx={{ 
          flexGrow: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          px: theme.spacing(2),
          py: theme.spacing(2),
          minHeight: 0,
          scrollBehavior: 'smooth',
          '&::-webkit-scrollbar': {
            width: '8px',
          },
          '&::-webkit-scrollbar-track': {
            background: '#1E1E1E',
            borderRadius: '4px',
          },
          '&::-webkit-scrollbar-thumb': {
            background: '#333',
            borderRadius: '4px',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            background: '#A1A1A1',
          },
        }}
      >
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <CircularProgress size={32} />
          </Box>
        ) : error ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <Typography color="error">{error}</Typography>
          </Box>
        ) : messages.length === 0 ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100%', textAlign: 'center' }}>
            <Box sx={{ width: 80, height: 80, bgcolor: '#1E1E1E', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 6 }}>
              <Typography variant="h3" sx={{ color: '#A1A1A1' }}>
                💬
              </Typography>
            </Box>
            <Typography variant="h5" sx={{ color: 'white', mb: 3, fontWeight: 500 }}>
              No messages yet
            </Typography>
            <Typography variant="body1" sx={{ color: '#A1A1A1', maxWidth: 'md', lineHeight: 1.6 }}>
              {selectedUserId === null 
                ? 'Start the conversation in the global chat!'
                : `Start chatting with ${selectedUsername}!`
              }
            </Typography>
          </Box>
        ) : (
          <Box sx={{ '& > * + *': { mt: 2 } }}>
            {messages.map((message) => (
              <ChatMessageComponent 
                key={message.id} 
                message={message} 
                isGlobal={selectedUserId === null}
              />
            ))}
            <div ref={messagesEndRef} />
          </Box>
        )}
      </Box>
      
    </Box>
  );
};

export default ChatWindow;

