using Epoch.Api.DTOs;

namespace Epoch.Api.Services;

public interface IUserService
{
    Task<IEnumerable<UserDto>> GetAllUsersAsync();
    Task<UserDto> CreateDeveloperAsync(CreateUserDto createUserDto);
    Task UpdatePasswordAsync(int userId, string newPassword);
    Task UpdateUserAsync(int userId, UpdateUserDto updateUserDto);
    Task DeleteUserAsync(int userId);
} 