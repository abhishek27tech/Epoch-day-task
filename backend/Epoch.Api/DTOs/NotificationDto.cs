using Epoch.Api.Models;

namespace Epoch.Api.DTOs;

public class NotificationDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Message { get; set; }
    public string Type { get; set; } = string.Empty;
    public bool IsRead { get; set; }
    public string CreatedAt { get; set; } = string.Empty;
    public int? TaskId { get; set; }
    public int? ProjectId { get; set; }
    public int? RelatedUserId { get; set; }
    public string? RelatedUsername { get; set; }
    public string? Data { get; set; }
}
