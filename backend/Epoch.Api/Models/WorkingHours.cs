using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Epoch.Api.Models;

public class WorkingHours
{
    public int Id { get; set; }
    
    [Required]
    public int UserId { get; set; }
    
    [ForeignKey(nameof(UserId))]
    public User User { get; set; } = null!;
    
    [Required]
    public DateOnly Date { get; set; }
    
    [Required]
    public TimeOnly StartTime { get; set; }
    
    [Required]
    public TimeOnly EndTime { get; set; }
    
    [Required]
    public TimeSpan Duration { get; private set; }
    
    public string? Notes { get; set; }
    
    // Calculate duration based on start and end times
    public void CalculateDuration()
    {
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
