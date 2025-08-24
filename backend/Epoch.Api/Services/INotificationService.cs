using Epoch.Api.DTOs;
using Epoch.Api.Models;

namespace Epoch.Api.Services;

public interface INotificationService
{
    Task<IEnumerable<NotificationDto>> GetUserNotificationsAsync(int userId, bool unreadOnly = false, int limit = 50);
    Task<NotificationDto> CreateNotificationAsync(CreateNotificationDto notificationDto);
    Task MarkAsReadAsync(int notificationId, int userId);
    Task MarkAllAsReadAsync(int userId);
    Task<int> GetUnreadCountAsync(int userId);
    Task<NotificationDto> CreateSystemNotificationAsync(string title, string message, NotificationType type, int userId);
}
