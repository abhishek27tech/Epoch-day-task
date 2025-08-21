using Epoch.Api.Authorization;
using Epoch.Api.DTOs;
using Epoch.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Epoch.Api.Controllers;

/// <summary>
/// Controller for managing tasks in the Epoch time tracking system.
/// </summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TasksController : ControllerBase
{
    private readonly ITaskService _taskService;

    public TasksController(ITaskService taskService)
    {
        _taskService = taskService;
    }

    /// <summary>
    /// Retrieves a filtered list of tasks.
    /// </summary>
    /// <remarks>
    /// Managers can see all tasks, while developers can only see their own tasks.
    /// The results can be filtered by date range, searched by title/description,
    /// sorted by date or duration, and paginated.
    /// </remarks>
    /// <param name="filter">Filter parameters including date range, search term, sorting, and pagination.</param>
    /// <returns>A paginated list of tasks matching the filter criteria.</returns>
    /// <response code="200">Returns the filtered list of tasks.</response>
    /// <response code="401">If the user is not authenticated.</response>
    [HttpGet]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<PagedResultDto<TaskDto>>> GetTasks([FromQuery] TaskFilterDto filter)
    {
        var isManager = User.IsInRole("Manager");
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        Console.WriteLine($"User ID from token in TasksController: {userId}");
        var result = await _taskService.GetFilteredTasksAsync(filter, isManager, userId);
        return Ok(result);
    }
    
    /// <summary>
    /// Retrieves a summary of tasks for a specific month.
    /// </summary>
    /// <param name="month">Month in YYYY-MM format (e.g., 2023-05).</param>
    /// <param name="userId">Optional user ID to filter by. Managers can see any user's summary.</param>
    /// <returns>A summary of tasks for the specified month.</returns>
    /// <response code="200">Returns the task summary.</response>
    /// <response code="400">If the month format is invalid.</response>
    /// <response code="401">If the user is not authenticated.</response>
    /// <response code="403">If a non-manager tries to access another user's summary.</response>
    [HttpGet("summary")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<TaskSummaryDto>> GetTaskSummary([FromQuery] string month, [FromQuery] int? userId = null)
    {
        var isManager = User.IsInRole("Manager");
        var currentUserId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        Console.WriteLine($"User ID from token in TasksController: {currentUserId}");
        
        // If userId is not provided, use the current user's ID
        var targetUserId = userId ?? currentUserId;
        
        try
        {
            var result = await _taskService.GetTaskSummaryAsync(month, targetUserId, isManager, currentUserId);
            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    /// <summary>
    /// Retrieves a specific task by its ID.
    /// </summary>
    /// <param name="id">The ID of the task to retrieve.</param>
    /// <returns>The task with the specified ID.</returns>
    /// <response code="200">Returns the requested task.</response>
    /// <response code="401">If the user is not authenticated.</response>
    /// <response code="403">If the user does not have permission to access this task.</response>
    /// <response code="404">If the task with the specified ID is not found.</response>
    [HttpGet("{id}")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TaskDto>> GetTask(int id)
    {
        var isManager = User.IsInRole("Manager");
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        Console.WriteLine($"User ID from token in TasksController: {userId}");

        try
        {
            var task = await _taskService.GetTaskByIdAsync(id, userId, isManager);
            return Ok(task);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    /// <summary>
    /// Creates a new task.
    /// </summary>
    /// <param name="createTaskDto">The task data to create.</param>
    /// <returns>The newly created task.</returns>
    /// <response code="201">Returns the newly created task.</response>
    /// <response code="400">If the request is invalid.</response>
    /// <response code="401">If the user is not authenticated.</response>
    /// <response code="403">If a non-manager tries to assign a task to another user.</response>
    /// <response code="404">If the assigned user is not found.</response>
    [HttpPost]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TaskDto>> CreateTask(CreateTaskDto createTaskDto)
    {
        var isManager = User.IsInRole("Manager");
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        Console.WriteLine($"User ID from token in TasksController: {userId}");

        // Check if non-manager is trying to assign task to someone else
        if (!isManager && createTaskDto.AssignedToUserId.HasValue && createTaskDto.AssignedToUserId.Value != userId)
        {
            return Forbid();
        }

        try
        {
            var createdTask = await _taskService.CreateTaskAsync(userId, createTaskDto);
            return CreatedAtAction(nameof(GetTask), new { id = createdTask.Id }, createdTask);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    /// <summary>
    /// Updates an existing task.
    /// </summary>
    /// <param name="id">The ID of the task to update.</param>
    /// <param name="updateTaskDto">The updated task data.</param>
    /// <returns>The updated task.</returns>
    /// <response code="200">Returns the updated task.</response>
    /// <response code="400">If the request is invalid.</response>
    /// <response code="401">If the user is not authenticated.</response>
    /// <response code="403">If the user does not have permission to update this task.</response>
    /// <response code="404">If the task or assigned user is not found.</response>
    [HttpPut("{id}")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TaskDto>> UpdateTask(int id, UpdateTaskDto updateTaskDto)
    {
        var isManager = User.IsInRole("Manager");
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        Console.WriteLine($"User ID from token in TasksController: {userId}");

        // Check if non-manager is trying to assign task to someone else
        if (!isManager && updateTaskDto.AssignedToUserId.HasValue && updateTaskDto.AssignedToUserId.Value != userId)
        {
            return Forbid();
        }

        try
        {
            var updatedTask = await _taskService.UpdateTaskAsync(id, userId, isManager, updateTaskDto);
            return Ok(updatedTask);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    /// <summary>
    /// Deletes a task.
    /// </summary>
    /// <param name="id">The ID of the task to delete.</param>
    /// <returns>No content on successful deletion.</returns>
    /// <response code="204">If the task was successfully deleted.</response>
    /// <response code="401">If the user is not authenticated.</response>
    /// <response code="403">If the user does not have permission to delete this task.</response>
    /// <response code="404">If the task with the specified ID is not found.</response>
    [HttpDelete("{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> DeleteTask(int id)
    {
        var isManager = User.IsInRole("Manager");
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        Console.WriteLine($"User ID from token in TasksController: {userId}");

        try
        {
            await _taskService.DeleteTaskAsync(id, userId, isManager);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    /// <summary>
    /// Gets duration statistics for a user on a specific date.
    /// </summary>
    /// <param name="userId">The ID of the user to get stats for. Defaults to the current user.</param>
    /// <param name="date">The date to get stats for. Defaults to today.</param>
    /// <returns>Duration statistics for the day, week, and month containing the specified date.</returns>
    /// <response code="200">Returns the duration statistics.</response>
    /// <response code="401">If the user is not authenticated.</response>
    /// <response code="403">If a non-manager tries to access another user's stats.</response>
    /// <response code="404">If the user is not found.</response>
    [HttpGet("stats")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<UserDurationStatsDto>> GetUserDurationStats([FromQuery] int? userId = null, [FromQuery] DateOnly? date = null)
    {
        var isManager = User.IsInRole("Manager");
        var currentUserId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        Console.WriteLine($"User ID from token in TasksController: {currentUserId}");

        // Default to current user if not specified
        var targetUserId = userId ?? currentUserId;

        // Default to today if not specified
        var targetDate = date ?? DateOnly.FromDateTime(DateTime.Today);

        try
        {
            var stats = await _taskService.GetUserDurationStatsAsync(targetUserId, targetDate, isManager, currentUserId);
            return Ok(stats);
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }
}