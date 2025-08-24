import React from 'react';
import { 
  Card, 
  CardContent, 
  Typography, 
  Box, 
  Tooltip
} from '@mui/material';
import {
  CheckCircle,
  Clock,
  Star,
  Zap,
  CheckSquare
} from 'react-feather';
import type { Achievement, UserAchievement } from '../../types/models';

// Map of achievement codes to icons
const achievementIcons: Record<string, React.ReactNode> = {
  'TASK_MASTER': <CheckSquare size={32} />,
  'WORKHORSE': <Clock size={32} />,
  'FIRST_TASK': <CheckCircle size={32} />,
  'STREAK_MASTER': <Zap size={32} />,
  'OVERACHIEVER': <Star size={32} />,
};

interface AchievementBadgeProps {
  achievement: Achievement | UserAchievement;
  earned?: boolean;
  showDate?: boolean;
}

const AchievementBadge: React.FC<AchievementBadgeProps> = ({ 
  achievement, 
  earned = false,
  showDate = false 
}) => {
  // Handle both Achievement and UserAchievement types
  const achievementData = 'achievement' in achievement 
    ? achievement.achievement 
    : achievement;
    
  // Get the icon based on achievement code or use a default
  const icon = achievementIcons[achievementData.code] || <Star size={32} />;
  
  // Format earned date if applicable
  const earnedDate = 'earnedAt' in achievement 
    ? new Date(achievement.earnedAt).toLocaleDateString() 
    : undefined;

  return (
    <Tooltip
      title={
        <React.Fragment>
          <Typography variant="subtitle2">{achievementData.name}</Typography>
          <Typography variant="body2">{achievementData.description}</Typography>
          {earnedDate && showDate && (
            <Typography variant="caption">Earned on: {earnedDate}</Typography>
          )}
        </React.Fragment>
      }
      arrow
    >
      <Card 
        className={`border ${earned ? 'border-yellow-500' : 'border-gray-300'} shadow-sm`}
        sx={{
          opacity: earned ? 1 : 0.6,
          transition: 'transform 0.2s',
          '&:hover': {
            transform: 'scale(1.05)',
          }
        }}
      >
        <CardContent className="flex flex-col items-center p-3">
          <Box 
            className={`p-2 rounded-full mb-2 ${
              earned ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {icon}
          </Box>
          <Typography 
            variant="subtitle2" 
            className="text-center font-medium"
            sx={{ fontSize: '0.75rem' }}
          >
            {achievementData.name}
          </Typography>
        </CardContent>
      </Card>
    </Tooltip>
  );
};

export default AchievementBadge;
