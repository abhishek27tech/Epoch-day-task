import { useState } from 'react';
import { 
    Box, 
    Typography, 
    Card, 
    CardContent,
    Chip, 
    Avatar, 
    Button,
    CircularProgress,
    Alert,
    Paper,
    Stack,
    Grid,
    Tab,
    Tabs,
    IconButton,
    Divider
} from '@mui/material';

import { 
    Folder, 
    User as UserIcon, 
    CheckSquare,
    Plus,
    MoreVertical
} from 'react-feather';
import { useAuth } from '../../context/AuthContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { projectsApi, usersApi, tasksApi } from '../../services/api';
import { useNavigate } from 'react-router-dom';
import { Role } from '../../types/models';
import type { User, Project } from '../../types/models';
import { safeApiCall } from '../../utils/apiUtils';

import { format } from 'date-fns';

// Define TaskSummary interface to fix TypeScript errors
interface TaskSummary {
    totalHours?: number;
    totalTasks?: number;
    tasksByStatus?: Record<string, number>;
}
import TaskList from '../../components/tasks/TaskList';
import TaskForm from '../../components/tasks/TaskForm';

// Note: Removed unused normalization functions as they're no longer needed
// The backend returns raw arrays directly

interface TabPanelProps {
    children?: React.ReactNode;
    index: number;
    value: number;
}

// Developer card component to avoid hooks inside the map function
interface DeveloperCardProps {
    developer: User;
    summary: TaskSummary | undefined;
    navigate: (path: string) => void;
}

function DeveloperCard({ developer, summary, navigate }: DeveloperCardProps) {
    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(part => part.charAt(0))
            .join('')
            .toUpperCase();
    };

    // Generate a consistent color based on username
    const stringToColor = (string: string) => {
        let hash = 0;
        for (let i = 0; i < string.length; i++) {
            hash = string.charCodeAt(i) + ((hash << 5) - hash);
        }
        let color = '#';
        for (let i = 0; i < 3; i++) {
            const value = (hash >> (i * 8)) & 0xFF;
            color += ('00' + value.toString(16)).substr(-2);
        }
        return color;
    };
    
    // Calculate a color for the avatar based on username
    const avatarColor = stringToColor(developer.username);
    
    return (
        <Card 
            sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                transition: 'all 0.3s ease',
                borderRadius: '16px',
                overflow: 'hidden',
                boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                    cursor: 'pointer'
                }
            }}
            onClick={() => navigate(`/users/${developer.id}`)}
        >
            <CardContent sx={{ p: 4, pb: 3, display: 'flex', flexDirection: 'column', flex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, position: 'relative' }}>
                    <Avatar 
                        sx={{ 
                            bgcolor: avatarColor,
                            width: 55,
                            height: 55,
                            mr: 2,
                            fontWeight: 'bold',
                            fontSize: '1.5rem'
                        }}
                    >
                        {getInitials(developer.username)}
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                        <Typography 
                            variant="h6" 
                            sx={{ 
                                fontWeight: 600,
                                fontSize: '1.3rem',
                                lineHeight: 1.2,
                                mb: 0.7
                            }}
                        >
                            {developer.username}
                        </Typography>
                        <Typography 
                            variant="caption" 
                            sx={{ 
                                color: 'text.secondary',
                                display: 'flex',
                                alignItems: 'center'
                            }}
                        >
                            {developer.role || Role.Developer}
                        </Typography>
                    </Box>
                    <IconButton 
                        size="small" 
                        sx={{ 
                            position: 'absolute',
                            top: 0,
                            right: 0,
                            color: 'text.secondary'
                        }}
                        onClick={(e) => {
                            e.stopPropagation();
                            // TODO: Add developer menu functionality
                        }}
                    >
                        <MoreVertical size={16} />
                    </IconButton>
                </Box>
                
                <Box 
                    sx={{ 
                        display: 'flex', 
                        gap: 1, 
                        mb: 2.5, 
                        flexWrap: 'wrap' 
                    }}
                >
                    <Chip 
                        size="small" 
                        label={developer.role || Role.Developer} 
                        color='primary'
                        sx={{ 
                            fontWeight: 500,
                            borderRadius: '8px',
                            height: '24px'
                        }}
                    />
                    <Chip 
                        size="small"
                        icon={<UserIcon size={16} style={{ color: 'inherit' }} />}
                        label={`${summary?.totalHours ? summary.totalHours.toFixed(1) : '0.0'}h`}
                        variant="outlined"
                        sx={{ 
                            borderRadius: '8px',
                            height: '24px'
                        }}
                    />
                </Box>
                
                <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, mt: 'auto' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography 
                            variant="body2" 
                            sx={{ 
                                fontWeight: 600,
                                color: 'primary.main',
                                fontSize: '0.9rem'
                            }}
                        >
                            {summary?.totalHours ? summary.totalHours.toFixed(1) : '0.0'} Hours This Month
                        </Typography>
                    </Box>
                    <Box sx={{ 
                        width: '100%', 
                        bgcolor: 'grey.100',
                        borderRadius: 4,
                        height: 8,
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <Box sx={{ 
                            position: 'absolute',
                            left: 0,
                            top: 0,
                            bottom: 0,
                            bgcolor: 'primary.main',
                            width: `${Math.min((summary?.totalHours || 0) / 100 * 100, 100)}%`,
                            transition: 'width 0.5s',
                            borderRadius: 4
                        }} />
                    </Box>
                </Box>
            </CardContent>
            
            <Box sx={{ 
                mt: 'auto',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderTop: '1px solid',
                borderColor: 'grey.800',
                p: 3,
                py: 2.5,
                bgcolor: 'background.paper'
            }}>
                <Box sx={{ 
                    display: 'flex', 
                    flexDirection: 'column'
                }}>
                    <Typography 
                        variant="caption" 
                        sx={{ 
                            fontWeight: 500,
                            color: 'text.secondary',
                            fontSize: '0.75rem',
                            mb: 0.5
                        }}
                    >
                        HOURS THIS MONTH
                    </Typography>
                    <Typography sx={{ 
                        fontWeight: 700, 
                        fontSize: '1.2rem',
                        color: 'text.primary'
                    }}>
                        {summary?.totalHours ? summary.totalHours.toFixed(1) : '0.0'}
                    </Typography>
                </Box>
                
                <Box sx={{ 
                    display: 'flex', 
                    flexDirection: 'column' 
                }}>
                    <Typography 
                        variant="caption" 
                        sx={{ 
                            fontWeight: 500,
                            color: 'text.secondary',
                            fontSize: '0.75rem',
                            mb: 0.5
                        }}
                    >
                        TASKS COMPLETED
                    </Typography>
                    <Typography sx={{ 
                        fontWeight: 700, 
                        fontSize: '1.2rem',
                        color: 'text.primary'
                    }}>
                        {summary?.totalTasks || 0}
                    </Typography>
                </Box>
            </Box>
        </Card>
    );
}

function TabPanel(props: TabPanelProps) {
    const { children, value, index, ...other } = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`dashboard-tabpanel-${index}`}
            aria-labelledby={`dashboard-tab-${index}`}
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

export default function DashboardPage() {
    const { user, isManager, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [tabValue, setTabValue] = useState(0);
    const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
    
    // Current month in YYYY-MM format
    const currentMonth = format(new Date(), 'yyyy-MM');

    // Fetch projects with authentication check
    const { 
        data: projects = [], // Default to empty array if data is undefined
        isLoading: isLoadingProjects, 
        error: projectsError 
    } = useQuery<Project[]>({
        queryKey: ['projects'],
        queryFn: async () => {
            try {
                const result = await safeApiCall(
                    () => projectsApi.getProjects(),
                    [] as Project[]
                );
                console.log('Projects fetched successfully:', result);
                return result;
            } catch (error) {
                console.error('Error fetching projects:', error);
                return [] as Project[];
            }
        },
        enabled: isAuthenticated, // Only run when authenticated
        staleTime: 30000, // Cache for 30 seconds
        refetchOnMount: true, // Always refetch when component mounts
        refetchOnWindowFocus: false, // Don't refetch on window focus to reduce API calls
        retry: 2, // Retry failed requests up to 2 times
    });

    // Fetch users (only for managers) with authentication check
    const { 
        data: users = [], // Default to empty array if data is undefined
        isLoading: isLoadingUsers, 
        error: usersError 
    } = useQuery<User[]>({
        queryKey: ['users'],
        queryFn: async () => {
            try {
                const result = await safeApiCall(
                    () => usersApi.getUsers(),
                    [] as User[]
                );
                console.log('Users fetched successfully:', result);
                return result;
            } catch (error) {
                console.error('Error fetching users:', error);
                return [] as User[];
            }
        },
        enabled: isManager && isAuthenticated, // Only enable if user is a manager and authenticated
        staleTime: 30000, // Cache for 30 seconds
        refetchOnMount: true, // Always refetch when component mounts
        refetchOnWindowFocus: false, // Don't refetch on window focus to reduce API calls
        retry: 2, // Retry failed requests up to 2 times
    });
    
    // Fetch task summary with authentication check
    const { 
        data: summary, 
        isLoading: isLoadingSummary,
        error: summaryError
    } = useQuery<TaskSummary>({
        queryKey: ['taskSummary', currentMonth],
        queryFn: async () => {
            console.log('Fetching task summary for month:', currentMonth);
            try {
                const result = await safeApiCall(
                    () => tasksApi.getTaskSummary(currentMonth),
                    {} as TaskSummary
                );
                console.log('Task summary fetched successfully:', result);
                return result;
            } catch (error) {
                console.error('Error fetching task summary:', error);
                return {} as TaskSummary;
            }
        },
        enabled: isAuthenticated, // Only run when authenticated
        staleTime: 30000, // Cache for 30 seconds
        retry: 2, // Retry failed requests up to 2 times
    });

    // Filter developers - users will always be an array from the API or default to []
    const developers = users.filter((u: User) => (u.role === Role.Developer || u.role === 'Developer') && u.isActive !== false);
    
    // Fetch developer summaries - one query for all developer summaries
    const { data: developerSummaries = {} } = useQuery<Record<number, TaskSummary>>({
        queryKey: ['developerSummaries', currentMonth, developers.map(d => d.id)],
        queryFn: async () => {
            if (!isManager || !developers.length) {
                console.log('Skipping developer summaries - not manager or no developers');
                return {};
            }
            
            try {
                console.log('Fetching summaries for developers:', developers.map(d => ({ id: d.id, username: d.username })));
                // Create a map of developer ID to their summary
                const summariesMap: Record<number, TaskSummary> = {};
                
                // Use Promise.all to fetch all summaries in parallel
                await Promise.all(
                    developers.map(async (dev) => {
                        try {
                            const summary = await safeApiCall(
                                () => tasksApi.getTaskSummary(currentMonth, dev.id),
                                {} as TaskSummary
                            );
                            summariesMap[dev.id] = summary;
                            console.log(`Summary for ${dev.username}:`, summary);
                        } catch (error) {
                            console.error(`Error fetching summary for developer ${dev.username} (${dev.id}):`, error);
                            summariesMap[dev.id] = {} as TaskSummary;
                        }
                    })
                );
                
                console.log('All developer summaries fetched:', summariesMap);
                return summariesMap;
            } catch (error) {
                console.error('Error fetching developer summaries:', error);
                return {};
            }
        },
        enabled: isManager && developers.length > 0 && isAuthenticated, // Only run this query when we have developers data and are authenticated
        staleTime: 30000, // Cache for 30 seconds
        retry: 2, // Retry failed requests up to 2 times
    });
    
    console.log('Dashboard data state:', {
        users: users.length,
        developers: developers.length,
        summary: summary,
        developerSummaries: Object.keys(developerSummaries).length,
        isManager,
        isAuthenticated
    });
    
    const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
        setTabValue(newValue);
    };
    
    const handleOpenTaskForm = () => {
        setIsTaskFormOpen(true);
    };
    
    const handleCloseTaskForm = () => {
        setIsTaskFormOpen(false);
        };

    const handleTaskSubmit = (task: any) => {
        console.log('Creating new task:', task);
        tasksApi.createTask(task)
            .then((response) => {
                console.log('Task created successfully:', response);
                setIsTaskFormOpen(false);
                // Invalidate queries to refresh data
                queryClient.invalidateQueries({ queryKey: ['tasks'] });
                queryClient.invalidateQueries({ queryKey: ['taskSummary'] });
                console.log('Queries invalidated, data should refresh');
            })
            .catch(error => {
                console.error('Error creating task:', error);
            });
    };

    return (
        <Box sx={{ pb: 8 }}>
            <Typography 
                variant="h4" 
                sx={{ 
                    fontWeight: 700, 
                    fontSize: { xs: '1.6rem', sm: '2rem' },
                    mb: 1
                }}
            >
                Welcome back, {user?.username}!
            </Typography>
            
            <Typography 
                variant="body1" 
                color="text.secondary"
                sx={{ 
                    mb: 4,
                    fontSize: '1rem'
                }}
            >
                Here's an overview of your workspace activity
            </Typography>
            
            {/* KPI Header Row */}
            <Grid container spacing={{ xs: 2, sm: 3, md: 4 }} sx={{ mb: 5 }}>
                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ 
                        borderRadius: '16px',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                        bgcolor: 'background.paper',
                        height: '100%'
                    }}>
                        <CardContent sx={{ p: { xs: 2, sm: 3 }, textAlign: 'center' }}>
                            <Typography variant="h4" sx={{ fontWeight: 700, color: 'primary.main', mb: 1 }}>
                                {projects.length}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                                Total Projects
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ 
                        borderRadius: '16px',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                        bgcolor: 'background.paper',
                        height: '100%'
                    }}>
                        <CardContent sx={{ p: { xs: 2, sm: 3 }, textAlign: 'center' }}>
                            <Typography variant="h4" sx={{ fontWeight: 700, color: 'warning.main', mb: 1 }}>
                                {projects.reduce((acc, project) => acc + (project.taskCount - project.completedTaskCount), 0)}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                                Tasks in Review
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ 
                        borderRadius: '16px',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                        bgcolor: 'background.paper',
                        height: '100%'
                    }}>
                        <CardContent sx={{ p: 3, textAlign: 'center' }}>
                            <Typography variant="h4" sx={{ fontWeight: 700, color: 'success.main', mb: 1 }}>
                                {developers.length}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                                Active Developers
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ 
                        borderRadius: '16px',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                        bgcolor: 'background.paper',
                        height: '100%'
                    }}>
                        <CardContent sx={{ p: { xs: 2, sm: 3 }, textAlign: 'center' }}>
                            <Typography variant="h4" sx={{ fontWeight: 700, color: 'info.main', mb: 1 }}>
                                {projects.reduce((acc, project) => acc + project.taskCount, 0)}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                                Total Tasks
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
            
            <Box sx={{ 
                mb: 5, 
                borderBottom: 1, 
                borderColor: 'divider'
            }}>
                <Tabs 
                    value={tabValue} 
                    onChange={handleTabChange} 
                    aria-label="dashboard tabs"
                    sx={{
                        '& .MuiTab-root': {
                            fontWeight: 600,
                            fontSize: '0.95rem',
                            textTransform: 'none',
                            minWidth: 0,
                            px: 3,
                            py: 1.5
                        }
                    }}
                >
                    <Tab label="Overview" />
                    <Tab label="My Tasks" />
                </Tabs>
            </Box>
            
            <TabPanel value={tabValue} index={0}>
                {isManager ? (
                    <Box>
                        {/* Projects Section */}
                        <Box sx={{ mb: 6 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                                <Typography variant="h5" sx={{ 
                                    display: 'flex', 
                                    alignItems: 'center',
                                    fontWeight: 600,
                                    fontSize: '1.5rem'
                                }}>
                                    <Folder size={20} style={{ marginRight: 12, color: 'inherit' }} /> Projects
                                </Typography>
                            </Box>
                            
                            {isLoadingProjects ? (
                                <Box display="flex" justifyContent="center" p={4}>
                                    <CircularProgress />
                                </Box>
                            ) : projectsError ? (
                                <Alert severity="error" sx={{ mb: 2 }}>Failed to load projects</Alert>
                            ) : projects.length > 0 ? (
                                <Grid container spacing={4}>
                                    {projects.map(project => (
                                        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 4 }} key={project.id}>
                                            <Card 
                                                sx={{ 
                                                    height: '100%', 
                                                    display: 'flex', 
                                                    flexDirection: 'column',
                                                    transition: 'all 0.3s ease',
                                                    borderRadius: '16px',
                                                    overflow: 'hidden',
                                                    boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                                                    '&:hover': {
                                                        transform: 'translateY(-4px)',
                                                        boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                                                        cursor: 'pointer'
                                                    }
                                                }}
                                                onClick={() => navigate(`/projects/${project.id}`)}
                                            >
                                                <CardContent sx={{ p: 4, pb: 3, display: 'flex', flexDirection: 'column', flex: 1 }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, position: 'relative' }}>
                                                        <Avatar 
                                                            sx={{ 
                                                                bgcolor: 'primary.light',
                                                                width: 55,
                                                                height: 55,
                                                                mr: 2,
                                                                fontWeight: 'bold',
                                                                fontSize: '1.5rem'
                                                            }}
                                                        >
                                                            {project.name.charAt(0).toUpperCase()}
                                                        </Avatar>
                                                        <Box sx={{ flex: 1 }}>
                                                            <Typography 
                                                                variant="h6" 
                                                                sx={{ 
                                                                    fontWeight: 600,
                                                                    fontSize: '1.3rem',
                                                                    lineHeight: 1.2,
                                                                    mb: 0.7
                                                                }}
                                                            >
                                                                {project.name}
                                                            </Typography>
                                                            <Typography 
                                                                variant="caption" 
                                                                sx={{ 
                                                                    color: 'text.secondary',
                                                                    display: 'flex',
                                                                    alignItems: 'center'
                                                                }}
                                                            >
                                                                Created {new Date(project.createdAt).toLocaleDateString()}
                                                            </Typography>
                                                        </Box>
                                                        <IconButton 
                                                            size="small" 
                                                            sx={{ 
                                                                position: 'absolute',
                                                                top: 0,
                                                                right: 0,
                                                                color: 'text.secondary'
                                                            }}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                // TODO: Add project menu functionality
                                                            }}
                                                        >
                                                            <MoreVertical size={16} />
                                                        </IconButton>
                                                    </Box>
                                                    
                                                    <Box 
                                                        sx={{ 
                                                            display: 'flex', 
                                                            gap: 1, 
                                                            mb: 2.5, 
                                                            flexWrap: 'wrap' 
                                                        }}
                                                    >
                                                        <Chip 
                                                            size="small" 
                                                            label={'Active'} 
                                                            color='primary'
                                                            sx={{ 
                                                                fontWeight: 500,
                                                                borderRadius: '8px',
                                                                height: '24px'
                                                            }}
                                                        />
                                                        <Chip 
                                                            size="small"
                                                            icon={<UserIcon size={16} style={{ color: 'inherit' }} />}
                                                            label={`${project.developerCount || 0} devs`}
                                                            variant="outlined"
                                                            sx={{ 
                                                                borderRadius: '8px',
                                                                height: '24px'
                                                            }}
                                                        />
                                                    </Box>
                                                    
                                                    <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, mt: 'auto' }}>
                                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                                            <Typography 
                                                                variant="body2" 
                                                                sx={{ 
                                                                    fontWeight: 600,
                                                                    color: project.taskCount > 0 ? 'primary.main' : 'text.secondary',
                                                                    fontSize: '0.9rem'
                                                                }}
                                                            >
                                                                {project.taskCount > 0 
                                                                    ? `${Math.round((project.completedTaskCount / project.taskCount) * 100)}%` 
                                                                    : '0%'} Complete
                                                            </Typography>
                                                        </Box>
                                                        <Box sx={{ 
                                                            width: '100%', 
                                                            bgcolor: 'grey.100',
                                                            borderRadius: 4,
                                                            height: 8,
                                                            position: 'relative',
                                                            overflow: 'hidden'
                                                        }}>
                                                            <Box sx={{ 
                                                                position: 'absolute',
                                                                left: 0,
                                                                top: 0,
                                                                bottom: 0,
                                                                bgcolor: project.taskCount > 0 
                                                                    ? 'primary.main' 
                                                                    : 'grey.300',
                                                                width: `${project.taskCount > 0 
                                                                    ? (project.completedTaskCount / project.taskCount) * 100 
                                                                    : 0}%`,
                                                                transition: 'width 0.5s',
                                                                borderRadius: 4
                                                            }} />
                                                        </Box>
                                                    </Box>
                                                </CardContent>
                                                
                                                                <Box sx={{ 
                    mt: 'auto',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderTop: '1px solid',
                    borderColor: 'grey.800',
                    p: 3,
                    py: 2.5,
                    bgcolor: 'background.paper'
                }}>
                                                    <Box sx={{ 
                                                        display: 'flex', 
                                                        flexDirection: 'column'
                                                    }}>
                                                        <Typography 
                                                            variant="caption" 
                                                            sx={{ 
                                                                fontWeight: 500,
                                                                color: 'text.secondary',
                                                                fontSize: '0.75rem',
                                                                mb: 0.5
                                                            }}
                                                        >
                                                            TOTAL TASKS
                                                        </Typography>
                                                        <Typography sx={{ 
                                                            fontWeight: 700, 
                                                            fontSize: '1.2rem',
                                                            color: 'text.primary'
                                                        }}>
                                                            {project.taskCount}
                                                        </Typography>
                                                    </Box>
                                                    
                                                    <Box sx={{ 
                                                        display: 'flex', 
                                                        flexDirection: 'column' 
                                                    }}>
                                                        <Typography 
                                                            variant="caption" 
                                                            sx={{ 
                                                                fontWeight: 500,
                                                                color: 'text.secondary',
                                                                fontSize: '0.75rem',
                                                                mb: 0.5
                                                            }}
                                                        >
                                                            COMPLETED
                                                        </Typography>
                                                        <Typography sx={{ 
                                                            fontWeight: 700, 
                                                            fontSize: '1.2rem',
                                                            color: 'text.primary'
                                                        }}>
                                                            {project.completedTaskCount}
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                            </Card>
                                        </Grid>
                                    ))}
                                </Grid>
                            ) : (
                                <Paper sx={{ 
                                    p: 5, 
                                    textAlign: 'center',
                                    borderRadius: '16px',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.05)'
                                }}>
                                    <Box sx={{ color: 'text.secondary', mb: 2 }}>
                                        <Folder size={48} style={{ opacity: 0.4, color: 'inherit' }} />
                                    </Box>
                                    <Typography 
                                        color="text.secondary" 
                                        sx={{ 
                                            fontSize: '1.1rem',
                                            fontWeight: 500
                                        }}
                                    >
                                        No projects found
                                    </Typography>
                                </Paper>
                            )}
                        </Box>
                        
                        {/* Divider between sections */}
                        <Divider sx={{ my: 4 }} />

                        {/* Developers Section */}
                        <Box sx={{ mb: 6 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                                <Typography variant="h5" sx={{ 
                                    display: 'flex', alignItems: 'center',
                                    fontWeight: 600,
                                    fontSize: '1.5rem'
                                }}>
                                    <UserIcon size={20} style={{ marginRight: 12, color: 'inherit' }} /> Developers
                                </Typography>
                            </Box>
                            
                            {isLoadingUsers ? (
                                <Box display="flex" justifyContent="center" p={4}>
                                    <CircularProgress />
                                </Box>
                            ) : usersError ? (
                                <Alert severity="error" sx={{ mb: 2 }}>Failed to load developers</Alert>
                            ) : developers.length > 0 ? (
                                <Grid container spacing={4}>
                                    {developers.map(developer => (
                                        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 4 }} key={developer.id}>
                                            <DeveloperCard 
                                                developer={developer}
                                                summary={developerSummaries[developer.id]}
                                                navigate={navigate}
                                            />
                                        </Grid>
                                    ))}
                                </Grid>
                            ) : (
                                <Paper sx={{ 
                                    p: 5, 
                                    textAlign: 'center',
                                    borderRadius: '16px',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.05)'
                                }}>
                                    <Box sx={{ color: 'text.secondary', mb: 2 }}>
                                        <UserIcon size={48} style={{ opacity: 0.4, color: 'inherit' }} />
                                    </Box>
                                    <Typography 
                                        color="text.secondary" 
                                        sx={{ 
                                            fontSize: '1.1rem',
                                            fontWeight: 500
                                        }}
                                    >
                                        No developers found
                                    </Typography>
                                </Paper>
                            )}
                        </Box>
                    </Box>
                                ) : (
                    // Developer Dashboard
                    <Box mt={2}>
                        {/* Summary Cards for Developer */}
                        {summaryError && (
                            <Alert severity="error" sx={{ mb: 2 }}>
                                Error loading summary: {summaryError instanceof Error ? summaryError.message : 'Unknown error'}
                            </Alert>
                        )}
                        {isLoadingSummary && (
                            <Box display="flex" justifyContent="center" p={2}>
                                <CircularProgress />
                            </Box>
                        )}
                        <Grid container spacing={3} sx={{ mb: 4 }}>
                            {summary && (
                                <>
                                    <Grid size={{ xs: 12, md: 4 }}>
                                        <Card>
                                            <CardContent>
                                                <Typography variant="h6" gutterBottom>
                                                    Total Hours This Month
                                                </Typography>
                                                <Typography variant="h3" color="primary">
                                                    {summary?.totalHours ? summary.totalHours.toFixed(1) : '0.0'}h
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    {summary?.totalTasks || 0} tasks completed
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                    
                                    <Grid size={{ xs: 12, md: 4 }}>
                                        <Card>
                                            <CardContent>
                                                <Typography variant="h6" gutterBottom>
                                                    Tasks by Status
                                                </Typography>
                                                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                                    {summary?.tasksByStatus ? Object.entries(summary.tasksByStatus).map(([status, count]) => (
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
                                    
                                    <Grid size={{ xs: 12, md: 4 }}>
                                        <Card>
                                            <CardContent>
                                                <Typography variant="h6" gutterBottom>
                                                    Quick Actions
                                                </Typography>
                                                <Stack spacing={1}>
                                                    <Button 
                                                        variant="contained" 
                                                        startIcon={<Plus size={20} />}
                                                        onClick={handleOpenTaskForm}
                                                        fullWidth
                                                    >
                                                        Add New Task
                                                    </Button>
                                                    <Button 
                                                        variant="outlined"
                                                        onClick={() => navigate('/tasks')}
                                                        fullWidth
                                                    >
                                                        View All Tasks
                                                    </Button>
                                                </Stack>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                </>
                            )}
                        </Grid>

                        <Paper sx={{ p: 3 }}>
                            <Typography variant="body1" paragraph>
                                Your assigned projects and tasks will appear here.
                            </Typography>
                            <Button 
                                variant="contained" 
                                startIcon={<CheckSquare size={20} />}
                                onClick={() => navigate('/tasks')}
                            >
                                View My Tasks
                            </Button>
                        </Paper>
                    </Box>
                )}
            </TabPanel>
            
            <TabPanel value={tabValue} index={1}>
                <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                        variant="contained"
                        startIcon={<Plus size={20} />}
                        onClick={handleOpenTaskForm}
                    >
                        New Task
                    </Button>
                </Box>
                
                <TaskList 
                    month={currentMonth}
                    groupByDate={true}
                />
            </TabPanel>
            
            <TaskForm
                open={isTaskFormOpen}
                onClose={handleCloseTaskForm}
                onSubmit={handleTaskSubmit}
            />
        </Box>
    );
}