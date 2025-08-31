import { useState, useMemo } from 'react';
import {
    Box,
    Button,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Chip,
    Stack,
    IconButton,
    Card,
    CardContent,
    CardActions,
    CircularProgress,
    Alert,
    Grid,
} from '@mui/material';
import { Plus, Edit, Trash2, Users, CheckSquare } from 'react-feather';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { projectsApi, usersApi } from '../../services/api';
import type { CreateProjectRequest, Project, User } from '../../types/models';
import { Role } from '../../types/models';
import { useAuth } from '../../context/AuthContext';
import { useError } from '../../context/ErrorContext';

export default function ProjectsPage() {
    const { isManager } = useAuth();
    const navigate = useNavigate();
    const { showError } = useError();
    const queryClient = useQueryClient();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [formData, setFormData] = useState<CreateProjectRequest>({
        name: '',
        description: '',
        developerIds: []
    });

    // Fetch projects
    const { data: projectsResponse, isLoading: isLoadingProjects, error: projectsError } = useQuery({
        queryKey: ['projects'],
        queryFn: async () => {
            const response = await projectsApi.getProjects();
            return response;
        }
    });
    
    // Ensure projects is always an array regardless of API response structure
    const projects = useMemo(() => {
        if (!projectsResponse) return [];
        
        // Extract the projects array based on response structure
        if (Array.isArray(projectsResponse)) return projectsResponse;
        if (projectsResponse.data && Array.isArray(projectsResponse.data)) return projectsResponse.data;
        if (projectsResponse.projects && Array.isArray(projectsResponse.projects)) return projectsResponse.projects;
        
        return [];
    }, [projectsResponse]);

    // Fetch developers for assignment
    const { data: usersResponse, isLoading: isLoadingUsers } = useQuery({
        queryKey: ['users'],
        queryFn: async () => {
            const response = await usersApi.getUsers();
            return response;
        },
        enabled: isManager
    });
    
    // Ensure users is always a properly filtered array of developers regardless of API response structure
    const users = useMemo(() => {
        if (!usersResponse) return [];
        
        // Extract the users array based on response structure
        let userArray: any[] = [];
        
        // Handle case where API returns array directly
        if (Array.isArray(usersResponse)) {
            userArray = usersResponse;
        } 
        // Handle case where API returns object with data property
        else if (usersResponse.data && Array.isArray(usersResponse.data)) {
            userArray = usersResponse.data;
        }
        // Handle case where API returns object with users property
        else if (usersResponse.users && Array.isArray(usersResponse.users)) {
            userArray = usersResponse.users;
        }
        
        // Filter for active developers only
        return userArray.filter(user => user.role === Role.Developer && user.isActive);
    }, [usersResponse]);

    // Create project mutation
    const createProjectMutation = useMutation({
        mutationFn: (data: CreateProjectRequest) => projectsApi.createProject(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['projects'] });
            handleCloseForm();
        },
        onError: (error: any) => {
            console.error('Failed to create project:', error);
            showError(error.response?.data?.message || 'Failed to create project');
        }
    });

    // Delete project mutation
    const deleteProjectMutation = useMutation({
        mutationFn: (id: number) => projectsApi.deleteProject(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['projects'] });
            setIsDeleteDialogOpen(false);
        },
        onError: (error: any) => {
            console.error('Failed to delete project:', error);
            showError(error.response?.data?.message || 'Failed to delete project');
        }
    });

    const handleOpenForm = () => {
        setFormData({
            name: '',
            description: '',
            developerIds: []
        });
        setIsFormOpen(true);
    };

    const handleCloseForm = () => {
        setIsFormOpen(false);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleDeveloperChange = (event: any) => {
        setFormData(prev => ({
            ...prev,
            developerIds: event.target.value
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        createProjectMutation.mutate(formData);
    };

    const handleDeleteClick = (project: Project) => {
        setSelectedProject(project);
        setIsDeleteDialogOpen(true);
    };

    const handleDeleteConfirm = () => {
        if (selectedProject) {
            deleteProjectMutation.mutate(selectedProject.id);
        }
    };

    const handleViewProject = (projectId: number) => {
        navigate(`/projects/${projectId}`);
    };

    if (isLoadingProjects) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                <CircularProgress />
            </Box>
        );
    }

    if (projectsError) {
        return (
            <Alert severity="error">
                Failed to load projects. Please try again later.
            </Alert>
        );
    }

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">Projects</Typography>
                {isManager && (
                    <Button
                        variant="contained"
                        size="large"
                        color="primary"
                        startIcon={<Plus size={20} />}
                        onClick={handleOpenForm}
                    >
                        New Project
                    </Button>
                )}
            </Box>

            {projects.length > 0 ? (
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 3 }}>
                    {projects.map(project => (
                        <Box key={project.id}>
                            <Card sx={{ 
                                display: 'flex', 
                                flexDirection: 'column', 
                                height: '100%',
                                background: 'linear-gradient(135deg, #1E1E1E 0%, #252525 100%)',
                                border: '1px solid',
                                borderColor: 'rgba(255, 255, 255, 0.08)',
                                borderRadius: '16px',
                                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.05)',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                overflow: 'hidden',
                                position: 'relative',
                                '&:hover': {
                                    transform: 'translateY(-8px)',
                                    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(59, 130, 246, 0.2)',
                                    borderColor: 'rgba(59, 130, 246, 0.3)',
                                },
                                '&::before': {
                                    content: '""',
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    right: 0,
                                    height: '2px',
                                    background: 'linear-gradient(90deg, #3B82F6, #8B5CF6, #3B82F6)',
                                    backgroundSize: '200% 100%',
                                    animation: 'shimmer 3s ease-in-out infinite',
                                }
                            }}>
                                <CardContent sx={{ 
                                    display: 'flex', 
                                    flexDirection: 'column', 
                                    flex: 1,
                                    p: 3,
                                    '&:last-child': { pb: 2 }
                                }}>
                                    <Typography variant="h6" sx={{ 
                                        mb: 1.5,
                                        fontWeight: 700,
                                        fontSize: '1.125rem',
                                        color: 'white',
                                        letterSpacing: '-0.025em'
                                    }}>
                                        {project.name}
                                    </Typography>
                                    <Typography variant="body2" sx={{ 
                                        mb: 3,
                                        color: 'rgba(255, 255, 255, 0.7)',
                                        lineHeight: 1.5,
                                        fontSize: '0.875rem'
                                    }}>
                                        {project.description || 'No description provided'}
                                    </Typography>
                                    
                                    <Box sx={{ mb: 2.5 }}>
                                        <Stack direction="row" spacing={1.5}>
                                            <Chip
                                                label={`${project.developerCount} Developers`}
                                                size="small"
                                                icon={<Users size={16} />}
                                                sx={{
                                                    bgcolor: 'rgba(59, 130, 246, 0.1)',
                                                    color: '#3B82F6',
                                                    border: '1px solid rgba(59, 130, 246, 0.3)',
                                                    borderRadius: '8px',
                                                    fontWeight: 500,
                                                    '& .MuiChip-icon': {
                                                        color: '#3B82F6'
                                                    },
                                                    '&:hover': {
                                                        bgcolor: 'rgba(59, 130, 246, 0.15)',
                                                        borderColor: 'rgba(59, 130, 246, 0.5)',
                                                    }
                                                }}
                                            />
                                            <Chip
                                                label={`${project.completedTaskCount}/${project.taskCount} Tasks`}
                                                size="small"
                                                icon={<CheckSquare size={16} />}
                                                sx={{
                                                    bgcolor: 'rgba(139, 92, 246, 0.1)',
                                                    color: '#8B5CF6',
                                                    border: '1px solid rgba(139, 92, 246, 0.3)',
                                                    borderRadius: '8px',
                                                    fontWeight: 500,
                                                    '& .MuiChip-icon': {
                                                        color: '#8B5CF6'
                                                    },
                                                    '&:hover': {
                                                        bgcolor: 'rgba(139, 92, 246, 0.15)',
                                                        borderColor: 'rgba(139, 92, 246, 0.5)',
                                                    }
                                                }}
                                            />
                                        </Stack>
                                    </Box>
                                    
                                    <Typography variant="caption" sx={{ 
                                        color: 'rgba(255, 255, 255, 0.5)',
                                        fontSize: '0.75rem',
                                        fontWeight: 400,
                                        lineHeight: 1.4
                                    }}>
                                        Created by <span style={{ color: 'rgba(255, 255, 255, 0.8)', fontWeight: 500 }}>{project.createdByUsername}</span> on {new Date(project.createdAt).toLocaleDateString()}
                                    </Typography>
                                </CardContent>
                                
                                <CardActions sx={{ 
                                    p: 2.5, 
                                    pt: 0,
                                    background: 'rgba(0, 0, 0, 0.2)',
                                    borderTop: '1px solid rgba(255, 255, 255, 0.05)'
                                }}>
                                    <Box sx={{ 
                                        width: '100%', 
                                        display: 'flex', 
                                        justifyContent: 'space-between', 
                                        alignItems: 'center' 
                                    }}>
                                        <Button 
                                            variant="text" 
                                            size="small" 
                                            onClick={() => handleViewProject(project.id)}
                                            sx={{
                                                color: '#3B82F6',
                                                fontWeight: 600,
                                                textTransform: 'none',
                                                fontSize: '0.875rem',
                                                px: 2,
                                                py: 1,
                                                borderRadius: '8px',
                                                '&:hover': {
                                                    bgcolor: 'rgba(59, 130, 246, 0.1)',
                                                    color: '#60A5FA',
                                                }
                                            }}
                                        >
                                            View Details
                                        </Button>
                                        {isManager && (
                                            <IconButton
                                                size="small"
                                                onClick={() => handleDeleteClick(project)}
                                                sx={{
                                                    color: 'rgba(239, 68, 68, 0.8)',
                                                    bgcolor: 'rgba(239, 68, 68, 0.1)',
                                                    border: '1px solid rgba(239, 68, 68, 0.2)',
                                                    borderRadius: '8px',
                                                    '&:hover': {
                                                        bgcolor: 'rgba(239, 68, 68, 0.15)',
                                                        color: '#EF4444',
                                                        borderColor: 'rgba(239, 68, 68, 0.4)',
                                                    }
                                                }}
                                            >
                                                <Trash2 size={16} />
                                            </IconButton>
                                        )}
                                    </Box>
                                </CardActions>
                            </Card>
                        </Box>
                    ))}
                </Box>
            ) : (
                <Paper sx={{ p: 3, textAlign: 'center' }}>
                    <Typography variant="body1" color="text.secondary">
                        No projects found. {isManager && 'Click "New Project" to create one.'}
                    </Typography>
                </Paper>
            )}

            {/* Create Project Form */}
            <Dialog open={isFormOpen} onClose={handleCloseForm} maxWidth="sm" fullWidth>
                <form onSubmit={handleSubmit}>
                    <DialogTitle>Create New Project</DialogTitle>
                    <DialogContent>
                        <TextField
                            autoFocus
                            margin="dense"
                            name="name"
                            label="Project Name"
                            type="text"
                            fullWidth
                            required
                            value={formData.name}
                            onChange={handleInputChange}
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
                            value={formData.description}
                            onChange={handleInputChange}
                            sx={{ mb: 2 }}
                        />
                        <FormControl fullWidth>
                            <InputLabel>Assign Developers</InputLabel>
                            <Select
                                multiple
                                value={formData.developerIds || []}
                                onChange={handleDeveloperChange}
                                renderValue={(selected) => (
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                        {selected.map((value) => {
                                            const user = users.find(u => u.id === value);
                                            return (
                                                <Chip key={value} label={user?.username || value} />
                                            );
                                        })}
                                    </Box>
                                )}
                                disabled={isLoadingUsers}
                            >
                                {isLoadingUsers ? (
                                    <MenuItem disabled>
                                        <CircularProgress size={20} />
                                        Loading developers...
                                    </MenuItem>
                                ) : (
                                    users.map((user) => (
                                        <MenuItem key={user.id} value={user.id}>
                                            {user.username}
                                        </MenuItem>
                                    ))
                                )}
                            </Select>
                        </FormControl>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleCloseForm}>Cancel</Button>
                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            disabled={createProjectMutation.isPending}
                        >
                            {createProjectMutation.isPending ? 'Creating...' : 'Create Project'}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={isDeleteDialogOpen} onClose={() => setIsDeleteDialogOpen(false)}>
                <DialogTitle>Delete Project</DialogTitle>
                <DialogContent>
                    <Typography>
                        Are you sure you want to delete the project "{selectedProject?.name}"?
                        This action cannot be undone.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setIsDeleteDialogOpen(false)}>Cancel</Button>
                    <Button
                        onClick={handleDeleteConfirm}
                        color="error"
                        variant="contained"
                        disabled={deleteProjectMutation.isPending}
                    >
                        {deleteProjectMutation.isPending ? 'Deleting...' : 'Delete'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
