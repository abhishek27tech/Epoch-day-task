namespace Epoch.Api.DTOs;

public class ChatMessageDto
{
    public int Id { get; set; }
    public int SenderId { get; set; }
    public string SenderUsername { get; set; } = string.Empty;
    public int? ReceiverId { get; set; }
    public string? ReceiverUsername { get; set; }
    public string Content { get; set; } = string.Empty;
    public string SentAt { get; set; } = string.Empty;
    public bool IsRead { get; set; }
    public string? Metadata { get; set; }
}
