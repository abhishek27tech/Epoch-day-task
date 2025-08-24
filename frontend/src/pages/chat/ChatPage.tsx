import { useState, useEffect } from 'react';
import { 
  Box, 
  Grid, 
  Paper, 
  Typography,
  Divider,
  useMediaQuery,
  useTheme,
  IconButton,
  Drawer,
  TextField
} from '@mui/material';
import { Menu, ArrowLeft, Paperclip, Smile, Send } from 'react-feather';
import UserList from '../../components/chat/UserList';
import ChatWindow from '../../components/chat/ChatWindow';
import { usersApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { safeApiCall } from '../../utils/apiUtils';

const ChatPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user, isAuthenticated } = useAuth();
  
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedUsername, setSelectedUsername] = useState('Global Chat');
  const [drawerOpen, setDrawerOpen] = useState(!isMobile);
  
  useEffect(() => {
    // Close drawer on mobile by default
    if (isMobile) {
      setDrawerOpen(false);
    } else {
      setDrawerOpen(true);
    }
  }, [isMobile]);

  // Add/remove chat-page class to body to prevent scrolling
  useEffect(() => {
    document.body.classList.add('chat-page');
    return () => {
      document.body.classList.remove('chat-page');
    };
  }, []);
  
  const handleSelectUser = async (userId: number) => {
    if (userId === 0) {
      // Global chat
      setSelectedUserId(null);
      setSelectedUsername('Global Chat');
    } else {
      setSelectedUserId(userId);
      
      if (isAuthenticated) {
        try {
          // Get user info using safe API call
          const userData = await safeApiCall(
            () => usersApi.getUser(userId),
            { username: `User #${userId}` }
          );
          setSelectedUsername(userData.username);
        } catch (err) {
          console.error('Error fetching user:', err);
          setSelectedUsername(`User #${userId}`);
        }
      } else {
        setSelectedUsername(`User #${userId}`);
      }
    }
    
    // Close drawer on mobile after selection
    if (isMobile) {
      setDrawerOpen(false);
    }
  };
  
  const toggleDrawer = () => {
    setDrawerOpen(!drawerOpen);
  };
  
  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <UserList 
        selectedUserId={selectedUserId} 
        onSelectUser={handleSelectUser} 
      />
    </Box>
  );
  
  return (
    <Box sx={{
      flexGrow: 1,
      display: 'flex',
      flexDirection: 'row',
      height: '100%',
      bgcolor: '#121212'
    }}>

      {/* --- MIDDLE PANEL: CONVERSATION LIST --- */}
      <Box sx={{
        width: '320px',
        flexShrink: 0,
        height: '100%',
        borderRight: '1px solid',
        borderColor: '#333',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#1E1E1E'
      }}>
        {/* Conversation List Header */}
        <Box sx={{ p: 2, flexShrink: 0, borderBottom: '1px solid', borderColor: '#333' }}>
          <Typography variant="h6" sx={{ color: 'white', fontWeight: 600 }}>Messages</Typography>
        </Box>
        {/* Conversation List */}
        <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
          <UserList 
            selectedUserId={selectedUserId} 
            onSelectUser={handleSelectUser} 
          />
        </Box>
      </Box>

      {/* --- RIGHT PANEL: CHAT WINDOW --- */}
      <Box sx={{
        flexGrow: 1,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#252525'
      }}>
        {/* Chat Header */}
        <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: '#333', flexShrink: 0, bgcolor: '#1E1E1E' }}>
          <Typography variant="h6" sx={{ color: 'white', fontWeight: 600 }}>
            {selectedUserId === null ? 'Global Chat' : selectedUsername}
          </Typography>
        </Box>

        {/* The Message List Area */}
        <Box sx={{
          flexGrow: 1,
          overflowY: 'auto',
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
        }}>
          {/* Messages will be rendered here by ChatWindow */}
          <ChatWindow 
            selectedUserId={selectedUserId} 
            selectedUsername={selectedUsername} 
          />
        </Box>

        {/* Message Input Area */}
        <Box sx={{ p: 2, borderTop: '1px solid', borderColor: '#333', flexShrink: 0, bgcolor: '#1E1E1E' }}>
          <form onSubmit={(e) => e.preventDefault()} style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
            {/* Attachment and emoji buttons */}
            <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
              <IconButton 
                size="small" 
                sx={{ 
                  color: '#A1A1A1',
                  '&:hover': {
                    bgcolor: '#2A2A2A',
                    color: 'white'
                  }
                }}
              >
                <Paperclip size={18} />
              </IconButton>
              <IconButton 
                size="small" 
                sx={{ 
                  color: '#A1A1A1',
                  '&:hover': {
                    bgcolor: '#2A2A2A',
                    color: 'white'
                  }
                }}
              >
                <Smile size={18} />
              </IconButton>
            </Box>
            
            {/* Message input field */}
            <TextField
              fullWidth
              placeholder="Type a message..."
              variant="standard"
              size="medium"
              multiline
              maxRows={4}
              InputProps={{ disableUnderline: true }}
              sx={{
                '& .MuiInputBase-root': {
                  backgroundColor: '#1E1E1E',
                  border: '1px solid',
                  borderColor: '#333',
                  borderRadius: '20px',
                  px: 4,
                  py: 2,
                  '&:hover': {
                    borderColor: '#A1A1A1',
                  },
                  '&.Mui-focused': {
                    borderColor: '#3B82F6',
                    boxShadow: '0 0 0 2px rgba(59, 130, 246, 0.1)',
                  },
                },
                '& .MuiInputBase-input': {
                  fontSize: '0.95rem',
                  lineHeight: 1.4,
                  color: 'white',
                  '&::placeholder': {
                    color: '#A1A1A1',
                    opacity: 0.7,
                  },
                },
              }}
            />
            
            {/* Send button */}
            <IconButton
              type="submit"
              color="primary"
              sx={{
                width: 44,
                height: 44,
                bgcolor: '#3B82F6',
                color: 'white',
                ml: 1,
                '&:hover': {
                  bgcolor: '#2563EB',
                  transform: 'scale(1.05)',
                },
                transition: 'all 0.2s ease-in-out',
              }}
            >
              <Send size={18} />
            </IconButton>
          </form>
        </Box>
      </Box>

    </Box>
  );
};

export default ChatPage;
