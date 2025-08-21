using System.ComponentModel.DataAnnotations;

namespace Epoch.Api.Models;

public class ProjectUser
{
    public int Id { get; set; }
    
    public int ProjectId { get; set; }
    
    public Project Project { get; set; } = null!;
    
    public int UserId { get; set; }
    
    public User User { get; set; } = null!;
    
    public DateTime AssignedAt { get; set; } = DateTime.UtcNow;
    
    // Optional: Role within the project (e.g., Lead, Member)
    public string? Role { get; set; }
}
