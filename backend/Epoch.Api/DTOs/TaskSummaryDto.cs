namespace Epoch.Api.DTOs;

/// <summary>
/// Data transfer object for task summary information.
/// </summary>
public class TaskSummaryDto
{
    /// <summary>
    /// Total number of tasks.
    /// </summary>
    public int TotalTasks { get; set; }
    
    /// <summary>
    /// Total duration of all tasks in hours.
    /// </summary>
    public double TotalHours { get; set; }
    
    /// <summary>
    /// Total duration of all tasks as a formatted string (e.g., "120:30:00").
    /// </summary>
    public string TotalDuration { get; set; } = string.Empty;
    
    /// <summary>
    /// Number of tasks by status.
    /// </summary>
    public Dictionary<string, int> TasksByStatus { get; set; } = new Dictionary<string, int>();
    
    /// <summary>
    /// Number of tasks by priority.
    /// </summary>
    public Dictionary<string, int> TasksByPriority { get; set; } = new Dictionary<string, int>();
    
    /// <summary>
    /// Hours worked per day.
    /// </summary>
    public Dictionary<string, double> HoursPerDay { get; set; } = new Dictionary<string, double>();
}
