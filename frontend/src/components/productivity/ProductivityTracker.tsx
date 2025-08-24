import React, { useState, useEffect } from 'react';
import { 
    Box, 
    Button, 
    Card, 
    CardContent, 
    TextField, 
    Typography, 
    Grid,
    Alert,
    CircularProgress,
    Snackbar
} from '@mui/material';
import { Plus, Clock } from 'react-feather';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { format } from 'date-fns';
import type { WorkingHours, CreateWorkingHoursRequest } from '../../types/models';
import { productivityApi } from '../../services/api';

const ProductivityTracker = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [workingHours, setWorkingHours] = useState<WorkingHours[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Form state
  const [date, setDate] = useState<Date | null>(new Date());
  const [startTime, setStartTime] = useState<Date | null>(new Date(new Date().setHours(9, 0, 0, 0)));
  const [endTime, setEndTime] = useState<Date | null>(new Date(new Date().setHours(17, 0, 0, 0)));
  const [notes, setNotes] = useState<string>('');
  
  useEffect(() => {
    fetchWorkingHours();
  }, []);
  
  const fetchWorkingHours = async () => {
    setIsLoading(true);
    try {
      const response = await productivityApi.getMyWorkingHours();
      setWorkingHours(response.data);
    } catch (err) {
      console.error('Error fetching working hours:', err);
      setError('Failed to load working hours');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    if (!date || !startTime || !endTime) {
      setError('Please fill in all required fields');
      setIsLoading(false);
      return;
    }
    
    try {
      const newWorkingHours: CreateWorkingHoursRequest = {
        date: format(date, 'yyyy-MM-dd'),
        startTime: format(startTime, 'HH:mm'),
        endTime: format(endTime, 'HH:mm'),
        notes: notes || undefined
      };
      
      await productivityApi.createWorkingHours(newWorkingHours);
      setSuccess('Working hours recorded successfully!');
      
      // Reset form
      setNotes('');
      
      // Refresh the list
      fetchWorkingHours();
    } catch (err) {
      console.error('Error recording working hours:', err);
      setError('Failed to record working hours');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDelete = async (id: number) => {
    setIsLoading(true);
    try {
      await productivityApi.deleteWorkingHours(id);
      setSuccess('Working hours deleted successfully!');
      fetchWorkingHours();
    } catch (err) {
      console.error('Error deleting working hours:', err);
      setError('Failed to delete working hours');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box className="mt-4">
      <Snackbar 
        open={!!success} 
        autoHideDuration={6000} 
        onClose={() => setSuccess(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity="success" onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      </Snackbar>
      
      <Grid container spacing={4}>
        <Grid item xs={12} md={5}>
          <Card className="shadow-md">
            <CardContent>
              <Typography variant="h5" component="h2" className="mb-4">
                Record Working Hours
              </Typography>
              
              {error && (
                <Alert severity="error" className="mb-4">
                  {error}
                </Alert>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <Grid container spacing={3}>
                    <Grid size={{ xs: 12, md: 5 }}>
                        <Card>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    Start Time
                                </Typography>
                                <TextField
                                    type="time"
                                    value={startTime}
                                    onChange={(e) => setStartTime(e.target.value)}
                                    fullWidth
                                    InputProps={{
                                        startAdornment: <Clock size={20} style={{ marginRight: 8, color: 'inherit' }} />
                                    }}
                                />
                            </CardContent>
                        </Card>
                    </Grid>
                    
                    <Grid size={{ xs: 12, md: 7 }}>
                        <Card>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    End Time
                                </Typography>
                                <TextField
                                    type="time"
                                    value={endTime}
                                    onChange={(e) => setEndTime(e.target.value)}
                                    fullWidth
                                    InputProps={{
                                        startAdornment: <Clock size={20} style={{ marginRight: 8, color: 'inherit' }} />
                                    }}
                                />
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
                
                <Grid container spacing={3} sx={{ mt: 2 }}>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <DatePicker
                            label="Date"
                            value={date}
                            onChange={setDate}
                            renderInput={(params) => <TextField {...params} fullWidth />}
                        />
                    </Grid>
                    
                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextField
                            label="Notes"
                            multiline
                            rows={3}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            fullWidth
                        />
                    </Grid>
                </Grid>
                
                <Grid container spacing={3} sx={{ mt: 2 }}>
                    <Grid size={{ xs: 12 }}>
                        <Button
                            variant="contained"
                            color="primary"
                            fullWidth
                            disabled={isLoading}
                        >
                            {isLoading ? <CircularProgress size={24} /> : 'Record Hours'}
                        </Button>
                    </Grid>
                </Grid>
              </form>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={7}>
          <Card className="shadow-md">
            <CardContent>
              <Typography variant="h5" component="h2" className="mb-4">
                Recent Work Log
              </Typography>
              
              {isLoading && workingHours.length === 0 ? (
                <Box className="flex justify-center py-8">
                  <CircularProgress />
                </Box>
              ) : (
                <div className="space-y-3">
                  {workingHours.length === 0 ? (
                    <Typography className="text-gray-500 py-4 text-center">
                      No working hours recorded yet
                    </Typography>
                  ) : (
                    workingHours.map((hours) => (
                      <Card key={hours.id} className="border border-gray-200">
                        <CardContent className="flex justify-between items-start">
                          <div>
                            <Typography variant="h6" component="h3">
                              {hours.date}
                            </Typography>
                            <Typography className="text-gray-600">
                              {hours.startTime} - {hours.endTime} ({hours.duration})
                            </Typography>
                            {hours.notes && (
                              <Typography className="text-gray-700 mt-2">
                                {hours.notes}
                              </Typography>
                            )}
                          </div>
                          <Button 
                            color="error" 
                            size="small"
                            onClick={() => handleDelete(hours.id)}
                          >
                            Delete
                          </Button>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ProductivityTracker;
