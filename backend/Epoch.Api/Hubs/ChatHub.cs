using System.Security.Claims;
using Epoch.Api.DTOs;
using Epoch.Api.Models;
using Epoch.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace Epoch.Api.Hubs;

[Authorize]
public class ChatHub : Hub
{
    private static readonly Dictionary<string, string> _userConnections = new();
    private readonly IChatService _chatService;
    private readonly ILogger<ChatHub> _logger;

    public ChatHub(IChatService chatService, ILogger<ChatHub> logger)
    {
        _chatService = chatService;
        _logger = logger;
    }

    public override async Task OnConnectedAsync()
    {
        var username = Context.User?.Identity?.Name;
        
        if (!string.IsNullOrEmpty(username))
        {
            // Store the connection ID for the user
            _userConnections[username] = Context.ConnectionId;
            
            // Add user to global chat group
            await Groups.AddToGroupAsync(Context.ConnectionId, "GlobalChat");
            
            // Notify others that user is online
            await Clients.Group("GlobalChat").SendAsync("UserConnected", username);
            
            _logger.LogInformation("User {Username} connected to ChatHub", username);
        }
        
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var username = Context.User?.Identity?.Name;
        
        if (!string.IsNullOrEmpty(username))
        {
            // Remove user from connection tracking
            _userConnections.Remove(username);
            
            // Notify others that user is offline
            await Clients.Group("GlobalChat").SendAsync("UserDisconnected", username);
            
            _logger.LogInformation("User {Username} disconnected from ChatHub", username);
        }
        
        await base.OnDisconnectedAsync(exception);
    }

    public async Task SendMessageToAll(string message)
    {
        var userId = GetUserId();
        if (userId == 0)
        {
            throw new HubException("User not authenticated");
        }

        try
        {
            var messageDto = new SendMessageDto
            {
                Content = message
            };
            
            var savedMessage = await _chatService.SaveMessageAsync(userId, messageDto);
            
            // Broadcast to all clients in global chat
            await Clients.Group("GlobalChat").SendAsync("ReceiveMessage", savedMessage);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error sending message to all from user {UserId}", userId);
            throw new HubException("Failed to send message");
        }
    }

    public async Task SendDirectMessage(int receiverId, string message)
    {
        var senderId = GetUserId();
        if (senderId == 0)
        {
            throw new HubException("User not authenticated");
        }

        try
        {
            var messageDto = new SendMessageDto
            {
                ReceiverId = receiverId,
                Content = message
            };
            
            var savedMessage = await _chatService.SaveMessageAsync(senderId, messageDto);
            
            // Get receiver's connection if online
            var receiverUsername = await _chatService.GetUsernameAsync(receiverId);
            if (_userConnections.TryGetValue(receiverUsername, out var connectionId))
            {
                // Send to specific user
                await Clients.Client(connectionId).SendAsync("ReceiveDirectMessage", savedMessage);
            }
            
            // Always send back to sender as well
            await Clients.Caller.SendAsync("ReceiveDirectMessage", savedMessage);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error sending direct message from user {SenderId} to {ReceiverId}", senderId, receiverId);
            throw new HubException("Failed to send direct message");
        }
    }

    public async Task MarkMessageAsRead(int messageId)
    {
        var userId = GetUserId();
        if (userId == 0)
        {
            throw new HubException("User not authenticated");
        }

        try
        {
            await _chatService.MarkMessageAsReadAsync(messageId, userId);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error marking message {MessageId} as read by user {UserId}", messageId, userId);
            throw new HubException("Failed to mark message as read");
        }
    }

    private int GetUserId()
    {
        var userIdClaim = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (int.TryParse(userIdClaim, out var userId))
        {
            return userId;
        }
        return 0;
    }
}
