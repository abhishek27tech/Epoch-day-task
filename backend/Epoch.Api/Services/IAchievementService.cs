using Epoch.Api.DTOs;

namespace Epoch.Api.Services;

public interface IAchievementService
{
    Task<IEnumerable<AchievementDto>> GetAllAchievementsAsync();
    Task<IEnumerable<UserAchievementDto>> GetUserAchievementsAsync(int userId);
    Task<LeaderboardDto> GetLeaderboardAsync(int limit = 10);
}
