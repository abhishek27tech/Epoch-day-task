import React from 'react';
import { 
  Box, 
  Typography, 
  ListItem, 
  IconButton, 
  Tooltip
} from '@mui/material';
import { 
  CheckCircle, 
  Notifications, 
  Task, 
  Forum, 
  EmojiEvents, 
  GroupAdd, 
  Info
} from '@mui/icons-material';
import type { Notification, NotificationType } from '../../types/models';
import { formatDistanceToNow } from 'date-fns';

interface NotificationItemProps {
  notification: Notification;
  onMarkAsRead: (id: number) => void;
}

const NotificationItem: React.FC<NotificationItemProps> = ({ 
  notification, 
  onMarkAsRead 
}) => {
  // Function to get icon based on notification type
  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 'TaskAssigned':
        return <Task color="primary" />;
      case 'TaskUpdated':
        return <Task color="info" />;
      case 'ProjectCreated':
      case 'ProjectUpdated':
        return <GroupAdd color="info" />;
      case 'AchievementEarned':
        return <EmojiEvents color="warning" />;
      case 'Message':
        return <Forum color="success" />;
      default:
        return <Info color="action" />;
    }
  };
  
  // Function to format relative time
  const formatRelativeTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'some time ago';
    }
  };

  return (
    <ListItem 
      alignItems="flex-start"
      className={`rounded-md mb-1 ${notification.isRead ? 'bg-white' : 'bg-blue-50'}`}
      secondaryAction={
        !notification.isRead && (
          <Tooltip title="Mark as read">
            <IconButton 
              edge="end" 
              aria-label="mark as read"
              onClick={() => onMarkAsRead(notification.id)}
            >
              <CheckCircle fontSize="small" />
            </IconButton>
          </Tooltip>
        )
      }
    >
      <Box className="flex p-1">
        <Box className="mr-3 pt-1">
          {getNotificationIcon(notification.type)}
        </Box>
        <Box>
          <Typography variant="subtitle2" component="div">
            {notification.title}
          </Typography>
          {notification.message && (
            <Typography variant="body2" color="text.secondary">
              {notification.message}
            </Typography>
          )}
          <Typography variant="caption" color="text.secondary">
            {formatRelativeTime(notification.createdAt)}
          </Typography>
        </Box>
      </Box>
    </ListItem>
  );
};

export default NotificationItem;
