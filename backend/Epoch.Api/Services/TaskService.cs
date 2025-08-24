using Epoch.Api.DTOs;
using Epoch.Api.Models;
using Epoch.Api.Repositories;
using Microsoft.Extensions.Logging;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Threading.Tasks;

// Use alias to resolve the ambiguity between Epoch.Api.Models.TaskStatus and System.Threading.Tasks.TaskStatus
using TaskItemStatus = Epoch.Api.Models.TaskStatus;

namespace Epoch.Api.Services;

public class TaskService : ITaskService
{
    private readonly ITaskRepository _taskRepository;
    private readonly IUserRepository _userRepository;
    private readonly ILogger<TaskService> _logger;

    public TaskService(
        ITaskRepository taskRepository, 
        IUserRepository userRepository,
        ILogger<TaskService> logger)
    {
        _taskRepository = taskRepository;
        _userRepository = userRepository;
        _logger = logger;
    }

    public async Task<PagedResultDto<TaskDto>> GetFilteredTasksAsync(TaskFilterDto filter, bool isManager, int currentUserId)
    {
        // Validate page parameters
        if (filter.Page < 1) filter.Page = 1;
        if (filter.PageSize < 1) filter.PageSize = 10;
        if (filter.PageSize > 50) filter.PageSize = 50;

        // If not manager, can only filter own tasks
        var userId = !isManager ? currentUserId : filter.UserId;
        
        // If month filter is provided, parse it and set start/end dates
        if (!string.IsNullOrEmpty(filter.Month) && filter.Month.Length == 7) // Format: YYYY-MM
        {
            try
            {
                var year = int.Parse(filter.Month.Substring(0, 4));
                var month = int.Parse(filter.Month.Substring(5, 2));
                
                var startDate = new DateOnly(year, month, 1);
                var endDate = startDate.AddMonths(1).AddDays(-1);
                
                filter.StartDate = startDate;
                filter.EndDate = endDate;
            }
            catch (Exception)
            {
                // Invalid month format, ignore it
            }
        }

        var (items, totalCount) = await _taskRepository.GetFilteredAsync(
            filter.StartDate,
            filter.EndDate,
            userId,
            filter.ProjectId,
            filter.Status,
            filter.SearchTerm,
            filter.SortBy,
            filter.SortDescending,
            filter.Page,
            filter.PageSize,
            filter.ProjectName,
            filter.Priority,
            filter.Manager,
            filter.Client
        );

        var totalPages = (int)Math.Ceiling(totalCount / (double)filter.PageSize);

        return new PagedResultDto<TaskDto>
        {
            Items = items.Select(MapToDto).ToList(),
            TotalItems = totalCount,
            CurrentPage = filter.Page,
            PageSize = filter.PageSize,
            TotalPages = totalPages
        };
    }

    public async Task<TaskDto> GetTaskByIdAsync(int id, int currentUserId, bool isManager)
    {
        var task = await _taskRepository.GetByIdAsync(id);
        if (task == null)
        {
            throw new KeyNotFoundException($"Task with ID {id} not found.");
        }

        // Check if user has access to this task
        if (!isManager && task.CreatedById != currentUserId)
        {
            throw new UnauthorizedAccessException("You do not have permission to access this task.");
        }

        return MapToDto(task);
    }

    public async Task<TaskDto> CreateTaskAsync(int currentUserId, CreateTaskDto createTaskDto)
    {
        try
        {
            _logger.LogInformation("Creating task with data: {TaskData}", JsonSerializer.Serialize(createTaskDto));
            
            // If assignedToUserId is not provided, assign to current user
            var assignedToUserId = createTaskDto.AssignedToUserId ?? currentUserId;

            // Validate that the assigned user exists
            var assignedUser = await _userRepository.GetByIdAsync(assignedToUserId);
            if (assignedUser == null)
            {
                _logger.LogWarning("User with ID {UserId} not found when creating task", assignedToUserId);
                throw new KeyNotFoundException($"User with ID {assignedToUserId} not found.");
            }

            // Parse status string to enum or map to known values
            TaskItemStatus taskStatus = ParseTaskStatus(createTaskDto.Status);
            
            // Parse priority string to enum or map to known values
            TaskPriority taskPriority = ParseTaskPriority(createTaskDto.Priority);
            
            _logger.LogDebug("Parsed status: {Status}, priority: {Priority}", taskStatus.ToString(), taskPriority.ToString());
            
            var task = new TaskItem
            {
                Title = createTaskDto.Title,
                Description = createTaskDto.Description,
                Date = createTaskDto.Date,
                StartTime = createTaskDto.StartTime,
                EndTime = createTaskDto.EndTime,
                CreatedById = assignedToUserId,
                CreatedBy = assignedUser, // Explicitly set the CreatedBy navigation property
                ProjectId = createTaskDto.ProjectId,
                ProjectName = createTaskDto.ProjectName,
                Priority = taskPriority,
                Comments = createTaskDto.Comments,
                Status = taskStatus,
                Manager = createTaskDto.Manager,
                Client = createTaskDto.Client
            };

            // Calculate duration
            task.CalculateDuration();
            
            _logger.LogDebug("Calculated task duration: {Duration}", task.Duration);

            // Save to database
            var createdTask = await _taskRepository.CreateAsync(task);
            _logger.LogInformation("Successfully created task with ID {TaskId}", createdTask.Id);

            return MapToDto(createdTask);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating task: {ErrorMessage}. Task data: {TaskData}", 
                ex.Message, JsonSerializer.Serialize(createTaskDto));
            throw;
        }
    }
    
    private TaskItemStatus ParseTaskStatus(string? statusString)
    {
        if (string.IsNullOrEmpty(statusString))
        {
            return TaskItemStatus.YetToStart; // Default value
        }
        
        // Normalize the string by removing spaces and converting to lowercase
        string normalizedStatus = statusString.Replace(" ", "").ToLowerInvariant();
        
        return normalizedStatus switch
        {
            "yettostart" or "notstarted" or "pending" => TaskItemStatus.YetToStart,
            "inprogress" => TaskItemStatus.InProgress,
            "review" => TaskItemStatus.Review,
            "done" or "completed" => TaskItemStatus.Done,
            _ => TaskItemStatus.YetToStart // Default if no match
        };
    }
    
    private TaskPriority ParseTaskPriority(string? priorityString)
    {
        if (string.IsNullOrEmpty(priorityString))
        {
            return TaskPriority.Medium; // Default value
        }
        
        // Normalize the string by converting to lowercase
        string normalizedPriority = priorityString.ToLowerInvariant();
        
        return normalizedPriority switch
        {
            "high" => TaskPriority.High,
            "medium" or "normal" => TaskPriority.Medium,
            "low" => TaskPriority.Low,
            _ => TaskPriority.Medium // Default if no match
        };
    }

    public async Task<TaskDto> UpdateTaskAsync(int taskId, int currentUserId, bool isManager, UpdateTaskDto updateTaskDto)
    {
        var task = await _taskRepository.GetByIdAsync(taskId);
        if (task == null)
        {
            throw new KeyNotFoundException($"Task with ID {taskId} not found.");
        }

        // Check if user has permission to update this task
        if (!isManager && task.CreatedById != currentUserId)
        {
            throw new UnauthorizedAccessException("You do not have permission to update this task.");
        }

        // Update properties if provided
        if (updateTaskDto.Title != null)
        {
            task.Title = updateTaskDto.Title;
        }

        if (updateTaskDto.Description != null)
        {
            task.Description = updateTaskDto.Description;
        }

        if (updateTaskDto.Date.HasValue)
        {
            task.Date = updateTaskDto.Date.Value;
        }

        if (updateTaskDto.StartTime.HasValue)
        {
            task.StartTime = updateTaskDto.StartTime.Value;
        }

        if (updateTaskDto.EndTime.HasValue)
        {
            task.EndTime = updateTaskDto.EndTime.Value;
        }

        if (updateTaskDto.AssignedToUserId.HasValue && isManager)
        {
            // Only managers can reassign tasks
            var newAssignedUser = await _userRepository.GetByIdAsync(updateTaskDto.AssignedToUserId.Value);
            if (newAssignedUser == null)
            {
                throw new KeyNotFoundException($"User with ID {updateTaskDto.AssignedToUserId.Value} not found.");
            }

            task.CreatedById = updateTaskDto.AssignedToUserId.Value;
        }
        
        if (updateTaskDto.ProjectId.HasValue)
        {
            task.ProjectId = updateTaskDto.ProjectId.Value;
        }
        
        if (updateTaskDto.ProjectName != null)
        {
            task.ProjectName = updateTaskDto.ProjectName;
        }
        
        if (updateTaskDto.Priority != null)
        {
            task.Priority = ParseTaskPriority(updateTaskDto.Priority);
        }
        
        if (updateTaskDto.Comments != null)
        {
            task.Comments = updateTaskDto.Comments;
        }
        
        if (updateTaskDto.Status != null)
        {
            task.Status = ParseTaskStatus(updateTaskDto.Status);
        }
        
        if (updateTaskDto.Manager != null)
        {
            task.Manager = updateTaskDto.Manager;
        }
        
        if (updateTaskDto.Client != null)
        {
            task.Client = updateTaskDto.Client;
        }

        // Recalculate duration if start or end time changed
        if (updateTaskDto.StartTime.HasValue || updateTaskDto.EndTime.HasValue)
        {
            task.CalculateDuration();
        }

        // Save changes
        var updatedTask = await _taskRepository.UpdateAsync(task);

        return MapToDto(updatedTask);
    }

    public async Task DeleteTaskAsync(int taskId, int currentUserId, bool isManager)
    {
        var task = await _taskRepository.GetByIdAsync(taskId);
        if (task == null)
        {
            throw new KeyNotFoundException($"Task with ID {taskId} not found.");
        }

        // Check if user has permission to delete this task
        if (!isManager && task.CreatedById != currentUserId)
        {
            throw new UnauthorizedAccessException("You do not have permission to delete this task.");
        }

        await _taskRepository.DeleteAsync(taskId);
    }

    public async Task<UserDurationStatsDto> GetUserDurationStatsAsync(int userId, DateOnly date, bool isManager, int currentUserId)
    {
        // If not manager and trying to access another user's stats, throw exception
        if (!isManager && userId != currentUserId)
        {
            throw new UnauthorizedAccessException("You do not have permission to access this user's stats.");
        }

        // Get stats for the specified day, week, and month
        var dayStart = date;
        var dayEnd = date;

        var weekStart = date.AddDays(-(int)date.DayOfWeek);
        var weekEnd = weekStart.AddDays(6);

        var monthStart = new DateOnly(date.Year, date.Month, 1);
        var monthEnd = monthStart.AddMonths(1).AddDays(-1);

        var dayTasks = await _taskRepository.GetFilteredAsync(dayStart, dayEnd, userId, null, null, null, "date", false, 1, int.MaxValue);
        var weekTasks = await _taskRepository.GetFilteredAsync(weekStart, weekEnd, userId, null, null, null, "date", false, 1, int.MaxValue);
        var monthTasks = await _taskRepository.GetFilteredAsync(monthStart, monthEnd, userId, null, null, null, "date", false, 1, int.MaxValue);

        // Convert IEnumerable to list to avoid multiple enumeration
        var dayTasksList = dayTasks.Items.ToList();
        var weekTasksList = weekTasks.Items.ToList();
        var monthTasksList = monthTasks.Items.ToList();
        
        // Calculate total durations
        TimeSpan dayDuration = TimeSpan.Zero;
        foreach (var task in dayTasksList)
        {
            dayDuration = dayDuration.Add(task.Duration);
        }
        
        TimeSpan weekDuration = TimeSpan.Zero;
        foreach (var task in weekTasksList)
        {
            weekDuration = weekDuration.Add(task.Duration);
        }
        
        TimeSpan monthDuration = TimeSpan.Zero;
        foreach (var task in monthTasksList)
        {
            monthDuration = monthDuration.Add(task.Duration);
        }

        return new UserDurationStatsDto
        {
            UserId = userId,
            Date = date,
            DayDuration = dayDuration,
            WeekDuration = weekDuration,
            MonthDuration = monthDuration
        };
    }
    
    public async Task<TaskSummaryDto> GetTaskSummaryAsync(string month, int userId, bool isManager, int currentUserId)
    {
        // If not manager and trying to access another user's summary, throw exception
        if (!isManager && userId != currentUserId)
        {
            throw new UnauthorizedAccessException("You do not have permission to access this user's summary.");
        }
        
        // Parse month (format: YYYY-MM)
        if (string.IsNullOrEmpty(month))
        {
            // Default to current month if not specified
            month = DateTime.Now.ToString("yyyy-MM");
        }
        
        try
        {
            // Try to parse the month string
            DateOnly startDate;
            DateOnly endDate;
            
            // Format: YYYY-MM (e.g., 2025-08)
            if (month.Length >= 7 && month.Contains('-'))
            {
                string yearPart = month.Substring(0, 4);
                string monthPart = month.Substring(5, 2);
                
                if (int.TryParse(yearPart, out int year) && int.TryParse(monthPart, out int monthNum))
                {
                    // Validate month number
                    if (monthNum < 1 || monthNum > 12)
                    {
                        throw new ArgumentException("Invalid month number. Must be between 1 and 12.");
                    }
                    
                    startDate = new DateOnly(year, monthNum, 1);
                    endDate = startDate.AddMonths(1).AddDays(-1);
                }
                else
                {
                    throw new ArgumentException("Invalid month format. Expected format: YYYY-MM");
                }
            }
            // Try to parse as a full date string
            else
            {
                try
                {
                    var date = DateTime.Parse(month);
                    startDate = new DateOnly(date.Year, date.Month, 1);
                    endDate = startDate.AddMonths(1).AddDays(-1);
                }
                catch
                {
                    throw new ArgumentException("Invalid month format. Expected format: YYYY-MM");
                }
            }
            
            // Get all tasks for the month
            var tasks = await _taskRepository.GetFilteredAsync(
                startDate, 
                endDate, 
                userId, 
                null, 
                null, 
                null, 
                "date", 
                false, 
                1, 
                int.MaxValue
            );
            
            var tasksList = tasks.Items.ToList();
            
            // Calculate summary data
            TimeSpan totalDuration = TimeSpan.Zero;
            foreach (var task in tasksList)
            {
                totalDuration = totalDuration.Add(task.Duration);
            }
            var totalHours = totalDuration.TotalHours;
            
            // Tasks by status
            var tasksByStatus = tasksList
                .GroupBy(t => t.Status)
                .ToDictionary(g => g.Key.ToString(), g => g.Count());
            
            // Tasks by priority
            var tasksByPriority = tasksList
                .GroupBy(t => t.Priority)
                .ToDictionary(g => g.Key.ToString(), g => g.Count());
            
            // Hours per day
            var hoursPerDay = tasksList
                .GroupBy(t => t.Date)
                .ToDictionary(
                    g => g.Key.ToString("yyyy-MM-dd"), 
                    g => g.Sum(t => t.Duration.Ticks) / (double)TimeSpan.TicksPerHour
                );
            
            return new TaskSummaryDto
            {
                TotalTasks = tasksList.Count,
                TotalHours = totalHours,
                TotalDuration = totalDuration.ToString(),
                TasksByStatus = tasksByStatus,
                TasksByPriority = tasksByPriority,
                HoursPerDay = hoursPerDay
            };
        }
        catch (Exception ex)
        {
            throw new ArgumentException($"Error parsing month: {ex.Message}");
        }
    }

    private TaskDto MapToDto(TaskItem task)
    {
        if (task == null)
        {
            throw new ArgumentNullException(nameof(task));
        }
        
        return new TaskDto
        {
            Id = task.Id,
            Title = task.Title,
            Description = task.Description,
            Date = task.Date,
            StartTime = task.StartTime,
            EndTime = task.EndTime,
            Duration = task.Duration,
            CreatedById = task.CreatedById,
            CreatedByUsername = task.CreatedBy?.Username ?? "Unknown",
            ProjectId = task.ProjectId,
            ProjectName = task.Project?.Name ?? task.ProjectName,
            Priority = task.Priority,
            Comments = task.Comments,
            Status = task.Status,
            Manager = task.Manager,
            Client = task.Client
        };
    }
}