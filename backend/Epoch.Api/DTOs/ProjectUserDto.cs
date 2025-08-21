namespace Epoch.Api.DTOs;

public class ProjectUserDto
{
    public int Id { get; set; }
    
    public int UserId { get; set; }
    
    public string Username { get; set; } = string.Empty;
    
    public string Role { get; set; } = string.Empty;
    
    public DateTime AssignedAt { get; set; }
    
    public int TaskCount { get; set; }
    
    public int CompletedTaskCount { get; set; }
}
