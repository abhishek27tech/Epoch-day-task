import { Box, Typography, Avatar, Chip } from '@mui/material';
import { formatDistanceToNow } from 'date-fns';
import type { ChatMessage as ChatMessageType } from '../../types/models';
import { useAuth } from '../../context/AuthContext';

interface ChatMessageProps {
  message: ChatMessageType;
  isGlobal?: boolean;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, isGlobal = false }) => {
  const { user } = useAuth();
  const isCurrentUser = message.senderId === user?.id;
  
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
  
  // Format the timestamp
  const formatTimestamp = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
      
      if (diffInHours < 24) {
        return date.toLocaleTimeString('en-US', { 
          hour: 'numeric', 
          minute: '2-digit',
          hour12: true 
        });
      } else if (diffInHours < 48) {
        return 'Yesterday';
      } else {
        return date.toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric' 
        });
      }
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'some time ago';
    }
  };

  return (
    <Box 
      sx={{ 
        display: 'flex', 
        mb: 3, 
        justifyContent: isCurrentUser ? 'flex-end' : 'flex-start'
      }}
    >
      {!isCurrentUser && (
        <Avatar 
          sx={{ 
            mr: 3, 
            mt: 1,
            width: 32, 
            height: 32,
            backgroundColor: getAvatarColor(message.senderUsername),
            fontWeight: 'bold',
            fontSize: '0.8rem'
          }}
        >
          {getInitials(message.senderUsername)}
        </Avatar>
      )}
      
      <Box sx={{ display: 'flex', flexDirection: 'column', maxWidth: '75%' }}>
        {/* Username for global chat */}
        {isGlobal && !isCurrentUser && (
          <Typography 
            variant="caption" 
            sx={{ 
              fontWeight: 500, 
              color: '#A1A1A1', 
              mb: 1, 
              ml: 1, 
              fontSize: '0.75rem' 
            }}
          >
            {message.senderUsername}
          </Typography>
        )}
        
        {/* Message bubble */}
        <Box 
          sx={{
            backgroundColor: isCurrentUser ? '#3B82F6' : '#2A2A2A',
            color: 'white',
            borderRadius: '16px',
            padding: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            wordBreak: 'break-word',
            position: 'relative',
            maxWidth: '100%'
          }}
        >
          <Typography 
            variant="body2" 
            sx={{ 
              fontSize: '0.9rem',
              lineHeight: 1.4,
              color: 'white'
            }}
          >
            {message.content}
          </Typography>
          
          {/* Timestamp inside bubble */}
          <Typography 
            variant="caption" 
            sx={{ 
              position: 'absolute',
              bottom: '4px',
              right: '8px',
              fontSize: '0.65rem',
              color: isCurrentUser ? 'rgba(255,255,255,0.7)' : '#A1A1A1',
              fontWeight: 400
            }}
          >
            {formatTimestamp(message.sentAt)}
          </Typography>
        </Box>
      </Box>
      
      {isCurrentUser && (
        <Avatar 
          sx={{ 
            ml: 3, 
            mt: 1,
            width: 32, 
            height: 32,
            backgroundColor: getAvatarColor(message.senderUsername),
            fontWeight: 'bold',
            fontSize: '0.8rem'
          }}
        >
          {getInitials(message.senderUsername)}
        </Avatar>
      )}
    </Box>
  );
};

export default ChatMessage;
