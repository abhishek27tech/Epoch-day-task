using Epoch.Api.DTOs;

namespace Epoch.Api.Services;

public interface ITaskService
{
    Task<PagedResultDto<TaskDto>> GetFilteredTasksAsync(TaskFilterDto filter, bool isManager, int currentUserId);
    Task<TaskDto> GetTaskByIdAsync(int id, int currentUserId, bool isManager);
    Task<TaskDto> CreateTaskAsync(int currentUserId, CreateTaskDto createTaskDto);
    Task<TaskDto> UpdateTaskAsync(int taskId, int currentUserId, bool isManager, UpdateTaskDto updateTaskDto);
    Task DeleteTaskAsync(int taskId, int currentUserId, bool isManager);
    Task<UserDurationStatsDto> GetUserDurationStatsAsync(int userId, DateOnly date, bool isManager, int currentUserId);
    
    // New method for getting task summary
    Task<TaskSummaryDto> GetTaskSummaryAsync(string month, int userId, bool isManager, int currentUserId);
}