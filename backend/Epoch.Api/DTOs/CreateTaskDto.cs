using System.ComponentModel.DataAnnotations;
using Epoch.Api.Models;

namespace Epoch.Api.DTOs;

/// <summary>
/// Data transfer object for creating a new task.
/// </summary>
public class CreateTaskDto
{
    /// <summary>
    /// Title of the task (required, max 200 characters).
    /// </summary>
    [Required]
    [StringLength(200)]
    public string Title { get; set; } = string.Empty;

    /// <summary>
    /// Optional description of the task (max 2000 characters).
    /// </summary>
    [StringLength(2000)]
    public string? Description { get; set; }

    /// <summary>
    /// Date when the task is performed.
    /// </summary>
    [Required]
    public DateOnly Date { get; set; }

    /// <summary>
    /// Time when the task starts.
    /// </summary>
    [Required]
    public TimeOnly StartTime { get; set; }

    /// <summary>
    /// Time when the task ends (must be after StartTime).
    /// </summary>
    [Required]
    public TimeOnly EndTime { get; set; }

    /// <summary>
    /// User ID to assign the task to. Only managers can assign tasks to other users.
    /// If not provided, the task is assigned to the current user.
    /// </summary>
    public int? AssignedToUserId { get; set; }
    
    /// <summary>
    /// Optional project ID to associate this task with.
    /// </summary>
    public int? ProjectId { get; set; }
    
    /// <summary>
    /// Optional project name (if not linked to a project in the system).
    /// </summary>
    [StringLength(100)]
    public string? ProjectName { get; set; }
    
    /// <summary>
    /// Priority of the task. Defaults to Medium.
    /// </summary>
    public string Priority { get; set; } = "Medium";
    
    /// <summary>
    /// Optional comments about the task.
    /// </summary>
    [StringLength(1000)]
    public string? Comments { get; set; }
    
    /// <summary>
    /// Status of the task. Defaults to "YetToStart".
    /// </summary>
    public string Status { get; set; } = "YetToStart";
    
    /// <summary>
    /// Manager name associated with the task.
    /// </summary>
    [StringLength(100)]
    public string? Manager { get; set; }
    
    /// <summary>
    /// Client name associated with the task.
    /// </summary>
    [StringLength(100)]
    public string? Client { get; set; }
}