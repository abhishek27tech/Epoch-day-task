using System.ComponentModel.DataAnnotations;

namespace Epoch.Api.DTOs;

public class AssignDevelopersDto
{
    [Required]
    public List<int> DeveloperIds { get; set; } = new List<int>();
}
