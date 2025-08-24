using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Epoch.Api.Models;

public class ChatMessage
{
    public int Id { get; set; }
    
    [Required]
    public int SenderId { get; set; }
    
    [ForeignKey(nameof(SenderId))]
    public User Sender { get; set; } = null!;
    
    // Null for global chat messages
    public int? ReceiverId { get; set; }
    
    [ForeignKey(nameof(ReceiverId))]
    public User? Receiver { get; set; }
    
    [Required]
    [StringLength(2000)]
    public string Content { get; set; } = string.Empty;
    
    [Required]
    public DateTime SentAt { get; set; } = DateTime.UtcNow;
    
    public bool IsRead { get; set; } = false;
    
    // For future features like attachments, reactions, etc.
    [StringLength(1000)]
    public string? Metadata { get; set; }
}
