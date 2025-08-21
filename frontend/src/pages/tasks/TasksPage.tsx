import { useState } from 'react';
import {
    Box,
    Button,
    Typography,
    Dialog,
    DialogContent,
    DialogContentText,
    DialogActions,
    Tabs,
    Tab,
    Card,
    CardContent,
    Grid,
    Divider,
    Chip,
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { tasksApi } from '../../services/api';
import { Task, CreateTaskRequest, TaskSummary } from '../../types/models';
import TaskList from '../../components/tasks/TaskList';
import TaskForm from '../../components/tasks/TaskForm';
import { format, subMonths } from 'date-fns';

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
            id={`task-tabpanel-${index}`}
            aria-labelledby={`task-tab-${index}`}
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

export default function TasksPage() {
    const queryClient = useQueryClient();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [error, setError] = useState<string>('');
    const [tabValue, setTabValue] = useState(0);
    
    // Current month in YYYY-MM format
    const currentMonth = format(new Date(), 'yyyy-MM');
    
    // Previous months for history
    const prevMonth1 = format(subMonths(new Date(), 1), 'yyyy-MM');
    const prevMonth2 = format(subMonths(new Date(), 2), 'yyyy-MM');
    const prevMonth3 = format(subMonths(new Date(), 3), 'yyyy-MM');
    
    // Get month based on tab
    const getMonthForTab = (tab: number) => {
        switch (tab) {
            case 0: return currentMonth;
            case 1: return prevMonth1;
            case 2: return prevMonth2;
            case 3: return prevMonth3;
            default: return currentMonth;
        }
    };
    
    // Get month summary
    const { data: summary } = useQuery({
        queryKey: ['taskSummary', getMonthForTab(tabValue)],
        queryFn: () => tasksApi.getTaskSummary(getMonthForTab(tabValue)),
    });

    const createTaskMutation = useMutation({
        mutationFn: (task: CreateTaskRequest) => tasksApi.createTask(task),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            queryClient.invalidateQueries({ queryKey: ['taskSummary'] });
            handleCloseForm();
        },
        onError: () => {
            setError('Failed to create task. Please try again.');
        },
    });

    const updateTaskMutation = useMutation({
        mutationFn: ({ id, task }: { id: number; task: CreateTaskRequest }) =>
            tasksApi.updateTask(id, task),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            queryClient.invalidateQueries({ queryKey: ['taskSummary'] });
            handleCloseForm();
        },
        onError: () => {
            setError('Failed to update task. Please try again.');
        },
    });

    const deleteTaskMutation = useMutation({
        mutationFn: (id: number) => tasksApi.deleteTask(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            queryClient.invalidateQueries({ queryKey: ['taskSummary'] });
            setIsDeleteDialogOpen(false);
        },
        onError: () => {
            setError('Failed to delete task. Please try again.');
        },
    });

    const handleOpenForm = () => {
        setError('');
        setIsFormOpen(true);
    };

    const handleCloseForm = () => {
        setSelectedTask(null);
        setIsFormOpen(false);
        setError('');
    };

    const handleSubmit = (task: CreateTaskRequest) => {
        if (selectedTask) {
            updateTaskMutation.mutate({ id: selectedTask.id, task });
        } else {
            createTaskMutation.mutate(task);
        }
    };

    const handleEdit = (task: Task) => {
        setSelectedTask(task);
        setIsFormOpen(true);
    };

    const handleDelete = (task: Task) => {
        setSelectedTask(task);
        setIsDeleteDialogOpen(true);
    };

    const confirmDelete = () => {
        if (selectedTask) {
            deleteTaskMutation.mutate(selectedTask.id);
        }
    };
    
    const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
        setTabValue(newValue);
    };
    
    const formatMonthName = (monthStr: string) => {
        const [year, month] = monthStr.split('-');
        return format(new Date(parseInt(year), parseInt(month) - 1), 'MMMM yyyy');
    };

    return (
        <Box>
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h4">Tasks</Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleOpenForm}
                >
                    New Task
                </Button>
            </Box>
            
            {summary && (
                <Card sx={{ mb: 4 }}>
                    <CardContent>
                        <Typography variant="h6" gutterBottom>
                            Summary for {formatMonthName(getMonthForTab(tabValue))}
                        </Typography>
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={4}>
                                <Box sx={{ textAlign: 'center', p: 2, border: '1px solid #eee', borderRadius: 1 }}>
                                    <Typography variant="h3" color="primary">
                                        {summary?.totalHours ? summary.totalHours.toFixed(1) : '0.0'}h
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Total Hours
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <Box sx={{ textAlign: 'center', p: 2, border: '1px solid #eee', borderRadius: 1 }}>
                                    <Typography variant="h3" color="secondary">
                                        {summary?.totalTasks || 0}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Total Tasks
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <Box sx={{ p: 2, border: '1px solid #eee', borderRadius: 1 }}>
                                    <Typography variant="subtitle2" gutterBottom>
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
                                </Box>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            )}
            
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs value={tabValue} onChange={handleTabChange} aria-label="task history tabs">
                    <Tab label={`Current (${formatMonthName(currentMonth)})`} />
                    <Tab label={formatMonthName(prevMonth1)} />
                    <Tab label={formatMonthName(prevMonth2)} />
                    <Tab label={formatMonthName(prevMonth3)} />
                </Tabs>
            </Box>
            
            <TabPanel value={tabValue} index={0}>
                <TaskList
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    month={currentMonth}
                    groupByDate={true}
                />
            </TabPanel>
            
            <TabPanel value={tabValue} index={1}>
                <TaskList
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    month={prevMonth1}
                    groupByDate={true}
                />
            </TabPanel>
            
            <TabPanel value={tabValue} index={2}>
                <TaskList
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    month={prevMonth2}
                    groupByDate={true}
                />
            </TabPanel>
            
            <TabPanel value={tabValue} index={3}>
                <TaskList
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    month={prevMonth3}
                    groupByDate={true}
                />
            </TabPanel>

            <TaskForm
                open={isFormOpen}
                onClose={handleCloseForm}
                onSubmit={handleSubmit}
                initialData={selectedTask || undefined}
                isSubmitting={createTaskMutation.isPending || updateTaskMutation.isPending}
                error={error}
            />

            <Dialog
                open={isDeleteDialogOpen}
                onClose={() => setIsDeleteDialogOpen(false)}
            >
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete this task?
                        This action cannot be undone.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={() => setIsDeleteDialogOpen(false)}
                        color="primary"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={confirmDelete}
                        color="error"
                        variant="contained"
                        disabled={deleteTaskMutation.isPending}
                    >
                        {deleteTaskMutation.isPending ? 'Deleting...' : 'Delete'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}