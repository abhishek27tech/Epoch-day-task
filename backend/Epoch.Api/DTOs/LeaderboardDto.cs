namespace Epoch.Api.DTOs;

public class LeaderboardDto
{
    public List<LeaderboardEntryDto> Entries { get; set; } = new();
}

public class LeaderboardEntryDto
{
    public int UserId { get; set; }
    public string Username { get; set; } = string.Empty;
    public int TasksCompleted { get; set; }
    public double HoursWorked { get; set; }
    public string TotalDuration { get; set; } = string.Empty;
    public int AchievementsEarned { get; set; }
    public int Rank { get; set; }
}
