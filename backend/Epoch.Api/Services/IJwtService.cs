using Epoch.Api.Models;

namespace Epoch.Api.Services;

public interface IJwtService
{
    string GenerateToken(User user);
} 