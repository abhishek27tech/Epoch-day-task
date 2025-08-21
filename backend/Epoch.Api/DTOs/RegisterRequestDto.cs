using System.ComponentModel.DataAnnotations;
using Epoch.Api.Models;

namespace Epoch.Api.DTOs;

public class RegisterRequestDto
{
    [Required]
    [StringLength(100, MinimumLength = 3)]
    public string Username { get; set; } = string.Empty;

    [Required]
    [StringLength(100, MinimumLength = 6)]
    public string Password { get; set; } = string.Empty;

    [Required]
    public Role Role { get; set; } = Role.Developer; // Default to Developer if not specified
} 