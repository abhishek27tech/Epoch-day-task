using Epoch.Api.Data;
using Epoch.Api.DTOs;
using Epoch.Api.Models;
using Epoch.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace Epoch.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly DataContext _db;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IJwtService _jwtService;

    public AuthController(DataContext db, IPasswordHasher passwordHasher, IJwtService jwtService)
    {
        _db = db;
        _passwordHasher = passwordHasher;
        _jwtService = jwtService;
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponseDto>> Login(LoginRequestDto request)
    {
        Console.WriteLine($"Login attempt for username: {request.Username}");

        var user = await _db.Users
            .FirstOrDefaultAsync(u => u.Username == request.Username);

        if (user == null)
        {
            Console.WriteLine("User not found");
            return Unauthorized(new { message = "Invalid username or password" });
        }

        var isPasswordValid = _passwordHasher.VerifyPassword(request.Password, user.PasswordHash);
        Console.WriteLine($"Password validation result: {isPasswordValid}");

        if (!isPasswordValid)
        {
            Console.WriteLine("Invalid password");
            return Unauthorized(new { message = "Invalid username or password" });
        }

        var token = _jwtService.GenerateToken(user);
        Console.WriteLine("Token generated successfully");
        
        return Ok(new AuthResponseDto
        {
            Token = token,
            Username = user.Username,
            Role = user.Role.ToString()
        });
    }

    [Authorize(Roles = "Manager")]
    [HttpPost("register")]
    public async Task<ActionResult<AuthResponseDto>> Register(RegisterRequestDto request)
    {
        // Only allow Manager role creation by existing Managers
        if (request.Role == Role.Manager)
        {
            // Get the current user's role from the JWT token
            var currentUserRole = User.FindFirst(ClaimTypes.Role)?.Value;
            if (currentUserRole != Role.Manager.ToString())
            {
                return Forbid();
            }
        }

        if (await _db.Users.AnyAsync(u => u.Username == request.Username))
        {
            return BadRequest(new { message = "Username already exists" });
        }

        var user = new User
        {
            Username = request.Username,
            PasswordHash = _passwordHasher.HashPassword(request.Password),
            Role = request.Role,
            CreatedAt = DateTime.UtcNow
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        var token = _jwtService.GenerateToken(user);

        return Ok(new AuthResponseDto
        {
            Token = token,
            Username = user.Username,
            Role = user.Role.ToString()
        });
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<UserDto>> GetCurrentUser()
    {
        int userId = 0;
        
        try
        {
            Console.WriteLine("\n=== /auth/me request ===");
            Console.WriteLine("Authorization header: " + Request.Headers["Authorization"].FirstOrDefault());
            
            Console.WriteLine("\nUser Claims:");
            foreach (var claim in User.Claims)
            {
                Console.WriteLine($"  {claim.Type}: {claim.Value}");
            }

            userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            Console.WriteLine($"\nUser ID from token: {userId}");
            
            // Log role claims
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            var msRoleClaim = User.FindFirst("http://schemas.microsoft.com/ws/2008/06/identity/claims/role");
            var numericRoleClaim = User.FindFirst("role");
            
            Console.WriteLine("\nRole claims:");
            Console.WriteLine($"  ClaimTypes.Role: {roleClaim?.Value ?? "not found"}");
            Console.WriteLine($"  MS Role: {msRoleClaim?.Value ?? "not found"}");
            Console.WriteLine($"  Numeric Role: {numericRoleClaim?.Value ?? "not found"}");
            Console.WriteLine($"  Is Authenticated: {User.Identity?.IsAuthenticated}");
            Console.WriteLine($"  Authentication Type: {User.Identity?.AuthenticationType}");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error logging claims: {ex.Message}");
        }
        
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId);
        
        if (user == null)
        {
            return NotFound();
        }

                    return Ok(new UserDto
            {
                Id = user.Id,
                Username = user.Username,
                Role = user.Role.ToString(),
                CreatedAt = user.CreatedAt,
                IsActive = true // All users are active by default
            });
    }

    [HttpGet("users")]
    public async Task<ActionResult<IEnumerable<UserDto>>> GetUsers()
    {
        var users = await _db.Users
            .Select(u => new UserDto
            {
                Id = u.Id,
                Username = u.Username,
                Role = u.Role.ToString(),
                CreatedAt = u.CreatedAt
            })
            .ToListAsync();

        return Ok(users);
    }
} 