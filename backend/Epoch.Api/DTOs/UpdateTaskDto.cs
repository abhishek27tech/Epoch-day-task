using System.ComponentModel.DataAnnotations;
using Epoch.Api.Models;

namespace Epoch.Api.DTOs;

/// <summary>
/// Data transfer object for updating a task.
/// </summary>
public class UpdateTaskDto
{
    /// <summary>
    /// Title of the task (max 200 characters).
    /// </summary>
    [StringLength(200)]
    public string? Title { get; set; }

    /// <summary>
    /// Optional description of the task (max 2000 characters).
    /// </summary>
    [StringLength(2000)]
    public string? Description { get; set; }

    /// <summary>
    /// Date when the task is performed.
    /// </summary>
    public DateOnly? Date { get; set; }

    /// <summary>
    /// Time when the task starts.
    /// </summary>
    public TimeOnly? StartTime { get; set; }

    /// <summary>
    /// Time when the task ends (must be after StartTime).
    /// </summary>
    public TimeOnly? EndTime { get; set; }

    /// <summary>
    /// User ID to assign the task to. Only managers can assign tasks to other users.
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
    /// Priority of the task.
    /// </summary>
    public string? Priority { get; set; }
    
    /// <summary>
    /// Optional comments about the task.
    /// </summary>
    [StringLength(1000)]
    public string? Comments { get; set; }
    
    /// <summary>
    /// Status of the task.
    /// </summary>
    public string? Status { get; set; }
    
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