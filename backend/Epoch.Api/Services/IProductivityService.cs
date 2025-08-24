using Epoch.Api.DTOs;
using Epoch.Api.Models;

namespace Epoch.Api.Services;

public interface IProductivityService
{
    Task<IEnumerable<WorkingHoursDto>> GetUserWorkingHoursAsync(int userId, DateTime? startDate = null, DateTime? endDate = null);
    Task<WorkingHoursDto> CreateWorkingHoursAsync(int userId, CreateWorkingHoursDto createDto);
    Task<WorkingHoursDto> UpdateWorkingHoursAsync(int id, int userId, UpdateWorkingHoursDto updateDto);
    Task DeleteWorkingHoursAsync(int id, int userId);
    Task<ProductivityStatsDto> GetUserProductivityStatsAsync(int userId, DateTime? startDate = null, DateTime? endDate = null);
    Task CheckAndAwardAchievementsAsync(int userId);
}
