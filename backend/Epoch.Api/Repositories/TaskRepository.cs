using Epoch.Api.Data;
using Epoch.Api.DTOs;
using Epoch.Api.Models;
using Microsoft.EntityFrameworkCore;

// Use alias to resolve the ambiguity between Epoch.Api.Models.TaskStatus and System.Threading.Tasks.TaskStatus
using TaskItemStatus = Epoch.Api.Models.TaskStatus;

namespace Epoch.Api.Repositories;

public class TaskRepository : ITaskRepository
{
    private readonly DataContext _context;

    public TaskRepository(DataContext context)
    {
        _context = context;
    }

    public async Task<(IEnumerable<TaskItem> Items, int TotalCount)> GetFilteredAsync(
        DateOnly? startDate,
        DateOnly? endDate,
        int? userId,
        int? projectId,
        string? status,
        string? searchTerm,
        string sortBy,
        bool sortDescending,
        int page,
        int pageSize,
        string? projectName = null,
        string? priority = null,
        string? manager = null,
        string? client = null)
    {
        var query = _context.TaskItems
            .Include(t => t.CreatedBy)
            .Include(t => t.Project)
            .AsQueryable();

        // Apply filters
        if (startDate.HasValue)
        {
            query = query.Where(t => t.Date >= startDate.Value);
        }

        if (endDate.HasValue)
        {
            query = query.Where(t => t.Date <= endDate.Value);
        }

        if (userId.HasValue)
        {
            query = query.Where(t => t.CreatedById == userId.Value);
        }
        
        // Add project filter
        if (projectId.HasValue)
        {
            query = query.Where(t => t.ProjectId == projectId.Value);
        }
        
        // Add project name filter
        if (!string.IsNullOrEmpty(projectName))
        {
            query = query.Where(t => 
                (t.Project != null && t.Project.Name.Contains(projectName)) || 
                (t.ProjectName != null && t.ProjectName.Contains(projectName)));
        }
        
        // Add status filter
        if (!string.IsNullOrEmpty(status))
        {
            TaskItemStatus taskStatus;
            if (Enum.TryParse(status, true, out taskStatus))
            {
                query = query.Where(t => t.Status == taskStatus);
            }
            else
            {
                // Try to map common status names
                switch (status.ToLower())
                {
                    case "done":
                    case "completed":
                        query = query.Where(t => t.Status == TaskItemStatus.Done);
                        break;
                    case "in progress":
                    case "inprogress":
                        query = query.Where(t => t.Status == TaskItemStatus.InProgress);
                        break;
                    case "review":
                        query = query.Where(t => t.Status == TaskItemStatus.Review);
                        break;
                    case "yet to start":
                    case "yettostart":
                    case "pending":
                    case "not started":
                        query = query.Where(t => t.Status == TaskItemStatus.YetToStart);
                        break;
                }
            }
        }
        
        // Add priority filter
        if (!string.IsNullOrEmpty(priority))
        {
            TaskPriority taskPriority;
            if (Enum.TryParse(priority, true, out taskPriority))
            {
                query = query.Where(t => t.Priority == taskPriority);
            }
            else
            {
                // Try to map common priority names
                switch (priority.ToLower())
                {
                    case "high":
                        query = query.Where(t => t.Priority == TaskPriority.High);
                        break;
                    case "medium":
                    case "normal":
                        query = query.Where(t => t.Priority == TaskPriority.Medium);
                        break;
                    case "low":
                        query = query.Where(t => t.Priority == TaskPriority.Low);
                        break;
                }
            }
        }
        
        // Add manager filter
        if (!string.IsNullOrEmpty(manager))
        {
            query = query.Where(t => t.Manager != null && t.Manager.Contains(manager));
        }
        
        // Add client filter
        if (!string.IsNullOrEmpty(client))
        {
            query = query.Where(t => t.Client != null && t.Client.Contains(client));
        }

        // Add search filter
        if (!string.IsNullOrEmpty(searchTerm))
        {
            query = query.Where(t =>
                t.Title.Contains(searchTerm) ||
                (t.Description != null && t.Description.Contains(searchTerm)));
        }

        // Apply sorting
        query = sortBy.ToLower() switch
        {
            "date" => sortDescending
                ? query.OrderByDescending(t => t.Date).ThenByDescending(t => t.StartTime)
                : query.OrderBy(t => t.Date).ThenBy(t => t.StartTime),
            "duration" => sortDescending
                ? query.OrderByDescending(t => t.Duration)
                : query.OrderBy(t => t.Duration),
            "priority" => sortDescending
                ? query.OrderByDescending(t => t.Priority)
                : query.OrderBy(t => t.Priority),
            "status" => sortDescending
                ? query.OrderByDescending(t => t.Status)
                : query.OrderBy(t => t.Status),
            _ => sortDescending
                ? query.OrderByDescending(t => t.Date).ThenByDescending(t => t.StartTime)
                : query.OrderBy(t => t.Date).ThenBy(t => t.StartTime)
        };

        // Get total count
        var totalCount = await query.CountAsync();

        // Apply pagination
        var items = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (items, totalCount);
    }

    public async Task<TaskItem?> GetByIdAsync(int id)
    {
        return await _context.TaskItems
            .Include(t => t.CreatedBy)
            .Include(t => t.Project)
            .FirstOrDefaultAsync(t => t.Id == id);
    }

    public async Task<TaskItem> CreateAsync(TaskItem task)
    {
        _context.TaskItems.Add(task);
        await SaveChangesAsync();
        return task;
    }

    public async Task<TaskItem> UpdateAsync(TaskItem task)
    {
        _context.TaskItems.Update(task);
        await SaveChangesAsync();
        return task;
    }

    public async Task DeleteAsync(int taskId)
    {
        var task = await GetByIdAsync(taskId);
        if (task != null)
        {
            _context.TaskItems.Remove(task);
            await SaveChangesAsync();
        }
    }

    public async Task<bool> SaveChangesAsync()
    {
        return await _context.SaveChangesAsync() > 0;
    }

    public async Task<UserDurationStatsDto> GetUserDurationStatsAsync(int userId, DateOnly date)
    {
        // Calculate date ranges
        var dayStart = date;
        var dayEnd = date;

        var weekStart = date.AddDays(-(int)date.DayOfWeek);
        var weekEnd = weekStart.AddDays(6);

        var monthStart = new DateOnly(date.Year, date.Month, 1);
        var monthEnd = monthStart.AddMonths(1).AddDays(-1);

        // Get tasks for the day
        var dayTasks = await _context.TaskItems
            .Where(t => t.CreatedById == userId && t.Date >= dayStart && t.Date <= dayEnd)
            .ToListAsync();

        // Get tasks for the week
        var weekTasks = await _context.TaskItems
            .Where(t => t.CreatedById == userId && t.Date >= weekStart && t.Date <= weekEnd)
            .ToListAsync();

        // Get tasks for the month
        var monthTasks = await _context.TaskItems
            .Where(t => t.CreatedById == userId && t.Date >= monthStart && t.Date <= monthEnd)
            .ToListAsync();

        // Calculate durations
        TimeSpan dayDuration = TimeSpan.Zero;
        foreach (var task in dayTasks)
        {
            dayDuration = dayDuration.Add(task.Duration);
        }
        
        TimeSpan weekDuration = TimeSpan.Zero;
        foreach (var task in weekTasks)
        {
            weekDuration = weekDuration.Add(task.Duration);
        }
        
        TimeSpan monthDuration = TimeSpan.Zero;
        foreach (var task in monthTasks)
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
}