using Epoch.Api.Models;
using System.ComponentModel.DataAnnotations;

namespace Epoch.Api.DTOs;

public class CreateNotificationDto
{
    [Required]
    public int UserId { get; set; }
    
    [Required]
    [MaxLength(100)]
    public string Title { get; set; } = string.Empty;
    
    [MaxLength(500)]
    public string? Message { get; set; }
    
    [Required]
    public NotificationType Type { get; set; } = NotificationType.System;
    
    public int? TaskId { get; set; }
    public int? ProjectId { get; set; }
    public int? RelatedUserId { get; set; }
    
    [MaxLength(1000)]
    public string? Data { get; set; }
}
