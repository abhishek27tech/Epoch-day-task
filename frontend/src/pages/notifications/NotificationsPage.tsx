import { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  CircularProgress, 
  List, 
  Card, 
  CardContent,
  Button,
  Alert,
  Tabs,
  Tab
} from '@mui/material';
import type { Notification } from '../../types/models';
import { notificationsApi } from '../../services/api';
import NotificationItem from '../../components/notifications/NotificationItem';
import { useAuth } from '../../context/AuthContext';
import { safeApiCall } from '../../utils/apiUtils';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`notifications-tabpanel-${index}`}
      aria-labelledby={`notifications-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ pt: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `notifications-tab-${index}`,
    'aria-controls': `notifications-tabpanel-${index}`,
  };
}

const NotificationsPage = () => {
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchNotifications();
  }, [activeTab, isAuthenticated]);

  const fetchNotifications = async () => {
    if (!isAuthenticated) {
      setNotifications([]);
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    try {
      const unreadOnly = activeTab === 1;
      const notificationData = await safeApiCall(
        () => notificationsApi.getMyNotifications(unreadOnly, 50),
        [] as Notification[]
      );
      setNotifications(notificationData);
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setError('Failed to load notifications');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAsRead = async (id: number) => {
    if (!isAuthenticated) return;
    
    try {
      await safeApiCall(
        () => notificationsApi.markAsRead(id),
        null
      );
      
      // Update local state
      setNotifications(prevNotifications => 
        prevNotifications.map(notif => 
          notif.id === id ? { ...notif, isRead: true } : notif
        )
      );
      
      // If we're on the unread tab, we might need to remove this item
      if (activeTab === 1) {
        fetchNotifications();
      }
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!isAuthenticated) return;
    
    try {
      await safeApiCall(
        () => notificationsApi.markAllAsRead(),
        null
      );
      
      // Update local state
      setNotifications(prevNotifications => 
        prevNotifications.map(notif => ({ ...notif, isRead: true }))
      );
      
      // If we're on the unread tab, we need to refresh
      if (activeTab === 1) {
        fetchNotifications();
      }
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };
  
  return (
    <Box className="p-4">
      <Box className="flex justify-between items-center mb-4">
        <Typography variant="h5" component="h1">
          Notifications
        </Typography>
        
        {notifications.some(n => !n.isRead) && (
          <Button 
            variant="outlined" 
            onClick={handleMarkAllAsRead}
          >
            Mark All as Read
          </Button>
        )}
      </Box>
      
      <Card className="shadow-md">
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs 
            value={activeTab} 
            onChange={handleTabChange} 
            aria-label="notification tabs"
          >
            <Tab label="All" {...a11yProps(0)} />
            <Tab label="Unread" {...a11yProps(1)} />
          </Tabs>
        </Box>
        
        <CardContent>
          <TabPanel value={activeTab} index={0}>
            {renderNotificationList()}
          </TabPanel>
          <TabPanel value={activeTab} index={1}>
            {renderNotificationList()}
          </TabPanel>
        </CardContent>
      </Card>
    </Box>
  );
  
  function renderNotificationList() {
    if (isLoading) {
      return (
        <Box className="flex justify-center py-8">
          <CircularProgress />
        </Box>
      );
    }

    if (error) {
      return (
        <Alert severity="error" className="mb-4">
          {error}
        </Alert>
      );
    }

    if (notifications.length === 0) {
      return (
        <Box className="py-8 text-center text-gray-500">
          <Typography>
            {activeTab === 0 ? 'No notifications' : 'No unread notifications'}
          </Typography>
        </Box>
      );
    }

    return (
      <List className="py-0">
        {notifications.map((notification) => (
          <NotificationItem
            key={notification.id}
            notification={notification}
            onMarkAsRead={handleMarkAsRead}
          />
        ))}
      </List>
    );
  }
};

export default NotificationsPage;
