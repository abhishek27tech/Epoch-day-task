using Epoch.Api.Data;
using Epoch.Api.DTOs;
using Epoch.Api.Models;
using Epoch.Api.Hubs;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace Epoch.Api.Services;

public class NotificationService : INotificationService
{
    private readonly DataContext _context;
    private readonly IHubContext<NotificationHub> _notificationHub;
    private readonly ILogger<NotificationService> _logger;

    public NotificationService(
        DataContext context, 
        IHubContext<NotificationHub> notificationHub,
        ILogger<NotificationService> logger)
    {
        _context = context;
        _notificationHub = notificationHub;
        _logger = logger;
    }

    public async Task<IEnumerable<NotificationDto>> GetUserNotificationsAsync(int userId, bool unreadOnly = false, int limit = 50)
    {
        var query = _context.Notifications
            .Where(n => n.UserId == userId);
            
        if (unreadOnly)
        {
            query = query.Where(n => !n.IsRead);
        }
        
        var notifications = await query
            .OrderByDescending(n => n.CreatedAt)
            .Take(limit)
            .ToListAsync();
            
        return notifications.Select(MapToDto).ToList();
    }

    public async Task<NotificationDto> CreateNotificationAsync(CreateNotificationDto createDto)
    {
        var user = await _context.Users.FindAsync(createDto.UserId);
        if (user == null)
        {
            throw new InvalidOperationException("User not found");
        }
        
        var notification = new Notification
        {
            UserId = createDto.UserId,
            Title = createDto.Title,
            Message = createDto.Message,
            Type = createDto.Type,
            IsRead = false,
            CreatedAt = DateTime.UtcNow,
            TaskId = createDto.TaskId,
            ProjectId = createDto.ProjectId,
            RelatedUserId = createDto.RelatedUserId,
            Data = createDto.Data
        };
        
        _context.Notifications.Add(notification);
        await _context.SaveChangesAsync();
        
        var notificationDto = MapToDto(notification);
        
        // Send real-time notification to the user
        await _notificationHub.Clients
            .User(user.Id.ToString())
            .SendAsync("ReceiveNotification", notificationDto);
            
        return notificationDto;
    }

    public async Task MarkAsReadAsync(int notificationId, int userId)
    {
        var notification = await _context.Notifications
            .FirstOrDefaultAsync(n => n.Id == notificationId && n.UserId == userId);
            
        if (notification != null && !notification.IsRead)
        {
            notification.IsRead = true;
            await _context.SaveChangesAsync();
        }
    }

    public async Task MarkAllAsReadAsync(int userId)
    {
        var unreadNotifications = await _context.Notifications
            .Where(n => n.UserId == userId && !n.IsRead)
            .ToListAsync();
            
        foreach (var notification in unreadNotifications)
        {
            notification.IsRead = true;
        }
        
        await _context.SaveChangesAsync();
    }

    public async Task<int> GetUnreadCountAsync(int userId)
    {
        return await _context.Notifications
            .CountAsync(n => n.UserId == userId && !n.IsRead);
    }

    public async Task<NotificationDto> CreateSystemNotificationAsync(string title, string message, NotificationType type, int userId)
    {
        var notificationDto = new CreateNotificationDto
        {
            UserId = userId,
            Title = title,
            Message = message,
            Type = type
        };
        
        return await CreateNotificationAsync(notificationDto);
    }

    private static NotificationDto MapToDto(Notification notification)
    {
        return new NotificationDto
        {
            Id = notification.Id,
            Title = notification.Title,
            Message = notification.Message,
            Type = notification.Type.ToString(),
            IsRead = notification.IsRead,
            CreatedAt = notification.CreatedAt.ToString("yyyy-MM-ddTHH:mm:ssZ"),
            TaskId = notification.TaskId,
            ProjectId = notification.ProjectId,
            RelatedUserId = notification.RelatedUserId,
            Data = notification.Data
        };
    }
}
