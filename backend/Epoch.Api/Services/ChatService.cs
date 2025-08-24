using Epoch.Api.Data;
using Epoch.Api.DTOs;
using Epoch.Api.Models;
using Epoch.Api.Hubs;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace Epoch.Api.Services;

public class ChatService : IChatService
{
    private readonly DataContext _context;
    private readonly IHubContext<NotificationHub> _notificationHub;
    private readonly ILogger<ChatService> _logger;

    public ChatService(
        DataContext context, 
        IHubContext<NotificationHub> notificationHub,
        ILogger<ChatService> logger)
    {
        _context = context;
        _notificationHub = notificationHub;
        _logger = logger;
    }

    public async Task<IEnumerable<ChatMessageDto>> GetGlobalChatHistoryAsync(int limit = 50)
    {
        var messages = await _context.ChatMessages
            .Where(m => m.ReceiverId == null)
            .OrderByDescending(m => m.SentAt)
            .Take(limit)
            .Include(m => m.Sender)
            .ToListAsync();
            
        return messages.OrderBy(m => m.SentAt)
            .Select(MapToDto)
            .ToList();
    }

    public async Task<IEnumerable<ChatMessageDto>> GetDirectMessagesAsync(int userId, int otherUserId, int limit = 50)
    {
        var messages = await _context.ChatMessages
            .Where(m => 
                (m.SenderId == userId && m.ReceiverId == otherUserId) || 
                (m.SenderId == otherUserId && m.ReceiverId == userId))
            .OrderByDescending(m => m.SentAt)
            .Take(limit)
            .Include(m => m.Sender)
            .Include(m => m.Receiver)
            .ToListAsync();
            
        // Mark all received messages as read
        var unreadMessages = messages.Where(m => m.SenderId == otherUserId && !m.IsRead).ToList();
        if (unreadMessages.Any())
        {
            foreach (var message in unreadMessages)
            {
                message.IsRead = true;
            }
            await _context.SaveChangesAsync();
        }
            
        return messages.OrderBy(m => m.SentAt)
            .Select(MapToDto)
            .ToList();
    }

    public async Task<ChatMessageDto> SaveMessageAsync(int senderId, SendMessageDto messageDto)
    {
        var user = await _context.Users.FindAsync(senderId);
        if (user == null)
        {
            throw new InvalidOperationException("User not found");
        }
        
        // Check if receiver exists if specified
        User? receiver = null;
        if (messageDto.ReceiverId.HasValue)
        {
            receiver = await _context.Users.FindAsync(messageDto.ReceiverId.Value);
            if (receiver == null)
            {
                throw new InvalidOperationException("Receiver not found");
            }
        }
        
        var message = new ChatMessage
        {
            SenderId = senderId,
            ReceiverId = messageDto.ReceiverId,
            Content = messageDto.Content,
            SentAt = DateTime.UtcNow,
            IsRead = false,
            Metadata = messageDto.Metadata
        };
        
        _context.ChatMessages.Add(message);
        await _context.SaveChangesAsync();
        
        // If it's a direct message, create a notification for the receiver
        if (messageDto.ReceiverId.HasValue && receiver != null)
        {
            var notification = new Notification
            {
                UserId = messageDto.ReceiverId.Value,
                Title = "New message",
                Message = $"You have a new message from {user.Username}",
                Type = NotificationType.Message,
                IsRead = false,
                CreatedAt = DateTime.UtcNow,
                RelatedUserId = senderId,
                Data = messageDto.Content.Length > 50 ? $"{messageDto.Content.Substring(0, 47)}..." : messageDto.Content
            };
            
            _context.Notifications.Add(notification);
            await _context.SaveChangesAsync();
            
            // Send real-time notification to the receiver
            await _notificationHub.Clients
                .User(receiver.Id.ToString())
                .SendAsync("ReceiveNotification", MapNotificationToDto(notification));
        }
        
        // Load the message with sender details
        message = await _context.ChatMessages
            .Include(m => m.Sender)
            .Include(m => m.Receiver)
            .FirstOrDefaultAsync(m => m.Id == message.Id) ?? throw new InvalidOperationException("Failed to retrieve saved message");
        
        return MapToDto(message);
    }

    public async Task MarkMessageAsReadAsync(int messageId, int userId)
    {
        var message = await _context.ChatMessages
            .FirstOrDefaultAsync(m => m.Id == messageId && m.ReceiverId == userId);
            
        if (message != null && !message.IsRead)
        {
            message.IsRead = true;
            await _context.SaveChangesAsync();
        }
    }

    public async Task<string> GetUsernameAsync(int userId)
    {
        var user = await _context.Users.FindAsync(userId);
        return user?.Username ?? throw new InvalidOperationException("User not found");
    }

    public async Task<IEnumerable<UserDto>> GetOnlineUsersAsync()
    {
        // In a real application, you would check the connection status from SignalR
        // For now, we'll just return all active users
        var users = await _context.Users
            .Where(u => u.IsActive)
            .ToListAsync();
            
        return users.Select(u => new UserDto
        {
            Id = u.Id,
            Username = u.Username,
            Role = u.Role.ToString(),
            CreatedAt = u.CreatedAt,  // Pass DateTime directly, don't convert to string
            IsActive = u.IsActive
        }).ToList();
    }

    private static ChatMessageDto MapToDto(ChatMessage message)
    {
        return new ChatMessageDto
        {
            Id = message.Id,
            SenderId = message.SenderId,
            SenderUsername = message.Sender.Username,
            ReceiverId = message.ReceiverId,
            ReceiverUsername = message.Receiver?.Username,
            Content = message.Content,
            SentAt = message.SentAt.ToString("yyyy-MM-ddTHH:mm:ssZ"),
            IsRead = message.IsRead,
            Metadata = message.Metadata
        };
    }
    
    private static NotificationDto MapNotificationToDto(Notification notification)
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
