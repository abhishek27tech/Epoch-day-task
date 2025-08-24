import { useState, useEffect } from 'react';
import { 
  Badge, 
  IconButton, 
  Popover, 
  List, 
  Box, 
  Typography, 
  Button, 
  Divider, 
  CircularProgress
} from '@mui/material';
import { Bell } from 'react-feather';
import type { Notification } from '../../types/models';
import { notificationsApi } from '../../services/api';
import NotificationItem from './NotificationItem';
import { useAuth } from '../../context/AuthContext';

const NotificationsPanel = () => {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Popover state
  const open = Boolean(anchorEl);
  
  const { isAuthenticated, user } = useAuth();
  
  // Only fetch notifications count when user is fully authenticated with user data
  useEffect(() => {
    // Only fetch if we have both authentication flag AND user data
    if (isAuthenticated && user) {
      // Add a delay to ensure auth is fully initialized
      const timer = setTimeout(() => {
        fetchUnreadCount();
      }, 1000); // 1 second delay
      
      return () => clearTimeout(timer);
    } else {
      setUnreadCount(0);
    }
  }, [isAuthenticated, user]); // Depend on both auth flag and user object
  
  const fetchUnreadCount = async () => {
    try {
      // Double-check authentication before making API call
      if (!isAuthenticated || !user) {
        console.log('Not fetching notification count - user not fully authenticated');
        return;
      }
      
      // Use safe API call with try-catch
      try {
        const response = await notificationsApi.getUnreadCount();
        setUnreadCount(response.data);
      } catch (innerErr) {
        // Silently fail on API errors
        console.log('API error in notification count, ignoring:', innerErr);
        setUnreadCount(0);
      }
    } catch (err) {
      console.error('Error in fetchUnreadCount:', err);
      // Don't propagate the error - just silently fail
      setUnreadCount(0);
    }
  };
  
  const fetchNotifications = async () => {
    // Don't even try if not authenticated
    if (!isAuthenticated || !user) {
      setNotifications([]);
      setError(null);
      return;
    }
    
    setIsLoading(true);
    try {
      // Use safe API call with try-catch
      try {
        const response = await notificationsApi.getMyNotifications(false, 10);
        setNotifications(response.data);
        setError(null);
      } catch (innerErr) {
        console.log('API error in notifications, showing empty list:', innerErr);
        setNotifications([]);
        setError(null); // Don't show error to user
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setNotifications([]);
      setError(null); // Don't show error to user
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
    fetchNotifications();
  };
  
  const handleClose = () => {
    setAnchorEl(null);
  };
  
  const handleMarkAsRead = async (id: number) => {
    // Don't attempt API call if not authenticated
    if (!isAuthenticated || !user) return;
    
    try {
      try {
        await notificationsApi.markAsRead(id);
      } catch (apiErr) {
        console.log('API error marking notification as read, updating UI only:', apiErr);
      }
      
      // Always update local state even if API call fails
      setNotifications(prevNotifications => 
        prevNotifications.map(notif => 
          notif.id === id ? { ...notif, isRead: true } : notif
        )
      );
      
      // Update unread count
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };
  
  const handleMarkAllAsRead = async () => {
    // Don't attempt API call if not authenticated
    if (!isAuthenticated || !user) return;
    
    try {
      try {
        await notificationsApi.markAllAsRead();
      } catch (apiErr) {
        console.log('API error marking all as read, updating UI only:', apiErr);
      }
      
      // Always update local state even if API call fails
      setNotifications(prevNotifications => 
        prevNotifications.map(notif => ({ ...notif, isRead: true }))
      );
      
      // Reset unread count
      setUnreadCount(0);
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
    }
  };

  return (
    <>
      <IconButton
        color="inherit"
        onClick={handleOpen}
        aria-label="notifications"
        aria-controls={open ? 'notifications-popover' : undefined}
        aria-haspopup="true"
      >
        <Badge badgeContent={unreadCount} color="error">
          <Bell size={24} />
        </Badge>
      </IconButton>
      
      <Popover
        id="notifications-popover"
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        className="mt-2"
      >
        <Box className="w-80 sm:w-96 max-h-[70vh]">
          <Box className="p-3 bg-gray-50 flex justify-between items-center">
            <Typography variant="h6">Notifications</Typography>
            {unreadCount > 0 && (
              <Button size="small" onClick={handleMarkAllAsRead}>
                Mark all as read
              </Button>
            )}
          </Box>
          
          <Divider />
          
          {isLoading ? (
            <Box className="flex justify-center p-4">
              <CircularProgress size={24} />
            </Box>
          ) : error ? (
            <Box className="p-4 text-center text-red-500">
              {error}
            </Box>
          ) : notifications.length === 0 ? (
            <Box className="p-4 text-center text-gray-500">
              <Typography>No notifications</Typography>
            </Box>
          ) : (
            <List className="py-0 max-h-[400px] overflow-auto">
              {notifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onMarkAsRead={handleMarkAsRead}
                />
              ))}
            </List>
          )}
        </Box>
      </Popover>
    </>
  );
};

export default NotificationsPanel;
