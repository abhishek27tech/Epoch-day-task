using Epoch.Api.Data;
using Epoch.Api.DTOs;
using Epoch.Api.Models;
using Microsoft.EntityFrameworkCore;
using TaskStatus = Epoch.Api.Models.TaskStatus;

namespace Epoch.Api.Services;

public class ProductivityService : IProductivityService
{
    private readonly DataContext _context;
    private readonly INotificationService _notificationService;
    private readonly ILogger<ProductivityService> _logger;

    public ProductivityService(
        DataContext context, 
        INotificationService notificationService,
        ILogger<ProductivityService> logger)
    {
        _context = context;
        _notificationService = notificationService;
        _logger = logger;
    }
    
    public async Task<IEnumerable<WorkingHoursDto>> GetUserWorkingHoursAsync(int userId, DateTime? startDate = null, DateTime? endDate = null)
    {
        var query = _context.WorkingHours
            .Include(w => w.User)
            .Where(w => w.UserId == userId);
            
        if (startDate.HasValue)
        {
            var startDateOnly = DateOnly.FromDateTime(startDate.Value);
            query = query.Where(w => w.Date >= startDateOnly);
        }
        
        if (endDate.HasValue)
        {
            var endDateOnly = DateOnly.FromDateTime(endDate.Value);
            query = query.Where(w => w.Date <= endDateOnly);
        }
        
        var workingHours = await query
            .OrderByDescending(w => w.Date)
            .ThenByDescending(w => w.StartTime)
            .ToListAsync();
            
        return workingHours.Select(MapToDto).ToList();
    }
    
    public async Task<WorkingHoursDto> CreateWorkingHoursAsync(int userId, CreateWorkingHoursDto createDto)
    {
        var user = await _context.Users.FindAsync(userId) 
            ?? throw new InvalidOperationException("User not found");
            
        if (!DateOnly.TryParse(createDto.Date, out var date))
        {
            throw new InvalidOperationException("Invalid date format");
        }
        
        if (!TimeOnly.TryParse(createDto.StartTime, out var startTime))
        {
            throw new InvalidOperationException("Invalid start time format");
        }
        
        if (!TimeOnly.TryParse(createDto.EndTime, out var endTime))
        {
            throw new InvalidOperationException("Invalid end time format");
        }
        
        var workingHours = new WorkingHours
        {
            UserId = userId,
            Date = date,
            StartTime = startTime,
            EndTime = endTime,
            Notes = createDto.Notes
        };
        
        workingHours.CalculateDuration();
        
        _context.WorkingHours.Add(workingHours);
        await _context.SaveChangesAsync();
        
        // Check if user earned any achievements
        await CheckAndAwardAchievementsAsync(userId);
        
        workingHours = await _context.WorkingHours
            .Include(w => w.User)
            .FirstOrDefaultAsync(w => w.Id == workingHours.Id) 
            ?? throw new InvalidOperationException("Failed to retrieve created working hours");
            
        return MapToDto(workingHours);
    }
    
    public async Task<WorkingHoursDto> UpdateWorkingHoursAsync(int id, int userId, UpdateWorkingHoursDto updateDto)
    {
        var workingHours = await _context.WorkingHours
            .Include(w => w.User)
            .FirstOrDefaultAsync(w => w.Id == id && w.UserId == userId) 
            ?? throw new InvalidOperationException("Working hours not found or you don't have permission to update them");
            
        if (updateDto.Date != null && DateOnly.TryParse(updateDto.Date, out var date))
        {
            workingHours.Date = date;
        }
        
        if (updateDto.StartTime != null && TimeOnly.TryParse(updateDto.StartTime, out var startTime))
        {
            workingHours.StartTime = startTime;
        }
        
        if (updateDto.EndTime != null && TimeOnly.TryParse(updateDto.EndTime, out var endTime))
        {
            workingHours.EndTime = endTime;
        }
        
        if (updateDto.Notes != null)
        {
            workingHours.Notes = updateDto.Notes;
        }
        
        workingHours.CalculateDuration();
        
        await _context.SaveChangesAsync();
        
        return MapToDto(workingHours);
    }
    
    public async Task DeleteWorkingHoursAsync(int id, int userId)
    {
        var workingHours = await _context.WorkingHours
            .FirstOrDefaultAsync(w => w.Id == id && w.UserId == userId) 
            ?? throw new InvalidOperationException("Working hours not found or you don't have permission to delete them");
            
        _context.WorkingHours.Remove(workingHours);
        await _context.SaveChangesAsync();
    }
    
    public async Task<ProductivityStatsDto> GetUserProductivityStatsAsync(int userId, DateTime? startDate = null, DateTime? endDate = null)
    {
        // Default to the last 30 days if no date range is provided
        var effectiveStartDate = startDate ?? DateTime.UtcNow.AddDays(-30);
        var effectiveEndDate = endDate ?? DateTime.UtcNow;
        
        var startDateOnly = DateOnly.FromDateTime(effectiveStartDate);
        var endDateOnly = DateOnly.FromDateTime(effectiveEndDate);
        
        // Get working hours
        var workingHours = await _context.WorkingHours
            .Where(w => w.UserId == userId && w.Date >= startDateOnly && w.Date <= endDateOnly)
            .OrderBy(w => w.Date)
            .ToListAsync();
            
        // Get completed tasks
        var completedTasks = await _context.TaskItems
            .CountAsync(t => t.CreatedById == userId && 
                t.Date >= startDateOnly && t.Date <= endDateOnly && 
                t.Status == TaskStatus.Done);
                
        // Calculate statistics
        var stats = new ProductivityStatsDto
        {
            TotalTasksCompleted = completedTasks
        };
        
        if (!workingHours.Any())
        {
            return stats;
        }
        
        // Hours per day
        var hoursPerDay = new Dictionary<string, double>();
        foreach (var day in workingHours.GroupBy(w => w.Date))
        {
            hoursPerDay[day.Key.ToString("yyyy-MM-dd")] = day.Sum(w => w.Duration.Ticks) / (double)TimeSpan.TicksPerHour;
        }
        stats.HoursPerDay = hoursPerDay;
        
        // Average daily hours
        stats.AverageDailyHours = hoursPerDay.Values.Average();
        
        // Hours per week
        var hoursPerWeek = new Dictionary<string, double>();
        var calendar = System.Globalization.CultureInfo.InvariantCulture.Calendar;
        foreach (var wh in workingHours)
        {
            var date = wh.Date.ToDateTime(TimeOnly.MinValue);
            var weekNum = calendar.GetWeekOfYear(
                date, 
                System.Globalization.CalendarWeekRule.FirstDay, 
                DayOfWeek.Monday);
            var weekKey = $"{date.Year}-W{weekNum:D2}";
            
            if (!hoursPerWeek.ContainsKey(weekKey))
            {
                hoursPerWeek[weekKey] = 0;
            }
            hoursPerWeek[weekKey] += wh.Duration.Ticks / (double)TimeSpan.TicksPerHour;
        }
        stats.HoursPerWeek = hoursPerWeek;
        
        // Current week and previous week comparison
        var today = DateTime.UtcNow;
        var currentWeekStart = today.AddDays(-(int)today.DayOfWeek + 1).Date;
        var previousWeekStart = currentWeekStart.AddDays(-7);
        
        var currentWeekStartDateOnly = DateOnly.FromDateTime(currentWeekStart);
        var previousWeekStartDateOnly = DateOnly.FromDateTime(previousWeekStart);
        
        stats.CurrentWeekHours = workingHours
            .Where(w => w.Date >= currentWeekStartDateOnly)
            .Sum(w => w.Duration.Ticks) / (double)TimeSpan.TicksPerHour;
            
        stats.PreviousWeekHours = workingHours
            .Where(w => w.Date >= previousWeekStartDateOnly && w.Date < currentWeekStartDateOnly)
            .Sum(w => w.Duration.Ticks) / (double)TimeSpan.TicksPerHour;
            
        if (stats.PreviousWeekHours > 0)
        {
            stats.ChangePercentage = ((stats.CurrentWeekHours - stats.PreviousWeekHours) / stats.PreviousWeekHours) * 100;
        }
        
        // Total duration
        var totalDuration = TimeSpan.FromHours(workingHours.Sum(w => w.Duration.Ticks) / (double)TimeSpan.TicksPerHour);
        stats.TotalDuration = FormatDuration(totalDuration);
        
        return stats;
    }
    
    public async Task CheckAndAwardAchievementsAsync(int userId)
    {
        // Check for Task Master achievement (10 completed tasks)
        var completedTaskCount = await _context.TaskItems
            .CountAsync(t => t.CreatedById == userId && t.Status == TaskStatus.Done);
            
        if (completedTaskCount >= 10)
        {
            await AwardAchievementAsync(userId, "TASK_MASTER");
        }
        else if (completedTaskCount >= 1)
        {
            await AwardAchievementAsync(userId, "FIRST_TASK");
        }
        
        // Check for Workhorse achievement (100 hours worked)
        var totalHours = await _context.WorkingHours
            .Where(w => w.UserId == userId)
            .SumAsync(w => w.Duration.Ticks) / (double)TimeSpan.TicksPerHour;
            
        if (totalHours >= 100)
        {
            await AwardAchievementAsync(userId, "WORKHORSE");
        }
        
        // Check for Streak Master achievement (5 days in a row)
        var recentWorkingDays = await _context.WorkingHours
            .Where(w => w.UserId == userId)
            .OrderByDescending(w => w.Date)
            .Select(w => w.Date)
            .Distinct()
            .Take(30) // Look at last 30 days max
            .ToListAsync();
            
        var longestStreak = CalculateLongestStreak(recentWorkingDays);
        if (longestStreak >= 5)
        {
            await AwardAchievementAsync(userId, "STREAK_MASTER");
        }
        
        // Check for Overachiever achievement (5 tasks in a single day)
        var tasksPerDay = await _context.TaskItems
            .Where(t => t.CreatedById == userId && t.Status == TaskStatus.Done)
            .GroupBy(t => t.Date)
            .Select(g => new { Date = g.Key, Count = g.Count() })
            .ToListAsync();
            
        if (tasksPerDay.Any(t => t.Count >= 5))
        {
            await AwardAchievementAsync(userId, "OVERACHIEVER");
        }
    }
    
    private async Task AwardAchievementAsync(int userId, string achievementCode)
    {
        // Check if user already has this achievement
        var achievement = await _context.Achievements
            .FirstOrDefaultAsync(a => a.Code == achievementCode);
            
        if (achievement == null)
        {
            _logger.LogError("Achievement code {Code} not found", achievementCode);
            return;
        }
        
        var existingUserAchievement = await _context.UserAchievements
            .FirstOrDefaultAsync(ua => ua.UserId == userId && ua.AchievementId == achievement.Id);
            
        if (existingUserAchievement != null)
        {
            // User already has this achievement
            return;
        }
        
        // Award the achievement
        var userAchievement = new UserAchievement
        {
            UserId = userId,
            AchievementId = achievement.Id,
            EarnedAt = DateTime.UtcNow
        };
        
        _context.UserAchievements.Add(userAchievement);
        await _context.SaveChangesAsync();
        
        // Send notification
        await _notificationService.CreateSystemNotificationAsync(
            $"Achievement Unlocked: {achievement.Name}",
            achievement.Description ?? $"You've earned the {achievement.Name} achievement!",
            NotificationType.AchievementEarned,
            userId);
            
        _logger.LogInformation("User {UserId} earned achievement {AchievementName}", userId, achievement.Name);
    }
    
    private static int CalculateLongestStreak(List<DateOnly> dates)
    {
        if (!dates.Any())
        {
            return 0;
        }
        
        dates = dates.OrderBy(d => d).ToList();
        
        int currentStreak = 1;
        int longestStreak = 1;
        
        for (int i = 1; i < dates.Count; i++)
        {
            var expectedDate = dates[i - 1].AddDays(1);
            
            if (dates[i] == expectedDate)
            {
                currentStreak++;
                longestStreak = Math.Max(longestStreak, currentStreak);
            }
            else
            {
                currentStreak = 1;
            }
        }
        
        return longestStreak;
    }
    
    private static string FormatDuration(TimeSpan duration)
    {
        if (duration.TotalHours < 1)
        {
            return $"{duration.Minutes}m";
        }
        
        return duration.Days > 0
            ? $"{duration.Days}d {duration.Hours}h {duration.Minutes}m"
            : $"{(int)duration.TotalHours}h {duration.Minutes}m";
    }
    
    private static WorkingHoursDto MapToDto(WorkingHours workingHours)
    {
        return new WorkingHoursDto
        {
            Id = workingHours.Id,
            UserId = workingHours.UserId,
            Username = workingHours.User?.Username ?? "",
            Date = workingHours.Date.ToString("yyyy-MM-dd"),
            StartTime = workingHours.StartTime.ToString("HH:mm"),
            EndTime = workingHours.EndTime.ToString("HH:mm"),
            Duration = FormatDuration(workingHours.Duration),
            Notes = workingHours.Notes
        };
    }
}
