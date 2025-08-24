export type RoleType = 'Manager' | 'Developer';

export const Role = {
    Manager: 'Manager' as RoleType,
    Developer: 'Developer' as RoleType,
    toNumber: (role: RoleType) => role === 'Manager' ? 1 : 2,
    fromNumber: (num: number) => num === 1 ? 'Manager' as RoleType : 'Developer' as RoleType
} as const;

// For display purposes
export const RoleLabels: Record<RoleType, string> = {
    'Manager': 'Manager',
    'Developer': 'Developer'
};

export interface User {
    id: number;
    username: string;
    role: RoleType;
    createdAt: string;
    isActive: boolean;
}

export type TaskStatus = 'YetToStart' | 'InProgress' | 'Review' | 'Done';

export const TaskStatusLabels: Record<TaskStatus, string> = {
    'YetToStart': 'Yet to Start',
    'InProgress': 'In Progress',
    'Review': 'Review',
    'Done': 'Done'
};

export const TaskStatusColors: Record<TaskStatus, string> = {
    'YetToStart': 'error',
    'InProgress': 'warning',
    'Review': 'info',
    'Done': 'success'
};

export type TaskPriority = 'Low' | 'Medium' | 'High';

export const TaskPriorityLabels: Record<TaskPriority, string> = {
    'Low': 'Low',
    'Medium': 'Medium',
    'High': 'High'
};

export const TaskPriorityColors: Record<TaskPriority, string> = {
    'Low': 'info',
    'Medium': 'warning',
    'High': 'error'
};

export interface Task {
    id: number;
    title: string;
    description?: string;
    date: string;
    startTime: string;
    endTime: string;
    duration: string;
    createdById: number;
    createdByUsername: string;
    projectId?: number;
    projectName?: string;
    priority: TaskPriority;
    comments?: string;
    status: TaskStatus;
    manager?: string;
    client?: string;
}

export interface TaskSummary {
    totalTasks: number;
    totalHours: number;
    totalDuration: string;
    tasksByStatus: Record<string, number>;
    tasksByPriority: Record<string, number>;
    hoursPerDay: Record<string, number>;
}

export interface AuthResponse {
    token: string;
    username: string;
    role: RoleType;
}

export interface LoginRequest {
    username: string;
    password: string;
}

export interface WorkingHours {
    id: number;
    userId: number;
    username: string;
    date: string;
    startTime: string;
    endTime: string;
    duration: string;
    notes?: string;
}

export interface CreateWorkingHoursRequest {
    date: string;
    startTime: string;
    endTime: string;
    notes?: string;
}

export interface UpdateWorkingHoursRequest {
    date?: string;
    startTime?: string;
    endTime?: string;
    notes?: string;
}

export interface ProductivityStats {
    averageDailyHours: number;
    hoursPerDay: Record<string, number>;
    hoursPerWeek: Record<string, number>;
    currentWeekHours: number;
    previousWeekHours: number;
    changePercentage: number;
    totalTasksCompleted: number;
    totalDuration: string;
}

export interface Achievement {
    id: number;
    code: string;
    name: string;
    description?: string;
    iconName?: string;
}

export interface UserAchievement {
    id: number;
    userId: number;
    username: string;
    achievement: Achievement;
    earnedAt: string;
    progress?: number;
    progressData?: string;
}

export interface LeaderboardEntry {
    userId: number;
    username: string;
    tasksCompleted: number;
    hoursWorked: number;
    totalDuration: string;
    achievementsEarned: number;
    rank: number;
}

export interface Leaderboard {
    entries: LeaderboardEntry[];
}

export type NotificationType = 'System' | 'TaskAssigned' | 'TaskUpdated' | 'ProjectCreated' | 
    'ProjectUpdated' | 'AchievementEarned' | 'Message';

export interface Notification {
    id: number;
    title: string;
    message?: string;
    type: NotificationType;
    isRead: boolean;
    createdAt: string;
    taskId?: number;
    projectId?: number;
    relatedUserId?: number;
    relatedUsername?: string;
    data?: string;
}

export interface ChatMessage {
    id: number;
    senderId: number;
    senderUsername: string;
    receiverId?: number;
    receiverUsername?: string;
    content: string;
    sentAt: string;
    isRead: boolean;
    metadata?: string;
}

export interface SendMessageRequest {
    receiverId?: number;
    content: string;
    metadata?: string;
}

export interface CreateTaskRequest {
    title: string;
    description?: string;
    date: string;
    startTime: string;
    endTime: string;
    assignedToUserId?: number;
    projectId?: number;
    projectName?: string;
    priority: TaskPriority;
    comments?: string;
    status: TaskStatus;
    manager?: string;
    client?: string;
}

export interface UpdateTaskRequest extends Partial<CreateTaskRequest> {
    id: number;
}

export interface CreateUserRequest {
    username: string;
    password: string;
    role: RoleType;
}

export interface UpdateUserRequest {
    role?: RoleType;
    password?: string;
    isActive?: boolean;
}

export interface TaskFilter {
    startDate?: string;
    endDate?: string;
    userId?: number;
    createdById?: number; // Added to match API expectation
    assignedToId?: number; // Another possible parameter name
    projectId?: number;
    projectName?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    manager?: string;
    client?: string;
    month?: string;
    searchTerm?: string;
    page?: number;
    pageSize?: number;
    groupByDate?: boolean;
}

export interface PagedResult<T> {
    items: T[];
    totalCount: number;
    pageNumber: number;
    pageSize: number;
    totalPages: number;
}

export interface Project {
    id: number;
    name: string;
    description?: string;
    createdAt: string;
    createdById: number;
    createdByUsername: string;
    developerCount: number;
    taskCount: number;
    completedTaskCount: number;
}

export interface ProjectDetail extends Project {
    developers: ProjectUser[];
    tasks: Task[];
}

export interface ProjectUser {
    id: number;
    userId: number;
    username: string;
    role: RoleType;
    assignedAt: string;
    taskCount: number;
    completedTaskCount: number;
}

export interface CreateProjectRequest {
    name: string;
    description?: string;
    developerIds?: number[];
}

export interface UpdateProjectRequest {
    name?: string;
    description?: string;
}

export interface AssignDevelopersRequest {
    developerIds: number[];
}