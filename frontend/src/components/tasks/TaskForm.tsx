import { useEffect, useState, useMemo } from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
    Stack,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Alert,
    Divider,
    Typography,
    Chip,
} from '@mui/material';
import { styled } from '@mui/material/styles';

// Create custom grid components using styled
const GridContainer = styled(Box)(({ theme }) => ({
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: theme.spacing(2),
    [theme.breakpoints.up('sm')]: {
        gridTemplateColumns: 'repeat(2, 1fr)',
    }
}));

const GridItem = styled(Box)(({ theme }) => ({
    gridColumn: '1 / -1',  // Default full width
}));

const GridItemHalf = styled(Box)(({ theme }) => ({
    gridColumn: '1 / -1',  // Full width on mobile
    [theme.breakpoints.up('sm')]: {
        gridColumn: 'span 1',  // Half width on larger screens
    }
}));

import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useQuery } from '@tanstack/react-query';
import { 
    Task, 
    CreateTaskRequest, 
    TaskStatus, 
    TaskStatusLabels, 
    TaskPriority, 
    TaskPriorityLabels,
    TaskStatusColors,
    TaskPriorityColors
} from '../../types/models';
import { usersApi, projectsApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { format, addMinutes, differenceInMinutes, parse } from 'date-fns';

interface TaskFormProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (task: CreateTaskRequest) => void;
    initialData?: Task;
    isSubmitting?: boolean;
    error?: string;
}

export default function TaskForm({
    open,
    onClose,
    onSubmit,
    initialData,
    isSubmitting,
    error,
}: TaskFormProps) {
    const { isManager, user } = useAuth();
    const [formData, setFormData] = useState<CreateTaskRequest>({
        title: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
        startTime: '09:00',
        endTime: '17:00',
        projectId: undefined,
        projectName: '',
        priority: 'Medium',
        comments: '',
        status: 'YetToStart',
        manager: '',
        client: '',
    });

    // Fetch users with proper error handling and type safety
    const { data: usersResponse } = useQuery({
        queryKey: ['users'],
        queryFn: () => usersApi.getUsers(),
        enabled: isManager,
    });
    
    // Ensure users is always an array regardless of API response structure
    const users = useMemo(() => {
        if (!usersResponse) return [];
        // Handle case where API returns array directly
        if (Array.isArray(usersResponse)) return usersResponse;
        // Handle case where API returns object with data property
        if (usersResponse.data && Array.isArray(usersResponse.data)) return usersResponse.data;
        // Handle any other unexpected structure
        return [];
    }, [usersResponse]);
    
    // Fetch projects with proper error handling and type safety
    const { data: projectsResponse } = useQuery({
        queryKey: ['projects'],
        queryFn: () => projectsApi.getProjects(),
    });
    
    // Ensure projects is always an array regardless of API response structure
    const projects = useMemo(() => {
        if (!projectsResponse) return [];
        // Handle case where API returns array directly
        if (Array.isArray(projectsResponse)) return projectsResponse;
        // Handle case where API returns object with data property
        if (projectsResponse.data && Array.isArray(projectsResponse.data)) return projectsResponse.data;
        // Handle any other unexpected structure
        return [];
    }, [projectsResponse]);

    // Calculate duration whenever start or end time changes
    const duration = useMemo(() => {
        try {
            const startDate = parse(formData.startTime, 'HH:mm', new Date());
            const endDate = parse(formData.endTime, 'HH:mm', new Date());
            
            // If end time is before start time, assume it's the next day
            let endDateAdjusted = endDate;
            if (endDate < startDate) {
                endDateAdjusted = addMinutes(endDate, 24 * 60); // Add 24 hours
            }
            
            const minutes = differenceInMinutes(endDateAdjusted, startDate);
            const hours = Math.floor(minutes / 60);
            const remainingMinutes = minutes % 60;
            
            return `${hours}h ${remainingMinutes}m`;
        } catch (error) {
            return 'Invalid time';
        }
    }, [formData.startTime, formData.endTime]);

    useEffect(() => {
        if (initialData) {
            setFormData({
                title: initialData.title,
                description: initialData.description || '',
                date: initialData.date,
                startTime: initialData.startTime,
                endTime: initialData.endTime,
                assignedToUserId: initialData.createdById,
                projectId: initialData.projectId,
                projectName: initialData.projectName || '',
                priority: initialData.priority,
                comments: initialData.comments || '',
                status: initialData.status,
                manager: initialData.manager || '',
                client: initialData.client || '',
            });
        } else {
            // Set default values for new task
            setFormData({
                title: '',
                description: '',
                date: new Date().toISOString().split('T')[0],
                startTime: '09:00',
                endTime: '17:00',
                projectId: undefined,
                projectName: '',
                priority: 'Medium',
                comments: '',
                status: 'YetToStart',
                manager: user?.role === 'Manager' ? user.username : '',
                client: '',
            });
        }
    }, [initialData, user]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleDateChange = (date: Date | null) => {
        if (date) {
            setFormData(prev => ({
                ...prev,
                date: format(date, 'yyyy-MM-dd')
            }));
        }
    };

    const handleTimeChange = (time: Date | null, field: 'startTime' | 'endTime') => {
        if (time) {
            setFormData(prev => ({
                ...prev,
                [field]: format(time, 'HH:mm')
            }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>{initialData ? 'Edit Task' : 'Create New Task'}</DialogTitle>
            <form onSubmit={handleSubmit}>
                <DialogContent>
                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {error}
                        </Alert>
                    )}

                    <GridContainer>
                        <GridItemHalf>
                            <TextField
                                margin="dense"
                                name="title"
                                label="Task Title"
                                type="text"
                                fullWidth
                                required
                                value={formData.title}
                                onChange={handleInputChange}
                            />
                        </GridItemHalf>
                        
                        <GridItemHalf>
                            <LocalizationProvider dateAdapter={AdapterDateFns}>
                                <DatePicker
                                    label="Date"
                                    value={formData.date ? new Date(formData.date) : null}
                                    onChange={handleDateChange}
                                    slotProps={{
                                        textField: {
                                            fullWidth: true,
                                            margin: 'dense',
                                            required: true,
                                        }
                                    }}
                                />
                            </LocalizationProvider>
                        </GridItemHalf>
                        
                        <GridItem>
                            <TextField
                                margin="dense"
                                name="description"
                                label="Description"
                                multiline
                                rows={2}
                                fullWidth
                                value={formData.description}
                                onChange={handleInputChange}
                            />
                        </GridItem>
                        
                        <GridItemHalf>
                            <FormControl fullWidth margin="dense">
                                <InputLabel>Priority</InputLabel>
                                <Select
                                    name="priority"
                                    value={formData.priority}
                                    onChange={(e) => setFormData(prev => ({
                                        ...prev,
                                        priority: e.target.value as TaskPriority
                                    }))}
                                    label="Priority"
                                >
                                    {Object.entries(TaskPriorityLabels).map(([value, label]) => (
                                        <MenuItem key={value} value={value}>
                                            <Chip 
                                                label={label} 
                                                size="small" 
                                                color={TaskPriorityColors[value as TaskPriority] as any} 
                                                variant="outlined"
                                                sx={{ minWidth: 80 }}
                                            />
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </GridItemHalf>
                        
                        <GridItemHalf>
                            <FormControl fullWidth margin="dense">
                                <InputLabel>Status</InputLabel>
                                <Select
                                    name="status"
                                    value={formData.status}
                                    onChange={(e) => setFormData(prev => ({
                                        ...prev,
                                        status: e.target.value as TaskStatus
                                    }))}
                                    label="Status"
                                >
                                    {Object.entries(TaskStatusLabels).map(([value, label]) => (
                                        <MenuItem key={value} value={value}>
                                            <Chip 
                                                label={label} 
                                                size="small" 
                                                color={TaskStatusColors[value as TaskStatus] as any} 
                                                variant="outlined"
                                                sx={{ minWidth: 80 }}
                                            />
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </GridItemHalf>
                        
                        {isManager && (
                            <GridItemHalf>
                                <FormControl fullWidth margin="dense">
                                    <InputLabel>Assign To</InputLabel>
                                    <Select
                                        name="assignedToUserId"
                                        value={formData.assignedToUserId || ''}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            assignedToUserId: Number(e.target.value)
                                        }))}
                                        label="Assign To"
                                    >
                                        {users.map(user => (
                                            <MenuItem key={user.id} value={user.id}>
                                                {user.username}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </GridItemHalf>
                        )}
                        
                        <GridItemHalf>
                            <FormControl fullWidth margin="dense">
                                <InputLabel>Project</InputLabel>
                                <Select
                                    name="projectId"
                                    value={formData.projectId || ''}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        setFormData(prev => ({
                                            ...prev,
                                            projectId: value === '' ? undefined : Number(value),
                                            projectName: value === '' ? prev.projectName : ''
                                        }));
                                    }}
                                    label="Project"
                                >
                                    <MenuItem value="">
                                        <em>None</em>
                                    </MenuItem>
                                    {projects.map(project => (
                                        <MenuItem key={project.id} value={project.id}>
                                            {project.name}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </GridItemHalf>
                        
                        <GridItemHalf>
                            <TextField
                                margin="dense"
                                name="projectName"
                                label="Project Name (if not in list)"
                                type="text"
                                fullWidth
                                value={formData.projectName}
                                onChange={handleInputChange}
                                disabled={!!formData.projectId}
                            />
                        </GridItemHalf>
                        
                        <GridItemHalf>
                            <LocalizationProvider dateAdapter={AdapterDateFns}>
                                <TimePicker
                                    label="Start Time"
                                    value={parse(formData.startTime, 'HH:mm', new Date())}
                                    onChange={(time) => handleTimeChange(time, 'startTime')}
                                    slotProps={{
                                        textField: {
                                            fullWidth: true,
                                            margin: 'dense',
                                            required: true,
                                        }
                                    }}
                                />
                            </LocalizationProvider>
                        </GridItemHalf>
                        
                        <GridItemHalf>
                            <LocalizationProvider dateAdapter={AdapterDateFns}>
                                <TimePicker
                                    label="End Time"
                                    value={parse(formData.endTime, 'HH:mm', new Date())}
                                    onChange={(time) => handleTimeChange(time, 'endTime')}
                                    slotProps={{
                                        textField: {
                                            fullWidth: true,
                                            margin: 'dense',
                                            required: true,
                                        }
                                    }}
                                />
                            </LocalizationProvider>
                        </GridItemHalf>
                        
                        <GridItemHalf>
                            <Box 
                                sx={{ 
                                    border: '1px solid #ccc', 
                                    borderRadius: 1, 
                                    p: 2, 
                                    mt: 1,
                                    height: '56px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    bgcolor: 'background.paper'
                                }}
                            >
                                <Typography variant="body1">
                                    <strong>Duration:</strong> {duration}
                                </Typography>
                            </Box>
                        </GridItemHalf>
                        
                        <GridItemHalf>
                            <TextField
                                margin="dense"
                                name="manager"
                                label="Manager"
                                type="text"
                                fullWidth
                                value={formData.manager}
                                onChange={handleInputChange}
                            />
                        </GridItemHalf>
                        
                        <GridItemHalf>
                            <TextField
                                margin="dense"
                                name="client"
                                label="Client"
                                type="text"
                                fullWidth
                                value={formData.client}
                                onChange={handleInputChange}
                            />
                        </GridItemHalf>
                        
                        <GridItem>
                            <TextField
                                margin="dense"
                                name="comments"
                                label="Comments"
                                multiline
                                rows={2}
                                fullWidth
                                value={formData.comments}
                                onChange={handleInputChange}
                            />
                        </GridItem>
                    </GridContainer>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="contained" disabled={isSubmitting}>
                        {isSubmitting ? 'Saving...' : initialData ? 'Update' : 'Create'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}