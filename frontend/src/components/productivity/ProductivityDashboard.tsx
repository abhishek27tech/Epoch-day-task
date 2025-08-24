import React, { useState, useEffect } from 'react';
import { 
    Box, 
    Card, 
    CardContent, 
    Typography, 
    Grid,
    Alert,
    Divider,
    Button,
    Chip,
    CircularProgress
} from '@mui/material';
import { 
    TrendingUp,
    TrendingDown,
    Clock
} from 'react-feather';
import { format, parseISO, subDays } from 'date-fns';
import type { ProductivityStats } from '../../types/models';
import { productivityApi } from '../../services/api';

const ProductivityDashboard = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<ProductivityStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('week');
  
  useEffect(() => {
    fetchStats();
  }, [timeRange]);
  
  const fetchStats = async () => {
    setIsLoading(true);
    try {
      let startDate: string | undefined;
      
      switch (timeRange) {
        case 'week':
          startDate = format(subDays(new Date(), 7), 'yyyy-MM-dd');
          break;
        case 'month':
          startDate = format(subDays(new Date(), 30), 'yyyy-MM-dd');
          break;
        case 'year':
          startDate = format(subDays(new Date(), 365), 'yyyy-MM-dd');
          break;
      }
      
      const endDate = format(new Date(), 'yyyy-MM-dd');
      const response = await productivityApi.getMyProductivityStats(startDate, endDate);
      setStats(response.data);
    } catch (err) {
      console.error('Error fetching productivity stats:', err);
      setError('Failed to load productivity statistics');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Prepare data for charts
  const prepareHoursPerDayData = () => {
    if (!stats) return [];
    
    // Convert the record to an array of objects for recharts
    return Object.entries(stats.hoursPerDay)
      .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
      .map(([date, hours]) => ({
        date: format(parseISO(date), 'MMM dd'),
        hours: Number(hours.toFixed(2)),
      }));
  };
  
  const prepareWeekComparisonData = () => {
    if (!stats) return [];
    
    return [
      {
        name: 'Previous Week',
        hours: Number(stats.previousWeekHours.toFixed(2)),
      },
      {
        name: 'Current Week',
        hours: Number(stats.currentWeekHours.toFixed(2)),
      }
    ];
  };
  
  // Format percentage change for display
  const formatChangePercentage = () => {
    if (!stats) return '';
    
    const value = stats.changePercentage;
    const isPositive = value >= 0;
    
    return `${isPositive ? '+' : ''}${value.toFixed(2)}%`;
  };
  
  if (isLoading && !stats) {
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
    <Box className="mt-4">
      <Box className="flex justify-between items-center mb-6">
        <Typography variant="h5" component="h1">
          Productivity Dashboard
        </Typography>
        
        <Box>
          <Button 
            variant={timeRange === 'week' ? 'contained' : 'outlined'} 
            onClick={() => setTimeRange('week')}
            className="mr-2"
          >
            Week
          </Button>
          <Button 
            variant={timeRange === 'month' ? 'contained' : 'outlined'} 
            onClick={() => setTimeRange('month')}
            className="mr-2"
          >
            Month
          </Button>
          <Button 
            variant={timeRange === 'year' ? 'contained' : 'outlined'} 
            onClick={() => setTimeRange('year')}
          >
            Year
          </Button>
        </Box>
      </Box>
      
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card className="shadow-md h-full">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Total Hours This Month
              </Typography>
              <Typography variant="h3" color="primary">
                {stats?.totalHours ? stats.totalHours.toFixed(1) : '0.0'}h
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {stats?.totalTasksCompleted || 0} tasks completed
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid size={{ xs: 12, md: 4 }}>
          <Card className="shadow-md h-full">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Average Daily Hours
              </Typography>
              <Typography variant="h3" color="secondary">
                {stats?.averageDailyHours ? stats.averageDailyHours.toFixed(1) : '0.0'}h
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Per working day
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid size={{ xs: 12, md: 4 }}>
          <Card className="shadow-md h-full">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Productivity Score
              </Typography>
              <Typography variant="h3" color="success.main">
                {stats?.productivityScore ? stats.productivityScore.toFixed(0) : '0'}%
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Based on hours and tasks
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      <Grid size={{ xs: 12 }}>
        <Card className="shadow-md">
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Weekly Progress
            </Typography>
            {/* Add chart component here */}
            <Box sx={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'text.secondary' }}>
              Chart component placeholder
            </Box>
          </CardContent>
        </Card>
      </Grid>
      
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card className="shadow-md h-full">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Tasks by Status
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {stats?.tasksByStatus ? Object.entries(stats.tasksByStatus).map(([status, count]) => (
                  <Chip 
                    key={status} 
                    label={`${status}: ${count}`} 
                    size="small" 
                  />
                )) : <Chip label="No data" size="small" />}
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid size={{ xs: 12, md: 6 }}>
          <Card className="shadow-md h-full">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Activity
              </Typography>
              <Box sx={{ maxHeight: 200, overflow: 'auto' }}>
                {stats?.recentActivity ? stats.recentActivity.map((activity, index) => (
                  <Box key={index} sx={{ py: 1, borderBottom: index < stats.recentActivity.length - 1 ? '1px solid' : 'none', borderColor: 'divider' }}>
                    <Typography variant="body2">{activity}</Typography>
                  </Box>
                )) : <Typography variant="body2" color="text.secondary">No recent activity</Typography>}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ProductivityDashboard;
