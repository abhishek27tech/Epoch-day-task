using System.ComponentModel.DataAnnotations;

namespace Epoch.Api.DTOs;

public class CreateWorkingHoursDto
{
    [Required]
    public string Date { get; set; } = string.Empty;
    
    [Required]
    public string StartTime { get; set; } = string.Empty;
    
    [Required]
    public string EndTime { get; set; } = string.Empty;
    
    public string? Notes { get; set; }
}
