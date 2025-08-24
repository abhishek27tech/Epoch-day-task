import { useState, useEffect } from 'react';
import { 
    Box, 
    Typography, 
    Card, 
    CardContent, 
    Avatar, 
    Divider, 
    Chip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    CircularProgress,
    Alert,
    Button,
    IconButton,
    Stack
} from '@mui/material';
import { ArrowLeft } from 'react-feather';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { usersApi, tasksApi } from '../../services/api';
import type { Task, TaskStatus } from '../../types/models';
import { TaskStatusLabels } from '../../types/models';
import { format } from 'date-fns';

export default function DeveloperDetailPage() {
    const { userId } = useParams<{ userId: string }>();
    const navigate = useNavigate();
    const [tasks, setTasks] = useState<Task[]>([]);
    // Using 'all' as a special value or any of the valid TaskStatus values
    const [selectedStatus, setSelectedStatus] = useState<TaskStatus | 'all'>('all');

    // Fetch user details
    const { 
        data: user, 
        isLoading: isLoadingUser, 
        error: userError 
    } = useQuery({
        queryKey: ['user', userId],
        queryFn: async () => {
            if (!userId) throw new Error('User ID is required');
            const response = await usersApi.getUser(parseInt(userId));
            return response.data;
        },
    });

    // Fetch tasks for this user
    const { 
        data: tasksData, 
        isLoading: isLoadingTasks, 
        error: tasksError 
    } = useQuery({
        queryKey: ['userTasks', userId],
        queryFn: async () => {
            if (!userId) throw new Error('User ID is required');
            
            // Use our special method designed for getting user tasks
            // This will handle all the different edge cases
            const response = await tasksApi.getUserTasks(parseInt(userId));
            return response.data;
        },
        enabled: !!userId
    });

    useEffect(() => {
        if (tasksData) {
            setTasks(tasksData.items);
        }
    }, [tasksData]);

    const filteredTasks = selectedStatus === 'all' 
        ? tasks 
        : tasks.filter(task => task.status === selectedStatus);

    const getStatusColor = (status: TaskStatus) => {
        switch (status) {
            case 'Done': return 'success';
            case 'InProgress': return 'info'; 
            case 'Review': return 'primary';
            case 'YetToStart': return 'warning';
            default: return 'default';
        }
    };

    if (isLoadingUser) {
        return (
            <Box display="flex" justifyContent="center" p={4}>
                <CircularProgress />
            </Box>
        );
    }

    if (userError) {
        return <Alert severity="error">Failed to load developer details</Alert>;
    }

    return (
        <Box>
            <Box display="flex" alignItems="center" mb={3}>
                <IconButton onClick={() => navigate(-1)} sx={{ mr: 2 }}>
                                            <ArrowLeft size={20} />
                </IconButton>
                <Typography variant="h4">Developer Details</Typography>
            </Box>

            {user && (
                <Card sx={{ mb: 4 }}>
                    <CardContent>
                        <Box display="flex" alignItems="center" mb={2}>
                            <Avatar sx={{ width: 64, height: 64, mr: 2, bgcolor: 'primary.main' }}>
                                {user.username.charAt(0).toUpperCase()}
                            </Avatar>
                            <Box>
                                <Typography variant="h5">{user.username}</Typography>
                                <Typography variant="body2" color="textSecondary">
                                    Role: {user.role} • Joined: {format(new Date(user.createdAt), 'MMM dd, yyyy')}
                                </Typography>
                            </Box>
                        </Box>
                    </CardContent>
                </Card>
            )}

            <Typography variant="h5" gutterBottom>
                Tasks
            </Typography>

            <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                <Button 
                    variant={selectedStatus === 'all' ? 'contained' : 'outlined'}
                    onClick={() => setSelectedStatus('all')}
                >
                    All
                </Button>
                <Button 
                    variant={selectedStatus === 'YetToStart' ? 'contained' : 'outlined'}
                    color="warning"
                    onClick={() => setSelectedStatus('YetToStart')}
                >
                    {TaskStatusLabels.YetToStart}
                </Button>
                <Button 
                    variant={selectedStatus === 'InProgress' ? 'contained' : 'outlined'}
                    color="info"
                    onClick={() => setSelectedStatus('InProgress')}
                >
                    {TaskStatusLabels.InProgress}
                </Button>
                <Button 
                    variant={selectedStatus === 'Review' ? 'contained' : 'outlined'}
                    color="primary"
                    onClick={() => setSelectedStatus('Review')}
                >
                    {TaskStatusLabels.Review}
                </Button>
                <Button 
                    variant={selectedStatus === 'Done' ? 'contained' : 'outlined'}
                    color="success"
                    onClick={() => setSelectedStatus('Done')}
                >
                    {TaskStatusLabels.Done}
                </Button>
            </Stack>

            {isLoadingTasks ? (
                <Box display="flex" justifyContent="center" p={4}>
                    <CircularProgress />
                </Box>
            ) : tasksError ? (
                <Alert severity="error">Failed to load tasks</Alert>
            ) : filteredTasks.length > 0 ? (
                <TableContainer component={Paper}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Title</TableCell>
                                <TableCell>Project</TableCell>
                                <TableCell>Date</TableCell>
                                <TableCell>Time</TableCell>
                                <TableCell>Duration</TableCell>
                                <TableCell>Status</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredTasks.map(task => (
                                <TableRow 
                                    key={task.id}
                                    hover
                                    onClick={() => navigate(`/tasks/${task.id}`)}
                                    sx={{ cursor: 'pointer' }}
                                >
                                    <TableCell>{task.title}</TableCell>
                                    <TableCell>
                                        {task.projectName || 'No Project'}
                                    </TableCell>
                                    <TableCell>
                                        {format(new Date(task.date), 'MMM dd, yyyy')}
                                    </TableCell>
                                    <TableCell>
                                        {`${task.startTime} - ${task.endTime}`}
                                    </TableCell>
                                    <TableCell>{task.duration}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={TaskStatusLabels[task.status]}
                                            size="small"
                                            color={getStatusColor(task.status) as any}
                                        />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            ) : (
                <Alert severity="info">No tasks found for this developer</Alert>
            )}
        </Box>
    );
}
