namespace Epoch.Api.DTOs;

/// <summary>
/// Data transfer object for user task duration statistics.
/// </summary>
public class UserDurationStatsDto
{
    /// <summary>
    /// ID of the user.
    /// </summary>
    public int UserId { get; set; }

    /// <summary>
    /// Username of the user.
    /// </summary>
    public string Username { get; set; } = string.Empty;

    /// <summary>
    /// Date for which the statistics are calculated.
    /// </summary>
    public DateOnly Date { get; set; }

    /// <summary>
    /// Total duration of all tasks for the user on the specified date.
    /// </summary>
    public TimeSpan DayDuration { get; set; }

    /// <summary>
    /// Total duration of all tasks for the user in the current week.
    /// </summary>
    public TimeSpan WeekDuration { get; set; }

    /// <summary>
    /// Total duration of all tasks for the user in the current month.
    /// </summary>
    public TimeSpan MonthDuration { get; set; }

    /// <summary>
    /// Number of tasks for the user on the specified date.
    /// </summary>
    public int TaskCount { get; set; }
} 