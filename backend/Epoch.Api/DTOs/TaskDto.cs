using Epoch.Api.Models;

// Use alias to resolve the ambiguity between Epoch.Api.Models.TaskStatus and System.Threading.Tasks.TaskStatus
using TaskItemStatus = Epoch.Api.Models.TaskStatus;

namespace Epoch.Api.DTOs;

/// <summary>
/// Data transfer object for task information.
/// </summary>
public class TaskDto
{
    /// <summary>
    /// Unique identifier of the task.
    /// </summary>
    public int Id { get; set; }

    /// <summary>
    /// Title of the task.
    /// </summary>
    public string Title { get; set; } = string.Empty;

    /// <summary>
    /// Optional description of the task.
    /// </summary>
    public string? Description { get; set; }

    /// <summary>
    /// Date when the task is performed.
    /// </summary>
    public DateOnly Date { get; set; }

    /// <summary>
    /// Time when the task starts.
    /// </summary>
    public TimeOnly StartTime { get; set; }

    /// <summary>
    /// Time when the task ends.
    /// </summary>
    public TimeOnly EndTime { get; set; }

    /// <summary>
    /// Duration of the task, calculated from StartTime and EndTime.
    /// </summary>
    public TimeSpan Duration { get; set; }

    /// <summary>
    /// ID of the user who created/owns the task.
    /// </summary>
    public int CreatedById { get; set; }

    /// <summary>
    /// Username of the user who created/owns the task.
    /// </summary>
    public string CreatedByUsername { get; set; } = string.Empty;
    
    /// <summary>
    /// Optional ID of the project this task belongs to.
    /// </summary>
    public int? ProjectId { get; set; }
    
    /// <summary>
    /// Optional name of the project this task belongs to.
    /// </summary>
    public string? ProjectName { get; set; }
    
    /// <summary>
    /// Priority of the task.
    /// </summary>
    public TaskPriority Priority { get; set; }
    
    /// <summary>
    /// String representation of the priority.
    /// </summary>
    public string PriorityName => Priority.ToString();
    
    /// <summary>
    /// Optional comments about the task.
    /// </summary>
    public string? Comments { get; set; }
    
    /// <summary>
    /// Status of the task.
    /// </summary>
    public TaskItemStatus Status { get; set; }
    
    /// <summary>
    /// String representation of the status.
    /// </summary>
    public string StatusName => Status.ToString();
    
    /// <summary>
    /// Manager name associated with the task.
    /// </summary>
    public string? Manager { get; set; }
    
    /// <summary>
    /// Client name associated with the task.
    /// </summary>
    public string? Client { get; set; }
}