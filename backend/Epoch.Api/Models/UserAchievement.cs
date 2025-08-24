using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Epoch.Api.Models;

public class UserAchievement
{
    public int Id { get; set; }
    
    [Required]
    public int UserId { get; set; }
    
    [ForeignKey(nameof(UserId))]
    public User User { get; set; } = null!;
    
    [Required]
    public int AchievementId { get; set; }
    
    [ForeignKey(nameof(AchievementId))]
    public Achievement Achievement { get; set; } = null!;
    
    [Required]
    public DateTime EarnedAt { get; set; } = DateTime.UtcNow;
    
    // Optional field to track progress for certain achievements
    public int? Progress { get; set; }
    
    [StringLength(500)]
    public string? ProgressData { get; set; }
}
