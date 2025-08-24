import { Box, Grid, Typography } from '@mui/material';
import UserAchievements from '../../components/achievements/UserAchievements';
import Leaderboard from '../../components/achievements/Leaderboard';
import { useAuth } from '../../context/AuthContext';

const AchievementsPage = () => {
  const { isAuthenticated } = useAuth();
  
  return (
    <Box className="p-4">
      <Typography variant="h5" component="h1" className="mb-6">
        Achievements & Leaderboard
      </Typography>
      
      <Grid container spacing={4}>
        {/* Using style prop instead of item/xs/md props */}
        <Grid style={{ gridColumn: 'span 12' }}>
          <UserAchievements />
        </Grid>
        
        <Grid style={{ gridColumn: 'span 12' }}>
          <Leaderboard />
        </Grid>
      </Grid>
    </Box>
  );
};

export default AchievementsPage;
