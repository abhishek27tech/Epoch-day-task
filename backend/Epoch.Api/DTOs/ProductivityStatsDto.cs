namespace Epoch.Api.DTOs;

public class ProductivityStatsDto
{
    public double AverageDailyHours { get; set; }
    public Dictionary<string, double> HoursPerDay { get; set; } = new();
    public Dictionary<string, double> HoursPerWeek { get; set; } = new();
    public double CurrentWeekHours { get; set; }
    public double PreviousWeekHours { get; set; }
    public double ChangePercentage { get; set; }
    public int TotalTasksCompleted { get; set; }
    public string TotalDuration { get; set; } = string.Empty;
}
