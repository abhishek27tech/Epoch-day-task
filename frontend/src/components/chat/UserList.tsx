import { useState, useEffect } from 'react';
import { 
  List,
  ListItemButton,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
  Badge,
  Box,
  CircularProgress,
  Divider,
  Chip
} from '@mui/material';
import { 
  Group as GroupIcon,
  Circle as CircleIcon 
} from '@mui/icons-material';
import type { User } from '../../types/models';
import { chatApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { safeApiCall } from '../../utils/apiUtils';

interface UserListProps {
  selectedUserId: number | null;
  onSelectUser: (userId: number) => void;
}

const UserList: React.FC<UserListProps> = ({ selectedUserId, onSelectUser }) => {
  const { isAuthenticated, user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    if (isAuthenticated && user) {
      fetchUsers();
    } else {
      setUsers([]);
      setIsLoading(false);
    }
  }, [isAuthenticated, user]);
  
  const fetchUsers = async () => {
    if (!isAuthenticated || !user) {
      setUsers([]);
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    try {
      // Use safe API call to prevent auth errors
      const usersList = await safeApiCall(
        () => chatApi.getOnlineUsers(),
        [] as User[]
      );
      setUsers(usersList);
      setError(null);
    } catch (err) {
      console.error('Error fetching users:', err);
      // Don't show error to user - just show empty state
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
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
  
  if (isLoading) {
    return (
      <Box className="flex justify-center p-4">
        <CircularProgress size={24} />
      </Box>
    );
  }
  
  if (error) {
    return (
      <Box className="p-4 text-center text-red-500">
        <Typography variant="body2">{error}</Typography>
      </Box>
    );
  }
  
  if (users.length === 0) {
    return (
      <Box className="p-4 text-center text-gray-500">
        <Typography variant="body2">No users available</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100%', bgcolor: '#1E1E1E', display: 'flex', flexDirection: 'column' }}>
      {/* Header - Clean and consolidated */}
      <Box sx={{ p: 3, borderBottom: 1, borderColor: '#333', flexShrink: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h6" sx={{ fontWeight: 600, color: 'white', fontSize: '1.125rem' }}>
            Messages
          </Typography>
          <Typography variant="caption" sx={{ color: '#A1A1A1', fontSize: '0.75rem', bgcolor: '#2A2A2A', px: 1.5, py: 0.5, borderRadius: 1 }}>
            {users.length + 1} conversations
          </Typography>
        </Box>
      </Box>

      {/* Scrollable list container */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
        <List className="px-0 py-1">
        {/* Global Chat */}
        <ListItemButton 
          selected={selectedUserId === null}
          onClick={() => onSelectUser(0)}
          sx={{
            mx: 2,
            mb: 1,
            borderRadius: 2,
            transition: 'all 0.2s ease',
            '&.Mui-selected': {
              backgroundColor: '#3B82F6',
              boxShadow: '0 0 20px rgba(59, 130, 246, 0.3)',
              '&:hover': {
                backgroundColor: '#3B82F6',
              },
              '& .MuiTypography-root': {
                color: 'white',
              },
              '& .MuiChip-root': {
                bgcolor: 'rgba(255, 255, 255, 0.2)',
                color: 'white',
              },
            },
            '&:hover': {
              backgroundColor: '#2A2A2A',
              transform: 'translateX(2px)',
            },
          }}
        >
          <ListItemAvatar>
            <Avatar 
              sx={{ 
                width: 40, 
                height: 40,
                bgcolor: '#3B82F6'
              }}
            >
              <GroupIcon sx={{ fontSize: 20, color: 'white' }} />
            </Avatar>
          </ListItemAvatar>
          <ListItemText 
            primary={
              <Typography variant="subtitle2" sx={{ fontWeight: 'bold', color: 'white' }}>
                Global Chat
              </Typography>
            } 
            secondary={
              <Typography variant="caption" sx={{ color: '#A1A1A1' }}>
                Chat with everyone
              </Typography>
            }
          />
          <Chip 
            label="Everyone" 
            size="small" 
            sx={{ 
              height: 20, 
              fontSize: '0.7rem',
              bgcolor: 'rgba(59, 130, 246, 0.2)',
              color: 'white'
            }}
          />
        </ListItemButton>

        <Divider sx={{ mx: 4, my: 2, borderColor: '#333' }} />
        
        {/* User Chats - More compact */}
        {users.map((user) => (
          <ListItemButton 
            key={user.id}
            selected={selectedUserId === user.id}
            onClick={() => onSelectUser(user.id)}
            sx={{
              mx: 2,
              mb: 1,
              borderRadius: 2,
              transition: 'all 0.2s ease',
              '&.Mui-selected': {
                backgroundColor: '#3B82F6',
                boxShadow: '0 0 20px rgba(59, 130, 246, 0.3)',
                '&:hover': {
                  backgroundColor: '#3B82F6',
                },
                '& .MuiTypography-root': {
                  color: 'white',
                },
              },
              '&:hover': {
                backgroundColor: '#2A2A2A',
                transform: 'translateX(2px)',
              },
            }}
          >
            <ListItemAvatar>
              <Badge
                overlap="circular"
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                badgeContent={
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      bgcolor: '#10B981',
                      borderRadius: '50%',
                      border: 2,
                      borderColor: '#1E1E1E'
                    }}
                  />
                }
              >
                <Avatar 
                  sx={{ 
                    width: 40, 
                    height: 40,
                    backgroundColor: getAvatarColor(user.username),
                    fontWeight: 'bold',
                    fontSize: '0.9rem'
                  }}
                >
                  {getInitials(user.username)}
                </Avatar>
              </Badge>
            </ListItemAvatar>
            <ListItemText 
              primary={
                <Typography variant="subtitle2" sx={{ fontWeight: 'bold', color: 'white' }}>
                  {user.username}
                </Typography>
              } 
              secondary={
                <Typography variant="caption" sx={{ color: '#A1A1A1' }}>
                  {user.role} • Online
                </Typography>
              }
            />
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
              <Typography variant="caption" sx={{ color: '#A1A1A1', fontSize: '0.75rem' }}>
                Now
              </Typography>
            </Box>
          </ListItemButton>
        ))}
        </List>
      </Box>
    </Box>
  );
};

export default UserList;
