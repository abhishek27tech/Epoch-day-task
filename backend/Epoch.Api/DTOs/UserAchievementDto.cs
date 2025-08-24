namespace Epoch.Api.DTOs;

public class UserAchievementDto
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string Username { get; set; } = string.Empty;
    public AchievementDto Achievement { get; set; } = null!;
    public string EarnedAt { get; set; } = string.Empty;
    public int? Progress { get; set; }
    public string? ProgressData { get; set; }
}
