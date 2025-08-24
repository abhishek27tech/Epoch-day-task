using Epoch.Api.DTOs;
using Epoch.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Epoch.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ChatController : ControllerBase
{
    private readonly IChatService _chatService;
    private readonly ILogger<ChatController> _logger;

    public ChatController(
        IChatService chatService,
        ILogger<ChatController> logger)
    {
        _chatService = chatService;
        _logger = logger;
    }
    
    [HttpGet("global")]
    public async Task<ActionResult<IEnumerable<ChatMessageDto>>> GetGlobalChatHistory([FromQuery] int limit = 50)
    {
        try
        {
            var messages = await _chatService.GetGlobalChatHistoryAsync(limit);
            return Ok(messages);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting global chat history");
            return StatusCode(500, new { message = "An error occurred while retrieving chat history" });
        }
    }
    
    [HttpGet("direct/{userId}")]
    public async Task<ActionResult<IEnumerable<ChatMessageDto>>> GetDirectMessages(int userId, [FromQuery] int limit = 50)
    {
        var currentUserId = GetCurrentUserId();
        if (currentUserId == 0) return Unauthorized();
        
        try
        {
            var messages = await _chatService.GetDirectMessagesAsync(currentUserId, userId, limit);
            return Ok(messages);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting direct messages between {UserId} and {OtherUserId}", currentUserId, userId);
            return StatusCode(500, new { message = "An error occurred while retrieving direct messages" });
        }
    }
    
    [HttpPost("message")]
    public async Task<ActionResult<ChatMessageDto>> SendMessage(SendMessageDto messageDto)
    {
        var userId = GetCurrentUserId();
        if (userId == 0) return Unauthorized();
        
        try
        {
            var message = await _chatService.SaveMessageAsync(userId, messageDto);
            return CreatedAtAction(nameof(GetGlobalChatHistory), null, message);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error sending message from user {UserId}", userId);
            return StatusCode(500, new { message = "An error occurred while sending message" });
        }
    }
    
    [HttpPost("message/{id}/read")]
    public async Task<IActionResult> MarkMessageAsRead(int id)
    {
        var userId = GetCurrentUserId();
        if (userId == 0) return Unauthorized();
        
        try
        {
            await _chatService.MarkMessageAsReadAsync(id, userId);
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error marking message {Id} as read for user {UserId}", id, userId);
            return StatusCode(500, new { message = "An error occurred while marking message as read" });
        }
    }
    
    [HttpGet("users/online")]
    public async Task<ActionResult<IEnumerable<UserDto>>> GetOnlineUsers()
    {
        try
        {
            var users = await _chatService.GetOnlineUsersAsync();
            return Ok(users);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting online users");
            return StatusCode(500, new { message = "An error occurred while retrieving online users" });
        }
    }
    
    private int GetCurrentUserId()
    {
        return int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out int userId) ? userId : 0;
    }
}
