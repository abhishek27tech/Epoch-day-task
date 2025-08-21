using System.ComponentModel.DataAnnotations;

namespace Epoch.Api.DTOs;

public class UpdateProjectDto
{
    [StringLength(100, MinimumLength = 3)]
    public string? Name { get; set; }
    
    [StringLength(2000)]
    public string? Description { get; set; }
}
