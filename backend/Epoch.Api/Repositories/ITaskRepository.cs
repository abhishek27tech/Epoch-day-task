using Epoch.Api.DTOs;
using Epoch.Api.Models;

namespace Epoch.Api.Repositories;

public interface ITaskRepository
{
    Task<(IEnumerable<TaskItem> Items, int TotalCount)> GetFilteredAsync(
        DateOnly? startDate,
        DateOnly? endDate,
        int? userId,
        int? projectId,
        string? status,
        string? searchTerm,
        string sortBy,
        bool sortDescending,
        int page,
        int pageSize,
        string? projectName = null,
        string? priority = null,
        string? manager = null,
        string? client = null
    );
    
    Task<TaskItem?> GetByIdAsync(int id);
    Task<TaskItem> CreateAsync(TaskItem task);
    Task<TaskItem> UpdateAsync(TaskItem task);
    Task DeleteAsync(int taskId);
    Task<bool> SaveChangesAsync();
    Task<UserDurationStatsDto> GetUserDurationStatsAsync(int userId, DateOnly date);
}