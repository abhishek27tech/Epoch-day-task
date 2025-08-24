using Epoch.Api.DTOs;
using Epoch.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Epoch.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProductivityController : ControllerBase
{
    private readonly IProductivityService _productivityService;
    private readonly ILogger<ProductivityController> _logger;

    public ProductivityController(
        IProductivityService productivityService,
        ILogger<ProductivityController> logger)
    {
        _productivityService = productivityService;
        _logger = logger;
    }
    
    [HttpGet]
    public async Task<ActionResult<IEnumerable<WorkingHoursDto>>> GetMyWorkingHours(
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null)
    {
        var userId = GetCurrentUserId();
        if (userId == 0) return Unauthorized();
        
        try
        {
            var workingHours = await _productivityService.GetUserWorkingHoursAsync(userId, startDate, endDate);
            return Ok(workingHours);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting working hours for user {UserId}", userId);
            return StatusCode(500, new { message = "An error occurred while retrieving working hours" });
        }
    }
    
    [HttpGet("{userId}")]
    [Authorize(Roles = "Manager")]
    public async Task<ActionResult<IEnumerable<WorkingHoursDto>>> GetUserWorkingHours(
        int userId,
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null)
    {
        try
        {
            var workingHours = await _productivityService.GetUserWorkingHoursAsync(userId, startDate, endDate);
            return Ok(workingHours);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting working hours for user {UserId}", userId);
            return StatusCode(500, new { message = "An error occurred while retrieving working hours" });
        }
    }
    
    [HttpPost]
    public async Task<ActionResult<WorkingHoursDto>> CreateWorkingHours(CreateWorkingHoursDto createDto)
    {
        var userId = GetCurrentUserId();
        if (userId == 0) return Unauthorized();
        
        try
        {
            var workingHours = await _productivityService.CreateWorkingHoursAsync(userId, createDto);
            return CreatedAtAction(nameof(GetMyWorkingHours), null, workingHours);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating working hours for user {UserId}", userId);
            return StatusCode(500, new { message = "An error occurred while creating working hours" });
        }
    }
    
    [HttpPut("{id}")]
    public async Task<ActionResult<WorkingHoursDto>> UpdateWorkingHours(int id, UpdateWorkingHoursDto updateDto)
    {
        var userId = GetCurrentUserId();
        if (userId == 0) return Unauthorized();
        
        try
        {
            var workingHours = await _productivityService.UpdateWorkingHoursAsync(id, userId, updateDto);
            return Ok(workingHours);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating working hours {Id} for user {UserId}", id, userId);
            return StatusCode(500, new { message = "An error occurred while updating working hours" });
        }
    }
    
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteWorkingHours(int id)
    {
        var userId = GetCurrentUserId();
        if (userId == 0) return Unauthorized();
        
        try
        {
            await _productivityService.DeleteWorkingHoursAsync(id, userId);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting working hours {Id} for user {UserId}", id, userId);
            return StatusCode(500, new { message = "An error occurred while deleting working hours" });
        }
    }
    
    [HttpGet("stats")]
    public async Task<ActionResult<ProductivityStatsDto>> GetMyProductivityStats(
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null)
    {
        var userId = GetCurrentUserId();
        if (userId == 0) return Unauthorized();
        
        try
        {
            var stats = await _productivityService.GetUserProductivityStatsAsync(userId, startDate, endDate);
            return Ok(stats);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting productivity stats for user {UserId}", userId);
            return StatusCode(500, new { message = "An error occurred while retrieving productivity stats" });
        }
    }
    
    [HttpGet("stats/{userId}")]
    [Authorize(Roles = "Manager")]
    public async Task<ActionResult<ProductivityStatsDto>> GetUserProductivityStats(
        int userId,
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null)
    {
        try
        {
            var stats = await _productivityService.GetUserProductivityStatsAsync(userId, startDate, endDate);
            return Ok(stats);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting productivity stats for user {UserId}", userId);
            return StatusCode(500, new { message = "An error occurred while retrieving productivity stats" });
        }
    }
    
    private int GetCurrentUserId()
    {
        return int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out int userId) ? userId : 0;
    }
}
