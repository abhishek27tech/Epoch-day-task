using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Epoch.Api.Models;

public class TaskItem
{
    public int Id { get; set; }

    [Required]
    [StringLength(200)]
    public string Title { get; set; } = string.Empty;

    [StringLength(2000)]
    public string? Description { get; set; }

    [Required]
    public DateOnly Date { get; set; }

    [Required]
    public TimeOnly StartTime { get; set; }

    [Required]
    public TimeOnly EndTime { get; set; }

    [Required]
    public TimeSpan Duration { get; private set; }

    [Required]
    public int CreatedById { get; set; }

    [ForeignKey(nameof(CreatedById))]
    public User CreatedBy { get; set; } = null!;
    
    // Project relationship
    public int? ProjectId { get; set; }
    
    [ForeignKey(nameof(ProjectId))]
    public Project? Project { get; set; }
    
    // New fields
    [StringLength(100)]
    public string? ProjectName { get; set; }
    
    [Required]
    public TaskPriority Priority { get; set; } = TaskPriority.Medium;
    
    [StringLength(1000)]
    public string? Comments { get; set; }
    
    [Required]
    public TaskStatus Status { get; set; } = TaskStatus.YetToStart;
    
    [StringLength(100)]
    public string? Manager { get; set; }
    
    [StringLength(100)]
    public string? Client { get; set; }

    public void CalculateDuration()
    {
        // Convert TimeOnly to TimeSpan for calculation
        var start = StartTime.ToTimeSpan();
        var end = EndTime.ToTimeSpan();

        // Handle case where end time is on the next day
        if (end <= start)
        {
            end = end.Add(TimeSpan.FromDays(1));
        }

        Duration = end - start;
    }
}