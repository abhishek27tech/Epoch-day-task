using System.ComponentModel.DataAnnotations;

namespace Epoch.Api.DTOs;

public class ProjectDto
{
    public int Id { get; set; }
    
    public string Name { get; set; } = string.Empty;
    
    public string? Description { get; set; }
    
    public DateTime CreatedAt { get; set; }
    
    public int CreatedById { get; set; }
    
    public string CreatedByUsername { get; set; } = string.Empty;
    
    public int DeveloperCount { get; set; }
    
    public int TaskCount { get; set; }
    
    public int CompletedTaskCount { get; set; }
}
