using Epoch.Api.Data;
using Epoch.Api.DTOs;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Epoch.Api.Services;

public class AchievementService : IAchievementService
{
    private readonly DataContext _context;
    private readonly ILogger<AchievementService> _logger;

    public AchievementService(DataContext context, ILogger<AchievementService> logger)
    {
        _context = context;
        _logger = logger;
    }
    
    public async Task<IEnumerable<AchievementDto>> GetAllAchievementsAsync()
    {
        try
        {
            _logger.LogInformation("Getting all achievements");
            
            var achievements = await _context.Achievements.ToListAsync();
            
            if (!achievements.Any())
            {
                _logger.LogInformation("No achievements found in database");
                return new List<AchievementDto>();
            }
            
            var result = achievements.Select(a => new AchievementDto
            {
                Id = a.Id,
                Code = a.Code ?? string.Empty,
                Name = a.Name ?? string.Empty,
                Description = a.Description ?? string.Empty,
                IconName = a.IconName ?? string.Empty
            }).ToList();
            
            _logger.LogInformation("Successfully retrieved {Count} achievements", result.Count);
            return result;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting all achievements");
            throw new InvalidOperationException("Failed to get achievements", ex);
        }
    }
    
    public async Task<IEnumerable<UserAchievementDto>> GetUserAchievementsAsync(int userId)
    {
        try
        {
            _logger.LogInformation("Getting achievements for user {UserId}", userId);
            
            var userAchievements = await _context.UserAchievements
                .Include(ua => ua.User)
                .Include(ua => ua.Achievement)
                .Where(ua => ua.UserId == userId)
                .OrderByDescending(ua => ua.EarnedAt)
                .ToListAsync();
                
            if (!userAchievements.Any())
            {
                _logger.LogInformation("No achievements found for user {UserId}", userId);
                return new List<UserAchievementDto>();
            }
            
            var result = new List<UserAchievementDto>();
            
            foreach (var ua in userAchievements)
            {
                try
                {
                    // Safe null checks for User and Achievement
                    if (ua.User == null)
                    {
                        _logger.LogWarning("User is null for UserAchievement {Id}, skipping", ua.Id);
                        continue;
                    }
                    
                    if (ua.Achievement == null)
                    {
                        _logger.LogWarning("Achievement is null for UserAchievement {Id}, skipping", ua.Id);
                        continue;
                    }
                    
                    result.Add(new UserAchievementDto
                    {
                        Id = ua.Id,
                        UserId = ua.UserId,
                        Username = ua.User.Username ?? "Unknown User",
                        Achievement = new AchievementDto
                        {
                            Id = ua.Achievement.Id,
                            Code = ua.Achievement.Code ?? string.Empty,
                            Name = ua.Achievement.Name ?? string.Empty,
                            Description = ua.Achievement.Description ?? string.Empty,
                            IconName = ua.Achievement.IconName ?? string.Empty
                        },
                        EarnedAt = ua.EarnedAt.ToString("yyyy-MM-ddTHH:mm:ssZ"),
                        Progress = ua.Progress,
                        ProgressData = ua.ProgressData
                    });
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Error processing UserAchievement {Id}, skipping", ua.Id);
                    continue;
                }
            }
            
            _logger.LogInformation("Successfully retrieved {Count} achievements for user {UserId}", result.Count, userId);
            return result;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting achievements for user {UserId}", userId);
            throw new InvalidOperationException($"Failed to get achievements for user {userId}", ex);
        }
    }
    
    public async Task<LeaderboardDto> GetLeaderboardAsync(int limit = 10)
    {
        try
        {
            _logger.LogInformation("Starting leaderboard generation with limit: {Limit}", limit);
            
            // Get all developers with null safety
            var users = await _context.Users
                .Where(u => u.IsActive && u.Role == Models.Role.Developer)
                .ToListAsync();
                
            if (!users.Any())
            {
                _logger.LogInformation("No active developers found, returning empty leaderboard");
                return new LeaderboardDto { Entries = new List<LeaderboardEntryDto>() };
            }
            
            // Get task completion counts with error handling
            Dictionary<int, int> taskCounts;
            try
            {
                taskCounts = await _context.TaskItems
                    .Where(t => t.Status == Models.TaskStatus.Done)
                    .GroupBy(t => t.CreatedById)
                    .Select(g => new { UserId = g.Key, Count = g.Count() })
                    .ToDictionaryAsync(g => g.UserId, g => g.Count);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Error getting task counts, using empty dictionary");
                taskCounts = new Dictionary<int, int>();
            }
                
            // Get hours worked with error handling
            Dictionary<int, double> hoursWorked;
            try
            {
                hoursWorked = await _context.WorkingHours
                    .GroupBy(w => w.UserId)
                    .Select(g => new { 
                        UserId = g.Key, 
                        TotalHours = g.Sum(w => w.Duration.Ticks) / (double)TimeSpan.TicksPerHour
                    })
                    .ToDictionaryAsync(g => g.UserId, g => g.TotalHours);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Error getting working hours, using empty dictionary");
                hoursWorked = new Dictionary<int, double>();
            }
                
            // Get achievement counts with error handling
            Dictionary<int, int> achievementCounts;
            try
            {
                achievementCounts = await _context.UserAchievements
                    .GroupBy(ua => ua.UserId)
                    .Select(g => new { UserId = g.Key, Count = g.Count() })
                    .ToDictionaryAsync(g => g.UserId, g => g.Count);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Error getting achievement counts, using empty dictionary");
                achievementCounts = new Dictionary<int, int>();
            }
                
            // Create leaderboard entries with null safety
            var entries = users
                .Where(u => !string.IsNullOrEmpty(u.Username)) // Filter out users without usernames
                .Select(u => new LeaderboardEntryDto
                {
                    UserId = u.Id,
                    Username = u.Username ?? "Unknown User", // Provide fallback
                    TasksCompleted = taskCounts.GetValueOrDefault(u.Id, 0),
                    HoursWorked = hoursWorked.GetValueOrDefault(u.Id, 0),
                    TotalDuration = FormatDuration(TimeSpan.FromHours(hoursWorked.GetValueOrDefault(u.Id, 0))),
                    AchievementsEarned = achievementCounts.GetValueOrDefault(u.Id, 0)
                })
                .ToList();
                
            if (!entries.Any())
            {
                _logger.LogInformation("No valid leaderboard entries created, returning empty leaderboard");
                return new LeaderboardDto { Entries = new List<LeaderboardEntryDto>() };
            }
            
            // Sort by tasks completed (primary) and hours worked (secondary)
            entries = entries
                .OrderByDescending(e => e.TasksCompleted)
                .ThenByDescending(e => e.HoursWorked)
                .Take(limit)
                .ToList();
                
            // Assign ranks
            for (int i = 0; i < entries.Count; i++)
            {
                entries[i].Rank = i + 1;
            }
            
            _logger.LogInformation("Successfully generated leaderboard with {Count} entries", entries.Count);
            
            return new LeaderboardDto
            {
                Entries = entries
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error occurred while generating leaderboard");
            throw new InvalidOperationException("Failed to generate leaderboard", ex);
        }
    }
    
    private static string FormatDuration(TimeSpan duration)
    {
        try
        {
            // Handle edge cases
            if (duration.TotalMilliseconds < 0)
            {
                return "0m";
            }
            
            if (duration.TotalHours < 1)
            {
                return $"{Math.Max(0, duration.Minutes)}m";
            }
            
            var days = Math.Max(0, duration.Days);
            var hours = Math.Max(0, duration.Hours);
            var minutes = Math.Max(0, duration.Minutes);
            
            return days > 0
                ? $"{days}d {hours}h {minutes}m"
                : $"{hours}h {minutes}m";
        }
        catch
        {
            return "0m"; // Fallback for any unexpected errors
        }
    }
}
