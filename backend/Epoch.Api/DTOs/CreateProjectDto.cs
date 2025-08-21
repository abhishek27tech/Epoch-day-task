using System.ComponentModel.DataAnnotations;

namespace Epoch.Api.DTOs;

public class CreateProjectDto
{
    [Required]
    [StringLength(100, MinimumLength = 3)]
    public string Name { get; set; } = string.Empty;
    
    [StringLength(2000)]
    public string? Description { get; set; }
    
    // Optional: Initial list of developer IDs to assign to the project
    public List<int>? DeveloperIds { get; set; }
}
