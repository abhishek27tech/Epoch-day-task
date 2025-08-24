namespace Epoch.Api.DTOs;

public class UpdateWorkingHoursDto
{
    public string? Date { get; set; }
    public string? StartTime { get; set; }
    public string? EndTime { get; set; }
    public string? Notes { get; set; }
}
