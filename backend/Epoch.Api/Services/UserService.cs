using Epoch.Api.DTOs;
using Epoch.Api.Models;
using Epoch.Api.Repositories;

namespace Epoch.Api.Services;

public class UserService : IUserService
{
    private readonly IUserRepository _userRepository;
    private readonly IPasswordHasher _passwordHasher;

    public UserService(IUserRepository userRepository, IPasswordHasher passwordHasher)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
    }

    public async Task<IEnumerable<UserDto>> GetAllUsersAsync()
    {
        var users = await _userRepository.GetAllAsync();
        return users.Select(u => new UserDto
        {
            Id = u.Id,
            Username = u.Username,
            Role = u.Role.ToString(),
            CreatedAt = u.CreatedAt,
            IsActive = u.IsActive
        });
    }

    public async Task<UserDto> CreateDeveloperAsync(CreateUserDto createUserDto)
    {
        if (await _userRepository.UsernameExistsAsync(createUserDto.Username))
        {
            throw new InvalidOperationException("Username already exists");
        }

        var user = new User
        {
            Username = createUserDto.Username,
            PasswordHash = _passwordHasher.HashPassword(createUserDto.Password),
            Role = Role.Developer,
            CreatedAt = DateTime.UtcNow
        };

        await _userRepository.CreateAsync(user);
        await _userRepository.SaveChangesAsync();

        return new UserDto
        {
            Id = user.Id,
            Username = user.Username,
            Role = user.Role.ToString(),
            CreatedAt = user.CreatedAt,
            IsActive = user.IsActive
        };
    }

    public async Task UpdatePasswordAsync(int userId, string newPassword)
    {
        var user = await _userRepository.GetByIdAsync(userId)
            ?? throw new InvalidOperationException("User not found");

        user.PasswordHash = _passwordHasher.HashPassword(newPassword);
        await _userRepository.UpdateAsync(user);
        await _userRepository.SaveChangesAsync();
    }
    
    public async Task UpdateUserAsync(int userId, UpdateUserDto updateUserDto)
    {
        var user = await _userRepository.GetByIdAsync(userId)
            ?? throw new InvalidOperationException("User not found");
            
        if (updateUserDto.Role != null)
        {
            if (Enum.TryParse<Role>(updateUserDto.Role, out var role))
            {
                user.Role = role;
            }
            else
            {
                throw new InvalidOperationException("Invalid role specified");
            }
        }
        
        if (updateUserDto.IsActive.HasValue)
        {
            user.IsActive = updateUserDto.IsActive.Value;
        }
        
        await _userRepository.UpdateAsync(user);
        await _userRepository.SaveChangesAsync();
    }

    public async Task DeleteUserAsync(int userId)
    {
        var user = await _userRepository.GetByIdAsync(userId)
            ?? throw new InvalidOperationException("User not found");

        if (user.Role == Role.Manager)
        {
            throw new InvalidOperationException("Cannot delete a manager user");
        }

        await _userRepository.DeleteAsync(user);
        await _userRepository.SaveChangesAsync();
    }
} 