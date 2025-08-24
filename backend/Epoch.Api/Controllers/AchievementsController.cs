using Epoch.Api.DTOs;
using Epoch.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Epoch.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AchievementsController : ControllerBase
{
    private readonly IAchievementService _achievementService;
    private readonly ILogger<AchievementsController> _logger;

    public AchievementsController(
        IAchievementService achievementService,
        ILogger<AchievementsController> logger)
    {
        _achievementService = achievementService;
        _logger = logger;
    }
    
    [HttpGet]
    public async Task<ActionResult<IEnumerable<AchievementDto>>> GetAllAchievements()
    {
        try
        {
            var achievements = await _achievementService.GetAllAchievementsAsync();
            return Ok(achievements);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting achievements");
            return StatusCode(500, new { message = "An error occurred while retrieving achievements" });
        }
    }
    
    [HttpGet("my")]
    public async Task<ActionResult<IEnumerable<UserAchievementDto>>> GetMyAchievements()
    {
        var userId = GetCurrentUserId();
        if (userId == 0) return Unauthorized();
        
        try
        {
            var achievements = await _achievementService.GetUserAchievementsAsync(userId);
            return Ok(achievements);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting achievements for user {UserId}", userId);
            return StatusCode(500, new { message = "An error occurred while retrieving achievements" });
        }
    }
    
    [HttpGet("user/{userId}")]
    public async Task<ActionResult<IEnumerable<UserAchievementDto>>> GetUserAchievements(int userId)
    {
        var currentUserId = GetCurrentUserId();
        var isManager = User.IsInRole("Manager");
        
        // Only managers or the user themselves can see their achievements
        if (userId != currentUserId && !isManager)
        {
            return Forbid();
        }
        
        try
        {
            var achievements = await _achievementService.GetUserAchievementsAsync(userId);
            return Ok(achievements);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting achievements for user {UserId}", userId);
            return StatusCode(500, new { message = "An error occurred while retrieving achievements" });
        }
    }
    
    [HttpGet("leaderboard")]
    public async Task<ActionResult<LeaderboardDto>> GetLeaderboard([FromQuery] int limit = 10)
    {
        try
        {
            var leaderboard = await _achievementService.GetLeaderboardAsync(limit);
            return Ok(leaderboard);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting leaderboard");
            return StatusCode(500, new { message = "An error occurred while retrieving leaderboard" });
        }
    }
    
    private int GetCurrentUserId()
    {
        // Try multiple claim types for compatibility
        var userIdClaim = User.FindFirst("UserId")?.Value ?? 
                         User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? 
                         User.FindFirst("id")?.Value;
        
        return int.TryParse(userIdClaim, out int userId) ? userId : 0;
    }
}
