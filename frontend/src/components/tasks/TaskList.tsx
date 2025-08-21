import { useState, useMemo, useEffect } from 'react';
import {
    Box,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    IconButton,
    Tooltip,
    Chip,
    TextField,
    Stack,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Typography,
    Divider,
    Grid,
    Card,
    CardContent,
    CardHeader,
    Collapse,
} from '@mui/material';
import { 
    Edit as EditIcon, 
    Delete as DeleteIcon,
    ExpandMore as ExpandMoreIcon,
    ExpandLess as ExpandLessIcon
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { tasksApi } from '../../services/api';
import { 
    Task, 
    TaskFilter, 
    TaskStatus, 
    TaskStatusLabels, 
    TaskStatusColors,
    TaskPriority,
    TaskPriorityLabels,
    TaskPriorityColors
} from '../../types/models';
import { useAuth } from '../../context/AuthContext';

interface TaskListProps {
    onEdit?: (task: Task) => void;
    onDelete?: (task: Task) => void;
    month?: string; // Format: YYYY-MM
    groupByDate?: boolean;
}

export default function TaskList({ onEdit, onDelete, month, groupByDate = true }: TaskListProps) {
    const { user, isManager } = useAuth();
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [expandedDates, setExpandedDates] = useState<Record<string, boolean>>({});
    const [filter, setFilter] = useState<TaskFilter>({
        page: page + 1,
        pageSize: rowsPerPage,
        searchTerm: '',
        month: month || format(new Date(), 'yyyy-MM'),
        groupByDate: groupByDate,
        status: undefined,
        priority: undefined,
        projectName: '',
        client: '',
    });

    // Update filter when month prop changes
    useEffect(() => {
        if (month) {
            console.log('Month prop changed to:', month);
            setFilter(prev => ({ ...prev, month }));
        }
    }, [month]);

    const { data, isLoading, error } = useQuery({
        queryKey: ['tasks', filter],
        queryFn: async () => {
            console.log('Fetching tasks with filter:', filter);
            try {
                const response = await tasksApi.getTasks(filter);
                console.log('Tasks response:', response);
                console.log('Tasks items:', response.data.items);
                console.log('Tasks count:', response.data.items.length);
                return response.data;
            } catch (error) {
                console.error('Error fetching tasks:', error);
                throw error;
            }
        },
        keepPreviousData: true,
    });

    const handleChangePage = (event: unknown, newPage: number) => {
        setPage(newPage);
        setFilter(prev => ({ ...prev, page: newPage + 1 }));
    };

    const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
        const newRowsPerPage = parseInt(event.target.value, 10);
        setRowsPerPage(newRowsPerPage);
        setPage(0);
        setFilter(prev => ({ ...prev, pageSize: newRowsPerPage, page: 1 }));
    };

    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const searchTerm = event.target.value;
        setFilter(prev => ({ ...prev, searchTerm, page: 1 }));
        setPage(0);
    };
    
    const handleStatusChange = (event: React.ChangeEvent<{ value: unknown }>) => {
        const status = event.target.value as TaskStatus | '';
        setFilter(prev => ({ 
            ...prev, 
            status: status === '' ? undefined : status as TaskStatus, 
            page: 1 
        }));
        setPage(0);
    };
    
    const handlePriorityChange = (event: React.ChangeEvent<{ value: unknown }>) => {
        const priority = event.target.value as TaskPriority | '';
        setFilter(prev => ({ 
            ...prev, 
            priority: priority === '' ? undefined : priority as TaskPriority, 
            page: 1 
        }));
        setPage(0);
    };
    
    const handleProjectChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const projectName = event.target.value;
        setFilter(prev => ({ ...prev, projectName, page: 1 }));
        setPage(0);
    };
    
    const handleClientChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const client = event.target.value;
        setFilter(prev => ({ ...prev, client, page: 1 }));
        setPage(0);
    };

    const canModifyTask = (task: Task) => {
        return isManager || task.createdById === user?.id;
    };
    
    const toggleDateExpansion = (date: string) => {
        setExpandedDates(prev => ({
            ...prev,
            [date]: !prev[date]
        }));
    };
    
    // Group tasks by date
    const tasksByDate = useMemo(() => {
        console.log('Data in tasksByDate memo:', data);
        if (!data?.items) {
            console.log('No items in data');
            return {};
        }
        
        console.log('Grouping tasks by date, items count:', data.items.length);
        return data.items.reduce<Record<string, Task[]>>((acc, task) => {
            const date = task.date;
            console.log('Processing task:', task.id, task.title, 'date:', date);
            if (!acc[date]) {
                acc[date] = [];
            }
            acc[date].push(task);
            return acc;
        }, {});
    }, [data?.items]);
    
    // Calculate total duration per date
    const durationByDate = useMemo(() => {
        return Object.entries(tasksByDate).reduce<Record<string, string>>((acc, [date, tasks]) => {
            const totalMinutes = tasks.reduce((sum, task) => {
                const [hours, minutes] = task.duration.split(':').map(Number);
                return sum + (hours * 60 + minutes);
            }, 0);
            
            const hours = Math.floor(totalMinutes / 60);
            const minutes = totalMinutes % 60;
            
            acc[date] = `${hours}h ${minutes}m`;
            return acc;
        }, {});
    }, [tasksByDate]);

    if (error) {
        return <div>Error loading tasks</div>;
    }

    return (
        <Box>
            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    Error loading tasks: {error instanceof Error ? error.message : 'Unknown error'}
                </Alert>
            )}
            <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                        label="Search tasks"
                        variant="outlined"
                        size="small"
                        value={filter.searchTerm}
                        onChange={handleSearchChange}
                        fullWidth
                    />
                </Grid>
                
                <Grid size={{ xs: 12, sm: 2 }}>
                    <FormControl fullWidth size="small">
                        <InputLabel>Status</InputLabel>
                        <Select
                            value={filter.status || ''}
                            onChange={handleStatusChange as any}
                            label="Status"
                        >
                            <MenuItem value="">
                                <em>All</em>
                            </MenuItem>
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
                </Grid>
                
                <Grid size={{ xs: 12, sm: 2 }}>
                    <FormControl fullWidth size="small">
                        <InputLabel>Priority</InputLabel>
                        <Select
                            value={filter.priority || ''}
                            onChange={handlePriorityChange as any}
                            label="Priority"
                        >
                            <MenuItem value="">
                                <em>All</em>
                            </MenuItem>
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
                </Grid>
                
                <Grid size={{ xs: 12, sm: 2 }}>
                    <TextField
                        label="Project"
                        variant="outlined"
                        size="small"
                        value={filter.projectName}
                        onChange={handleProjectChange}
                        fullWidth
                    />
                </Grid>
                
                <Grid size={{ xs: 12, sm: 2 }}>
                    <TextField
                        label="Client"
                        variant="outlined"
                        size="small"
                        value={filter.client}
                        onChange={handleClientChange}
                        fullWidth
                    />
                </Grid>
            </Grid>

            {isLoading ? (
                <Box sx={{ p: 2, textAlign: 'center' }}>Loading...</Box>
            ) : groupByDate ? (
                // Grouped by date view
                <Box>
                    {Object.entries(tasksByDate).sort(([dateA], [dateB]) => new Date(dateB).getTime() - new Date(dateA).getTime()).map(([date, tasks]) => (
                        <Card key={date} sx={{ mb: 2, display: 'flex', flexDirection: 'column' }}>
                            <CardHeader 
                                sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
                                title={
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Typography variant="h6">
                                            {format(new Date(date), 'EEEE, MMMM d, yyyy')}
                                        </Typography>
                                        <Typography variant="subtitle1" color="text.secondary">
                                            Total: {durationByDate[date]}
                                        </Typography>
                                    </Box>
                                }
                                action={
                                    <IconButton onClick={() => toggleDateExpansion(date)}>
                                        {expandedDates[date] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                                    </IconButton>
                                }
                            />
                            <Collapse in={expandedDates[date] !== false}>
                                <CardContent sx={{ p: 0, flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <TableContainer sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                        <Table size="small">
                                            <TableHead>
                                                <TableRow>
                                                    <TableCell>Task</TableCell>
                                                    <TableCell>Project</TableCell>
                                                    <TableCell>Priority</TableCell>
                                                    <TableCell>Time</TableCell>
                                                    <TableCell>Duration</TableCell>
                                                    <TableCell>Status</TableCell>
                                                    <TableCell>Manager</TableCell>
                                                    <TableCell>Client</TableCell>
                                                    <TableCell align="right">Actions</TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {tasks.map((task) => (
                                                    <TableRow key={task.id} hover>
                                                        <TableCell>
                                                            <Tooltip title={task.description || 'No description'}>
                                                                <Typography variant="body2">{task.title}</Typography>
                                                            </Tooltip>
                                                            {task.comments && (
                                                                <Typography variant="caption" color="text.secondary">
                                                                    {task.comments}
                                                                </Typography>
                                                            )}
                                                        </TableCell>
                                                        <TableCell>{task.projectName || 'No Project'}</TableCell>
                                                        <TableCell>
                                                            <Chip 
                                                                label={TaskPriorityLabels[task.priority]} 
                                                                size="small" 
                                                                color={TaskPriorityColors[task.priority] as any}
                                                                variant="outlined"
                                                            />
                                                        </TableCell>
                                                        <TableCell>
                                                            {`${task.startTime} - ${task.endTime}`}
                                                        </TableCell>
                                                        <TableCell>{task.duration}</TableCell>
                                                        <TableCell>
                                                            <Chip 
                                                                label={TaskStatusLabels[task.status]} 
                                                                size="small"
                                                                color={TaskStatusColors[task.status] as any}
                                                                variant="outlined"
                                                            />
                                                        </TableCell>
                                                        <TableCell>{task.manager || '-'}</TableCell>
                                                        <TableCell>{task.client || '-'}</TableCell>
                                                        <TableCell align="right">
                                                            {canModifyTask(task) && (
                                                                <>
                                                                    <Tooltip title="Edit">
                                                                        <IconButton
                                                                            size="small"
                                                                            onClick={() => onEdit?.(task)}
                                                                        >
                                                                            <EditIcon fontSize="small" />
                                                                        </IconButton>
                                                                    </Tooltip>
                                                                    <Tooltip title="Delete">
                                                                        <IconButton
                                                                            size="small"
                                                                            onClick={() => onDelete?.(task)}
                                                                            color="error"
                                                                        >
                                                                            <DeleteIcon fontSize="small" />
                                                                        </IconButton>
                                                                    </Tooltip>
                                                                </>
                                                            )}
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </CardContent>
                            </Collapse>
                        </Card>
                    ))}
                </Box>
            ) : (
                // Regular table view
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} aria-label="tasks table">
                        <TableHead>
                            <TableRow>
                                <TableCell>Date</TableCell>
                                <TableCell>Task</TableCell>
                                <TableCell>Project</TableCell>
                                <TableCell>Priority</TableCell>
                                <TableCell>Time</TableCell>
                                <TableCell>Duration</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Manager</TableCell>
                                <TableCell>Client</TableCell>
                                <TableCell align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={10} align="center">
                                        Loading...
                                    </TableCell>
                                </TableRow>
                            ) : data?.items && data.items.length > 0 ? (
                                data.items.map((task) => (
                                    <TableRow key={task.id} hover>
                                        <TableCell>
                                            {format(new Date(task.date), 'MMM dd, yyyy')}
                                        </TableCell>
                                        <TableCell>
                                            <Tooltip title={task.description || 'No description'}>
                                                <Typography variant="body2">{task.title}</Typography>
                                            </Tooltip>
                                            {task.comments && (
                                                <Typography variant="caption" color="text.secondary">
                                                    {task.comments}
                                                </Typography>
                                            )}
                                        </TableCell>
                                        <TableCell>{task.projectName || 'No Project'}</TableCell>
                                        <TableCell>
                                            <Chip 
                                                label={TaskPriorityLabels[task.priority]} 
                                                size="small" 
                                                color={TaskPriorityColors[task.priority] as any}
                                                variant="outlined"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            {`${task.startTime} - ${task.endTime}`}
                                        </TableCell>
                                        <TableCell>{task.duration}</TableCell>
                                        <TableCell>
                                            <Chip 
                                                label={TaskStatusLabels[task.status]} 
                                                size="small"
                                                color={TaskStatusColors[task.status] as any}
                                                variant="outlined"
                                            />
                                        </TableCell>
                                        <TableCell>{task.manager || '-'}</TableCell>
                                        <TableCell>{task.client || '-'}</TableCell>
                                        <TableCell align="right">
                                            {canModifyTask(task) && (
                                                <>
                                                    <Tooltip title="Edit">
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => onEdit?.(task)}
                                                        >
                                                            <EditIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Delete">
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => onDelete?.(task)}
                                                            color="error"
                                                        >
                                                            <DeleteIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={10} align="center">
                                        <Typography variant="body1" sx={{ py: 3 }}>
                                            No tasks found for the selected filters. 
                                            {filter.month && (
                                                <Box component="span" sx={{ display: 'block', mt: 1 }}>
                                                    Month: {format(new Date(filter.month + '-01'), 'MMMM yyyy')}
                                                </Box>
                                            )}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                    <TablePagination
                        rowsPerPageOptions={[5, 10, 25]}
                        component="div"
                        count={data?.totalCount || 0}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                    />
                </TableContainer>
            )}
        </Box>
    );
}