using System.ComponentModel.DataAnnotations;

namespace Epoch.Api.Models;

public class Project
{
    public int Id { get; set; }
    
    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;
    
    public string? Description { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public int CreatedById { get; set; }
    
    public User CreatedBy { get; set; } = null!;
    
    // Navigation properties
    public ICollection<ProjectUser> ProjectUsers { get; set; } = new List<ProjectUser>();
    
    public ICollection<TaskItem> Tasks { get; set; } = new List<TaskItem>();
}
