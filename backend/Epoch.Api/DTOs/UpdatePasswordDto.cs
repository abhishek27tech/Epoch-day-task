using System.ComponentModel.DataAnnotations;

namespace Epoch.Api.DTOs;

public class UpdatePasswordDto
{
    [Required]
    [StringLength(100, MinimumLength = 6)]
    public string NewPassword { get; set; } = string.Empty;
} 