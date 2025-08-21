using Epoch.Api.Models;

namespace Epoch.Api.DTOs;

/// <summary>
/// Parameters for filtering, searching, sorting, and paginating tasks.
/// </summary>
public class TaskFilterDto
{
    /// <summary>
    /// Start date for filtering tasks (inclusive).
    /// </summary>
    public DateOnly? StartDate { get; set; }

    /// <summary>
    /// End date for filtering tasks (inclusive).
    /// </summary>
    public DateOnly? EndDate { get; set; }

    /// <summary>
    /// Filter tasks by user ID. Only effective for managers.
    /// </summary>
    public int? UserId { get; set; }
    
    /// <summary>
    /// Filter tasks by project ID.
    /// </summary>
    public int? ProjectId { get; set; }
    
    /// <summary>
    /// Filter tasks by project name.
    /// </summary>
    public string? ProjectName { get; set; }
    
    /// <summary>
    /// Filter tasks by status.
    /// </summary>
    public string? Status { get; set; }
    
    /// <summary>
    /// Filter tasks by priority.
    /// </summary>
    public string? Priority { get; set; }
    
    /// <summary>
    /// Filter tasks by manager name.
    /// </summary>
    public string? Manager { get; set; }
    
    /// <summary>
    /// Filter tasks by client name.
    /// </summary>
    public string? Client { get; set; }
    
    /// <summary>
    /// Filter tasks by month and year (format: YYYY-MM).
    /// </summary>
    public string? Month { get; set; }

    /// <summary>
    /// Search term to filter tasks by title or description (case-insensitive).
    /// </summary>
    public string? SearchTerm { get; set; }

    /// <summary>
    /// Field to sort by. Valid values are "date", "priority", "status", or "duration".
    /// </summary>
    public string SortBy { get; set; } = "date";

    /// <summary>
    /// Whether to sort in descending order.
    /// </summary>
    public bool SortDescending { get; set; } = true;

    /// <summary>
    /// Page number (1-based).
    /// </summary>
    public int Page { get; set; } = 1;

    /// <summary>
    /// Number of items per page.
    /// </summary>
    public int PageSize { get; set; } = 10;
    
    /// <summary>
    /// Whether to group tasks by date.
    /// </summary>
    public bool GroupByDate { get; set; } = false;
}