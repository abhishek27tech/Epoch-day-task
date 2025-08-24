using System.ComponentModel.DataAnnotations;

namespace Epoch.Api.DTOs;

public class SendMessageDto
{
    public int? ReceiverId { get; set; }
    
    [Required]
    [MaxLength(2000)]
    public string Content { get; set; } = string.Empty;
    
    [MaxLength(1000)]
    public string? Metadata { get; set; }
}
