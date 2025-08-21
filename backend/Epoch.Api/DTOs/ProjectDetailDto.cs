using Epoch.Api.Models;

// Use alias to resolve the ambiguity between Epoch.Api.Models.TaskStatus and System.Threading.Tasks.TaskStatus
using TaskItemStatus = Epoch.Api.Models.TaskStatus;

namespace Epoch.Api.DTOs;

public class ProjectDetailDto
{
    public int Id { get; set; }
    
    public string Name { get; set; } = string.Empty;
    
    public string? Description { get; set; }
    
    public DateTime CreatedAt { get; set; }
    
    public int CreatedById { get; set; }
    
    public string CreatedByUsername { get; set; } = string.Empty;
    
    public List<ProjectUserDto> Developers { get; set; } = new List<ProjectUserDto>();
    
    public List<TaskDto> Tasks { get; set; } = new List<TaskDto>();
    
    public int CompletedTaskCount => Tasks.Count(t => t.Status == TaskItemStatus.Done);
}
