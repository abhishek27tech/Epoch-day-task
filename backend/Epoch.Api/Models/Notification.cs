using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Epoch.Api.Models;

public class Notification
{
    public int Id { get; set; }
    
    [Required]
    public int UserId { get; set; }
    
    [ForeignKey(nameof(UserId))]
    public User User { get; set; } = null!;
    
    [Required]
    [StringLength(100)]
    public string Title { get; set; } = string.Empty;
    
    [StringLength(500)]
    public string? Message { get; set; }
    
    [Required]
    public NotificationType Type { get; set; } = NotificationType.System;
    
    [Required]
    public bool IsRead { get; set; } = false;
    
    [Required]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Optional related entity Ids
    public int? TaskId { get; set; }
    public int? ProjectId { get; set; }
    public int? RelatedUserId { get; set; }
    
    // Optional JSON data for dynamic content
    [StringLength(1000)]
    public string? Data { get; set; }
}

public enum NotificationType
{
    System,
    TaskAssigned,
    TaskUpdated,
    ProjectCreated,
    ProjectUpdated,
    AchievementEarned,
    Message
}
