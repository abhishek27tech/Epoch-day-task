import { useState, useEffect } from 'react';
import { 
  Card, 
  CardContent, 
  Typography, 
  Box, 
  CircularProgress, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Paper,
  Alert,
  Avatar
} from '@mui/material';
import { Award, Clock, CheckSquare, Star } from 'react-feather';
import type { LeaderboardEntry } from '../../types/models';
import { achievementsApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { safeApiCall } from '../../utils/apiUtils';

const Leaderboard = () => {
  const { currentUser, isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    fetchLeaderboard();
  }, [isAuthenticated]); // Re-fetch when auth state changes
  
  const fetchLeaderboard = async () => {
    if (!isAuthenticated) {
      setEntries([]);
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    try {
      // Use safe API call to handle authentication
      const leaderboard = await safeApiCall(
        () => achievementsApi.getLeaderboard(10), // Top 10 users
        { entries: [] }
      );
      setEntries(leaderboard.entries || []);
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
      setError('Failed to load leaderboard');
    } finally {
      setIsLoading(false);
    }
  };
  
  const generateInitials = (username: string) => {
    return username.substring(0, 2).toUpperCase();
  };
  
  const getRowColor = (userId: number) => {
    if (currentUser?.id === userId) {
      return 'rgba(25, 118, 210, 0.08)'; // Light blue highlight for current user
    }
    return undefined;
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
        <Box className="flex items-center mb-4">
          <Award size={24} style={{ marginRight: 8, color: 'inherit' }} />
          <Typography variant="h6" component="h2">
            Developer Leaderboard
          </Typography>
        </Box>
        
        {entries.length === 0 ? (
          <Typography className="text-gray-500 py-4 text-center">
            No leaderboard data available
          </Typography>
        ) : (
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Rank</TableCell>
                  <TableCell>Developer</TableCell>
                  <TableCell align="center">
                    <Box className="flex items-center justify-center">
                                                  <CheckSquare size={16} style={{ marginRight: 4, color: 'inherit' }} />
                      Tasks
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Box className="flex items-center justify-center">
                                                  <Clock size={16} style={{ marginRight: 4, color: 'inherit' }} />
                      Hours
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Box className="flex items-center justify-center">
                      <Star fontSize="small" className="mr-1" />
                      Achievements
                    </Box>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {entries.map((entry) => (
                  <TableRow 
                    key={entry.userId}
                    sx={{ backgroundColor: getRowColor(entry.userId) }}
                  >
                    <TableCell>
                      {entry.rank <= 3 ? (
                        <Box 
                          className={`flex items-center justify-center w-8 h-8 rounded-full ${
                            entry.rank === 1 ? 'bg-yellow-100' : 
                            entry.rank === 2 ? 'bg-gray-200' : 
                            'bg-amber-100'
                          }`}
                        >
                          <Typography className="font-bold">
                            {entry.rank}
                          </Typography>
                        </Box>
                      ) : (
                        entry.rank
                      )}
                    </TableCell>
                    <TableCell>
                      <Box className="flex items-center">
                        <Avatar 
                          className="mr-2" 
                          sx={{ 
                            bgcolor: 
                              entry.rank === 1 ? 'warning.main' : 
                              entry.rank === 2 ? 'grey.500' : 
                              entry.rank === 3 ? 'orange.300' : 
                              'primary.main'
                          }}
                        >
                          {generateInitials(entry.username)}
                        </Avatar>
                        <Typography>
                          {entry.username}
                          {currentUser?.id === entry.userId && ' (You)'}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="center">{entry.tasksCompleted}</TableCell>
                    <TableCell align="center">
                      <Box className="flex items-center justify-center">
                        <Typography>{entry.hoursWorked.toFixed(1)}</Typography>
                        <Typography className="text-xs ml-1 text-gray-500">
                          ({entry.totalDuration})
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="center">{entry.achievementsEarned}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </CardContent>
    </Card>
  );
};

export default Leaderboard;
