import axios from 'axios';
import type {
    Achievement,
    AssignDevelopersRequest,
    AuthResponse,
    ChatMessage,
    CreateProjectRequest,
    CreateTaskRequest,
    CreateUserRequest,
    CreateWorkingHoursRequest,
    Leaderboard,
    LeaderboardEntry,
    LoginRequest,
    Notification,
    PagedResult,
    ProductivityStats,
    Project,
    ProjectDetail,
    SendMessageRequest,
    Task,
    TaskFilter,
    TaskSummary,
    UpdateProjectRequest,
    UpdateTaskRequest,
    UpdateUserRequest,
    UpdateWorkingHoursRequest,
    User,
    UserAchievement,
    WorkingHours,
} from '../types/models';
import { Role } from '../types/models';

const api = axios.create({
    baseURL: 'http://localhost:5000/api', 
    headers: {
        'Content-Type': 'application/json',
    },
});

// Event to notify about auth errors
export const authErrorEvent = new EventTarget();

// Request interceptor for adding auth token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    
    // Check if this is an auth endpoint that doesn't require a token
    const isAuthEndpoint = config.url?.startsWith('/auth/');
    
    if (token) {
        // Log detailed request info for debugging
        console.log('Preparing request:', {
            url: config.url,
            method: config.method,
            tokenPreview: token.substring(0, 20) + '...',
            fullToken: token,
            headers: config.headers,
            baseURL: config.baseURL
        });

        // Set Authorization header with raw token
        config.headers.Authorization = `Bearer ${token}`;
        
        // Verify final header
        console.log('Final Authorization header:', {
            header: config.headers.Authorization?.substring(0, 30) + '...',
            url: config.url
        });
    } else if (!isAuthEndpoint) {
        // Only log warning for non-auth endpoints that don't have a token
        console.warn('No token found for request:', config.url);
    }
    
    return config;
}, (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
});

// Response interceptor for handling errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Log all errors except expected 401s from auth check
        const isAuthCheck = error.config?.url === '/auth/me';
        if (!(error.response?.status === 401 && isAuthCheck)) {
            console.error('API Error:', {
                url: error.config?.url,
                status: error.response?.status,
                message: error.message,
                data: error.response?.data
            });
        }
        
        // Handle unauthorized errors
        if (error.response?.status === 401) {
            // List of endpoints that should not trigger logout
            const url = error.config?.url || '';
            const isNotificationEndpoint = url.includes('/notifications');
            const isChatEndpoint = url.includes('/chat/');
            const isAuthEndpoint = isAuthCheck || url.includes('/auth/');
            const isAchievementEndpoint = url.includes('/achievements/');
            const isNonCriticalEndpoint = isNotificationEndpoint || isChatEndpoint || isAchievementEndpoint;
            
            // Only dispatch unauthorized event for important endpoints
            if (!isAuthCheck && !isNonCriticalEndpoint) {
                console.log(`401 from endpoint: ${url} - Dispatching unauthorized event`);
                authErrorEvent.dispatchEvent(new Event('unauthorized'));
            } else {
                console.log(`401 from endpoint: ${url} - Ignoring (non-critical endpoint)`);
            }
        }
        
        // Handle CORS and network errors
        if (error.message === 'Network Error') {
            console.error('Network Error - Possible CORS issue or API server is down');
            error.isNetworkError = true;
        }
        
        return Promise.reject(error);
    }
);

// Auth API
export const authApi = {
    login: (data: LoginRequest) => 
        api.post<AuthResponse>('/auth/login', data),
    
    register: (data: CreateUserRequest) => {
        // Ensure role is sent as a number
        const requestData = {
            username: data.username,
            password: data.password,
            role: Role.toNumber(data.role) // Convert to number to match backend enum
        };
        
        console.log('Register API call:', {
            endpoint: '/auth/register',
            requestData: {
                ...requestData,
                password: '***', // Don't log the actual password
                roleValue: data.role,
                roleNumber: Role.toNumber(data.role)
            }
        });
        
        return api.post<AuthResponse>('/auth/register', requestData);
    },
    
    getCurrentUser: () => 
        api.get<User>('/auth/me'),
};

// Tasks API
export const tasksApi = {
    // Special method just for getting tasks by user ID
    getUserTasks: async (userId: number, pageSize = 100, month?: string) => {
        try {
            console.log(`Fetching tasks specifically for user ${userId}`);
            
            // Try a simpler approach - just get all tasks and filter them client-side
            const allTasks = await api.get<PagedResult<Task>>('/tasks');
            
            if (allTasks.data && allTasks.data.items) {
                // Filter tasks to only those created by this user
                const userTasks = allTasks.data.items.filter(task => 
                    task.createdById === userId || 
                    // Add other conditions if tasks can be associated with users in different ways
                    false
                );
                
                console.log(`Found ${userTasks.length} tasks for user ${userId}`);
                
                // Return in the expected format
                return {
                    data: {
                        items: userTasks,
                        totalCount: userTasks.length,
                        pageNumber: 1,
                        pageSize: userTasks.length,
                        totalPages: 1
                    }
                };
            }
            
            // If we couldn't get all tasks, try the normal API
            return api.get<PagedResult<Task>>('/tasks', { 
                params: { 
                    createdById: userId,
                    pageSize,
                    month
                } 
            });
        } catch (error) {
            console.error(`Error fetching tasks for user ${userId}:`, error);
            // Return empty result instead of throwing
            return {
                data: {
                    items: [],
                    totalCount: 0,
                    pageNumber: 1,
                    pageSize: pageSize,
                    totalPages: 0
                }
            };
        }
    },
    getTasks: async (filter: TaskFilter) => {
        try {
            console.log("Sending tasks request with filter:", filter);
            
            // Make a direct request to list tasks for a specific user instead
            if (filter.userId || filter.createdById || filter.assignedToId) {
                // Create a new filter object without the user ID fields
                const userId = filter.userId || filter.createdById || filter.assignedToId;
                
                // We'll manually construct the request URL because the backend might have specific endpoint for user tasks
                // This is a workaround for the 400 Bad Request error
                console.log(`Trying to get tasks for user ID ${userId}`);
                
                // Try a different approach using a special endpoint format that might exist
                try {
                    const response = await api.get<PagedResult<Task>>(`/tasks/user/${userId}`, { 
                        params: {
                            pageSize: filter.pageSize,
                            month: filter.month
                        } 
                    });
                    return response;
                } catch (err) {
                    console.log("Special endpoint failed, trying standard endpoint:", err);
                    const response = await api.get<PagedResult<Task>>('/tasks', { params: filter });
                    return response;
                }
            } else {
                // Standard request for all tasks
                const response = await api.get<PagedResult<Task>>('/tasks', { params: filter });
                return response;
            }
        } catch (error) {
            console.error("Error in getTasks:", error);
            throw error;
        }
    },
    
    getTask: (id: number) => 
        api.get<Task>(`/tasks/${id}`),
    
    createTask: (task: CreateTaskRequest) => 
        api.post<Task>('/tasks', task),
    
    updateTask: (id: number, task: UpdateTaskRequest) => 
        api.put<Task>(`/tasks/${id}`, task),
    
    deleteTask: (id: number) => 
        api.delete(`/tasks/${id}`),
        
    getTaskSummary: async (month: string, userId?: number) => {
        const response = await api.get<TaskSummary>('/tasks/summary', { params: { month, userId } });
        return response; // Return the full response for the consumer to extract data
    },
};

// Users API
export const usersApi = {
    getUsers: async () => {
        const { data } = await api.get<User[]>('/users');
        return data; // already an array
    },
    
    getUser: async (id: number) => {
        // Use users list API and filter by ID client-side
        // This is a workaround since the /users/:id endpoint returns 405 Method Not Allowed
        const { data } = await api.get<User[]>('/users');
        const user = data.find(u => u.id === id);
        if (!user) throw new Error(`User with ID ${id} not found`);
        return { data: user };
    },
    
    createUser: (user: CreateUserRequest) => 
        api.post<User>('/users', user),
    
    updateUser: (id: number, user: UpdateUserRequest) => 
        api.put<User>(`/users/${id}`, user),
    
    deleteUser: (id: number) => 
        api.delete(`/users/${id}`),
        
    updatePassword: (data: { currentPassword: string; newPassword: string }) =>
        api.post('/users/change-password', data),
};

// Projects API
export const projectsApi = {
    getProjects: async () => {
        const { data } = await api.get<Project[]>('/projects');
        return data; // already an array
    },
    
    getProject: (id: number) => 
        api.get<ProjectDetail>(`/projects/${id}`),
    
    createProject: (project: CreateProjectRequest) => 
        api.post<Project>('/projects', project),
    
    updateProject: (id: number, project: UpdateProjectRequest) => 
        api.put<void>(`/projects/${id}`, project),
    
    deleteProject: (id: number) => 
        api.delete(`/projects/${id}`),
    
    assignDevelopers: (projectId: number, data: AssignDevelopersRequest) => 
        api.post<void>(`/projects/${projectId}/developers`, data),
    
    removeDeveloper: (projectId: number, userId: number) => 
        api.delete(`/projects/${projectId}/developers/${userId}`),
};

// Productivity API
export const productivityApi = {
    // Working Hours
    getMyWorkingHours: (startDate?: string, endDate?: string) => 
        api.get<WorkingHours[]>('/productivity', { 
            params: { startDate, endDate } 
        }),
    
    getUserWorkingHours: (userId: number, startDate?: string, endDate?: string) => 
        api.get<WorkingHours[]>(`/productivity/${userId}`, { 
            params: { startDate, endDate } 
        }),
    
    createWorkingHours: (hours: CreateWorkingHoursRequest) => 
        api.post<WorkingHours>('/productivity', hours),
    
    updateWorkingHours: (id: number, hours: UpdateWorkingHoursRequest) => 
        api.put<WorkingHours>(`/productivity/${id}`, hours),
    
    deleteWorkingHours: (id: number) => 
        api.delete(`/productivity/${id}`),
    
    // Productivity Stats
    getMyProductivityStats: (startDate?: string, endDate?: string) => 
        api.get<ProductivityStats>('/productivity/stats', { 
            params: { startDate, endDate } 
        }),
    
    getUserProductivityStats: (userId: number, startDate?: string, endDate?: string) => 
        api.get<ProductivityStats>(`/productivity/stats/${userId}`, { 
            params: { startDate, endDate } 
        }),
};

// Achievements API
export const achievementsApi = {
    getAllAchievements: () => 
        api.get<Achievement[]>('/achievements'),
    
    getMyAchievements: () => 
        api.get<UserAchievement[]>('/achievements/my'),
    
    getUserAchievements: (userId: number) => 
        api.get<UserAchievement[]>(`/achievements/user/${userId}`),
    
    getLeaderboard: (limit: number = 10) => 
        api.get<Leaderboard>('/achievements/leaderboard', { 
            params: { limit } 
        }),
};

// Notifications API
export const notificationsApi = {
    getMyNotifications: (unreadOnly: boolean = false, limit: number = 50) => 
        api.get<Notification[]>('/notifications', { 
            params: { unreadOnly, limit } 
        }),
    
    getUnreadCount: () => 
        api.get<number>('/notifications/count'),
    
    markAsRead: (id: number) => 
        api.post(`/notifications/${id}/read`),
    
    markAllAsRead: () => 
        api.post('/notifications/read-all'),
};

// Chat API
export const chatApi = {
    getGlobalChatHistory: (limit: number = 50) => 
        api.get<ChatMessage[]>('/chat/global', { 
            params: { limit } 
        }),
    
    getDirectMessages: (userId: number, limit: number = 50) => 
        api.get<ChatMessage[]>(`/chat/direct/${userId}`, { 
            params: { limit } 
        }),
    
    sendMessage: (message: SendMessageRequest) => 
        api.post<ChatMessage>('/chat/message', message),
    
    markMessageAsRead: (id: number) => 
        api.post(`/chat/message/${id}/read`),
    
    getOnlineUsers: () => 
        api.get<User[]>('/chat/users/online'),
};

export default api;