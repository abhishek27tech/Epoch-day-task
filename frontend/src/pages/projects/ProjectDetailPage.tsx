import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box,
    Button,
    Typography,
    Paper,
    Tabs,
    Tab,
    Divider,
    Chip,
    Stack,
    CircularProgress,
    Alert,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    IconButton,
    Card,
    CardContent,
    CardHeader,
    Avatar,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Grid,
} from '@mui/material';
import {
    Add as AddIcon,
    Delete as DeleteIcon,
    Edit as EditIcon,
    ArrowBack as ArrowBackIcon,
    Person as PersonIcon,
    Task as TaskIcon,
} from '@mui/icons-material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { projectsApi, usersApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useError } from '../../context/ErrorContext';
import type { AssignDevelopersRequest, ProjectDetail, TaskStatus, UpdateProjectRequest, User } from '../../types/models';
import { Role, TaskStatusLabels } from '../../types/models';

interface TabPanelProps {
    children?: React.ReactNode;
    index: number;
    value: number;
}

function TabPanel(props: TabPanelProps) {
    const { children, value, index, ...other } = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`project-tabpanel-${index}`}
            aria-labelledby={`project-tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box sx={{ p: 3 }}>
                    {children}
                </Box>
            )}
        </div>
    );
}

export default function ProjectDetailPage() {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const { isManager } = useAuth();
    const { showError } = useError();
    const queryClient = useQueryClient();
    
    const [tabValue, setTabValue] = useState(0);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
    const [editFormData, setEditFormData] = useState<UpdateProjectRequest>({
        name: '',
        description: '',
    });
    const [selectedDeveloperIds, setSelectedDeveloperIds] = useState<number[]>([]);

    // Fetch project details
    const { data: project, isLoading, error } = useQuery({
        queryKey: ['project', projectId],
        queryFn: async () => {
            if (!projectId) throw new Error('Project ID is required');
            const response = await projectsApi.getProject(parseInt(projectId));
            return response.data;
        },
    });

    // Fetch available developers
    const { data: availableDevelopers, isLoading: isLoadingDevelopers } = useQuery({
        queryKey: ['users'],
        queryFn: async () => {
            const response = await usersApi.getUsers();
            return response.data ? response.data.filter(user => 
                user.role === Role.Developer && 
                user.isActive && 
                !project?.developers.some(pd => pd.userId === user.id)
            ) : [];
        },
        enabled: isManager && !!project,
    });

    // Update project mutation
    const updateProjectMutation = useMutation({
        mutationFn: (data: UpdateProjectRequest) => {
            if (!projectId) throw new Error('Project ID is required');
            return projectsApi.updateProject(parseInt(projectId), data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['project', projectId] });
            setIsEditDialogOpen(false);
        },
        onError: (error: any) => {
            console.error('Failed to update project:', error);
            showError(error.response?.data?.message || 'Failed to update project');
        },
    });

    // Assign developers mutation
    const assignDevelopersMutation = useMutation({
        mutationFn: (data: AssignDevelopersRequest) => {
            if (!projectId) throw new Error('Project ID is required');
            return projectsApi.assignDevelopers(parseInt(projectId), data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['project', projectId] });
            setIsAssignDialogOpen(false);
        },
        onError: (error: any) => {
            console.error('Failed to assign developers:', error);
            showError(error.response?.data?.message || 'Failed to assign developers');
        },
    });

    // Remove developer mutation
    const removeDeveloperMutation = useMutation({
        mutationFn: ({ projectId, userId }: { projectId: number; userId: number }) => {
            return projectsApi.removeDeveloper(projectId, userId);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['project', projectId] });
        },
        onError: (error: any) => {
            console.error('Failed to remove developer:', error);
            showError(error.response?.data?.message || 'Failed to remove developer');
        },
    });

    const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
        setTabValue(newValue);
    };

    const handleOpenEditDialog = () => {
        if (project) {
            setEditFormData({
                name: project.name,
                description: project.description || '',
            });
            setIsEditDialogOpen(true);
        }
    };

    const handleOpenAssignDialog = () => {
        setSelectedDeveloperIds([]);
        setIsAssignDialogOpen(true);
    };

    const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setEditFormData(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        updateProjectMutation.mutate(editFormData);
    };

    const handleAssignSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        assignDevelopersMutation.mutate({ developerIds: selectedDeveloperIds });
    };

    const handleRemoveDeveloper = (userId: number) => {
        if (!projectId) return;
        removeDeveloperMutation.mutate({
            projectId: parseInt(projectId),
            userId,
        });
    };

    const getStatusColor = (status: TaskStatus) => {
        switch (status) {
            case 'Pending': return 'default';
            case 'InProgress': return 'primary';
            case 'Completed': return 'success';
            case 'Cancelled': return 'error';
            default: return 'default';
        }
    };

    if (isLoading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                <CircularProgress />
            </Box>
        );
    }

    if (error || !project) {
        return (
            <Alert severity="error">
                Failed to load project details. Please try again later.
            </Alert>
        );
    }

    return (
        <Box>
            <Button
                startIcon={<ArrowBackIcon />}
                onClick={() => navigate('/projects')}
                sx={{ mb: 2 }}
            >
                Back to Projects
            </Button>

            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h4">{project.name}</Typography>
                {isManager && (
                    <Button
                        variant="outlined"
                        startIcon={<EditIcon />}
                        onClick={handleOpenEditDialog}
                    >
                        Edit Project
                    </Button>
                )}
            </Box>

            {project.description && (
                <Typography variant="body1" color="text.secondary" paragraph>
                    {project.description}
                </Typography>
            )}

            <Box sx={{ mb: 2 }}>
                <Stack direction="row" spacing={2} alignItems="center">
                    <Chip
                        icon={<PersonIcon />}
                        label={`${project.developerCount} Developers`}
                        color="primary"
                        variant="outlined"
                    />
                    <Chip
                        icon={<TaskIcon />}
                        label={`${project.completedTaskCount}/${project.taskCount} Tasks Completed`}
                        color="secondary"
                        variant="outlined"
                    />
                    <Typography variant="body2" color="text.secondary">
                        Created by {project.createdByUsername} on {new Date(project.createdAt).toLocaleDateString()}
                    </Typography>
                </Stack>
            </Box>

            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                <Tabs value={tabValue} onChange={handleTabChange} aria-label="project tabs">
                    <Tab label="Developers" />
                    <Tab label="Tasks" />
                </Tabs>
            </Box>

            <TabPanel value={tabValue} index={0}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6">Assigned Developers</Typography>
                    {isManager && (
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={handleOpenAssignDialog}
                            disabled={isLoadingDevelopers || !availableDevelopers || availableDevelopers.length === 0}
                        >
                            Assign Developers
                        </Button>
                    )}
                </Box>

                {project?.developers?.length > 0 ? (
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 2 }}>
                        {project.developers.map(developer => (
                            <Box key={developer.id}>
                                <Card>
                                    <CardHeader
                                        avatar={
                                            <Avatar>
                                                {developer.username.charAt(0).toUpperCase()}
                                            </Avatar>
                                        }
                                        title={developer.username}
                                        subheader={`Role: ${developer.role}`}
                                        action={
                                            isManager && (
                                                <IconButton
                                                    aria-label="remove"
                                                    onClick={() => handleRemoveDeveloper(developer.userId)}
                                                    disabled={removeDeveloperMutation.isPending}
                                                >
                                                    <DeleteIcon color="error" />
                                                </IconButton>
                                            )
                                        }
                                    />
                                    <CardContent>
                                        <Typography variant="body2" color="text.secondary">
                                            Assigned: {new Date(developer.assignedAt).toLocaleDateString()}
                                        </Typography>
                                        <Typography variant="body2" sx={{ mt: 1 }}>
                                            Tasks: {developer.completedTaskCount}/{developer.taskCount} completed
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Box>
                        ))}
                    </Box>
                ) : (
                    <Paper sx={{ p: 3, textAlign: 'center' }}>
                        <Typography variant="body1" color="text.secondary">
                            No developers assigned to this project yet.
                            {isManager && ' Click "Assign Developers" to add developers.'}
                        </Typography>
                    </Paper>
                )}
            </TabPanel>

            <TabPanel value={tabValue} index={1}>
                <Typography variant="h6" mb={2}>Project Tasks</Typography>

                {project.tasks.length > 0 ? (
                    <TableContainer component={Paper}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Title</TableCell>
                                    <TableCell>Assigned To</TableCell>
                                    <TableCell>Date</TableCell>
                                    <TableCell>Duration</TableCell>
                                    <TableCell>Status</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {project?.tasks?.map(task => (
                                    <TableRow key={task.id} hover onClick={() => navigate(`/tasks/${task.id}`)}>
                                        <TableCell>{task.title}</TableCell>
                                        <TableCell>{task.createdByUsername}</TableCell>
                                        <TableCell>{new Date(task.date).toLocaleDateString()}</TableCell>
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
                    <Paper sx={{ p: 3, textAlign: 'center' }}>
                        <Typography variant="body1" color="text.secondary">
                            No tasks have been created for this project yet.
                        </Typography>
                    </Paper>
                )}
            </TabPanel>

            {/* Edit Project Dialog */}
            <Dialog open={isEditDialogOpen} onClose={() => setIsEditDialogOpen(false)} maxWidth="sm" fullWidth>
                <form onSubmit={handleEditSubmit}>
                    <DialogTitle>Edit Project</DialogTitle>
                    <DialogContent>
                        <TextField
                            autoFocus
                            margin="dense"
                            name="name"
                            label="Project Name"
                            type="text"
                            fullWidth
                            required
                            value={editFormData.name}
                            onChange={handleEditInputChange}
                            sx={{ mb: 2 }}
                        />
                        <TextField
                            margin="dense"
                            name="description"
                            label="Description"
                            type="text"
                            fullWidth
                            multiline
                            rows={3}
                            value={editFormData.description}
                            onChange={handleEditInputChange}
                        />
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            disabled={updateProjectMutation.isPending}
                        >
                            {updateProjectMutation.isPending ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>

            {/* Assign Developers Dialog */}
            <Dialog open={isAssignDialogOpen} onClose={() => setIsAssignDialogOpen(false)} maxWidth="sm" fullWidth>
                <form onSubmit={handleAssignSubmit}>
                    <DialogTitle>Assign Developers</DialogTitle>
                    <DialogContent>
                        {isLoadingDevelopers ? (
                            <Box display="flex" justifyContent="center" p={2}>
                                <CircularProgress size={24} />
                            </Box>
                        ) : availableDevelopers && availableDevelopers.length > 0 ? (
                            <FormControl fullWidth sx={{ mt: 2 }}>
                                <InputLabel>Select Developers</InputLabel>
                                <Select
                                    multiple
                                    value={selectedDeveloperIds}
                                    onChange={(e) => setSelectedDeveloperIds(e.target.value as number[])}
                                    renderValue={(selected) => (
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                            {selected.map((value) => {
                                                const dev = availableDevelopers?.find(d => d.id === value);
                                                return (
                                                    <Chip key={value} label={dev?.username || value} />
                                                );
                                            })}
                                        </Box>
                                    )}
                                >
                                    {availableDevelopers?.map((developer) => (
                                        <MenuItem key={developer.id} value={developer.id}>
                                            {developer.username}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        ) : (
                            <Typography color="text.secondary">
                                No available developers to assign. All developers are already assigned to this project or there are no active developers.
                            </Typography>
                        )}
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setIsAssignDialogOpen(false)}>Cancel</Button>
                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            disabled={
                                assignDevelopersMutation.isPending ||
                                selectedDeveloperIds.length === 0 ||
                                !availableDevelopers ||
                                availableDevelopers.length === 0
                            }
                        >
                            {assignDevelopersMutation.isPending ? 'Assigning...' : 'Assign Developers'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
        </Box>
    );
}
