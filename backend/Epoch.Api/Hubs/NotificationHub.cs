using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace Epoch.Api.Hubs;

[Authorize]
public class NotificationHub : Hub
{
    private readonly ILogger<NotificationHub> _logger;

    public NotificationHub(ILogger<NotificationHub> logger)
    {
        _logger = logger;
    }

    public override async Task OnConnectedAsync()
    {
        var username = Context.User?.Identity?.Name;
        
        if (!string.IsNullOrEmpty(username))
        {
            // Add user to their personal group (for direct notifications)
            await Groups.AddToGroupAsync(Context.ConnectionId, $"user_{username}");
            
            // Add user to the developers group if they have that role
            if (Context.User?.IsInRole("Developer") == true)
            {
                await Groups.AddToGroupAsync(Context.ConnectionId, "developers");
            }
            
            // Add user to the managers group if they have that role
            if (Context.User?.IsInRole("Manager") == true)
            {
                await Groups.AddToGroupAsync(Context.ConnectionId, "managers");
            }
            
            _logger.LogInformation("User {Username} connected to NotificationHub", username);
        }
        
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var username = Context.User?.Identity?.Name;
        
        if (!string.IsNullOrEmpty(username))
        {
            _logger.LogInformation("User {Username} disconnected from NotificationHub", username);
        }
        
        await base.OnDisconnectedAsync(exception);
    }
}
