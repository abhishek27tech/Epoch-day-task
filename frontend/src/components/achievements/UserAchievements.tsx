import { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  CircularProgress, 
  Grid,
  Card,
  CardContent,
  Alert,
  Divider
} from '@mui/material';
import type { Achievement, UserAchievement as UserAchievementType } from '../../types/models';
import { achievementsApi } from '../../services/api';
import AchievementBadge from './AchievementBadge';
import { useAuth } from '../../context/AuthContext';
import { safeApiCall } from '../../utils/apiUtils';

interface UserAchievementsProps {
  userId?: number;
  showTitle?: boolean;
}

const UserAchievements: React.FC<UserAchievementsProps> = ({ 
  userId, 
  showTitle = true 
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [userAchievements, setUserAchievements] = useState<UserAchievementType[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    loadAchievements();
  }, [userId]);
  
  const { isAuthenticated } = useAuth();
  
  const loadAchievements = async () => {
    if (!isAuthenticated) {
      setAchievements([]);
      setUserAchievements([]);
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    try {
      // Get all possible achievements using safe API call
      const allAchievements = await safeApiCall(
        () => achievementsApi.getAllAchievements(),
        [] as Achievement[]
      );
      setAchievements(allAchievements);
      
      // Get user's earned achievements
      let userAchievementsData: UserAchievementType[] = [];
      
      if (userId) {
        // Get achievements for a specific user
        userAchievementsData = await safeApiCall(
          () => achievementsApi.getUserAchievements(userId),
          [] as UserAchievementType[]
        );
      } else {
        // Get current user's achievements
        userAchievementsData = await safeApiCall(
          () => achievementsApi.getMyAchievements(),
          [] as UserAchievementType[]
        );
      }
      
      setUserAchievements(userAchievementsData);
    } catch (err) {
      console.error('Error loading achievements:', err);
      setError('Failed to load achievements');
    } finally {
      setIsLoading(false);
    }
  };
  
  const renderAchievementGrid = () => {
    // Create a map of earned achievements for quick lookup
    const earnedMap = new Map(userAchievements.map(ua => [ua.achievement.code, ua]));
    
    return (
      <Grid container spacing={2}>
        {achievements.map(achievement => {
          const isEarned = earnedMap.has(achievement.code);
          const userAchievement = earnedMap.get(achievement.code);
          
          return (
            <Grid style={{ 
              gridColumn: {
                xs: 'span 4', 
                sm: 'span 3', 
                md: 'span 2'
              }
            }} key={achievement.id}>
              <AchievementBadge 
                achievement={isEarned ? userAchievement! : achievement} 
                earned={isEarned}
                showDate={true}
              />
            </Grid>
          );
        })}
      </Grid>
    );
  };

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

  return (
    <Card className="shadow-md">
      <CardContent>
        {showTitle && (
          <>
            <Typography variant="h6" component="h2" className="mb-2">
              Achievements
            </Typography>
            <Divider className="mb-4" />
          </>
        )}
        
        {achievements.length === 0 ? (
          <Typography className="text-gray-500 py-4 text-center">
            No achievements available
          </Typography>
        ) : userAchievements.length === 0 ? (
          <Box className="py-4">
            <Typography className="text-gray-500 mb-2 text-center">
              No achievements earned yet
            </Typography>
            <Typography className="text-sm text-gray-400 text-center">
              Keep working to unlock badges!
            </Typography>
          </Box>
        ) : (
          <Box>
            <Box className="mb-4">
              <Typography variant="subtitle1" className="font-medium mb-2">
                Earned {userAchievements.length} of {achievements.length} achievements
              </Typography>
            </Box>
            {renderAchievementGrid()}
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default UserAchievements;
