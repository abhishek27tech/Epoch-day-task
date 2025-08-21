using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.IdentityModel.Tokens;

namespace Epoch.Api.Middleware;

public class JwtMiddleware
{
    private readonly RequestDelegate _next;
    private readonly IConfiguration _configuration;

    public JwtMiddleware(RequestDelegate next, IConfiguration configuration)
    {
        _next = next;
        _configuration = configuration;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var token = context.Request.Headers["Authorization"].FirstOrDefault()?.Split(" ").Last();

        if (token != null)
        {
            try
            {
                var tokenHandler = new JwtSecurityTokenHandler();
                var key = System.Text.Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!);
                
                tokenHandler.ValidateToken(token, new TokenValidationParameters
                {
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = new SymmetricSecurityKey(key),
                    ValidateIssuer = true,
                    ValidateAudience = true,
                    ValidIssuer = _configuration["Jwt:Issuer"],
                    ValidAudience = _configuration["Jwt:Audience"],
                    ClockSkew = TimeSpan.Zero
                }, out SecurityToken validatedToken);

                var jwtToken = (JwtSecurityToken)validatedToken;
                
                // Add claims to the current context
                var claims = new List<Claim>
                {
                    new Claim(ClaimTypes.NameIdentifier, jwtToken.Claims.First(x => x.Type == JwtRegisteredClaimNames.Sub).Value),
                    new Claim(ClaimTypes.Name, jwtToken.Claims.First(x => x.Type == JwtRegisteredClaimNames.UniqueName).Value),
                    new Claim(ClaimTypes.Role, jwtToken.Claims.First(x => x.Type == ClaimTypes.Role).Value),
                    new Claim("UserId", jwtToken.Claims.First(x => x.Type == JwtRegisteredClaimNames.Sub).Value)
                };

                var identity = new ClaimsIdentity(claims, "Bearer");
                context.User = new ClaimsPrincipal(identity);
            }
            catch (Exception ex)
            {
                // Log token validation error
                Console.WriteLine($"Token validation error in middleware: {ex.Message}");
                Console.WriteLine($"Token: {token?.Substring(0, Math.Min(token.Length, 20))}...");

                try
                {
                    // Try to decode token for debugging
                    var handler = new JwtSecurityTokenHandler();
                    if (handler.CanReadToken(token))
                    {
                        var decodedToken = handler.ReadJwtToken(token);
                        Console.WriteLine("Token claims:");
                        foreach (var claim in decodedToken.Claims)
                        {
                            Console.WriteLine($"  {claim.Type}: {claim.Value}");
                        }
                    }
                }
                catch (Exception decodeEx)
                {
                    Console.WriteLine($"Failed to decode token: {decodeEx.Message}");
                }
            }
        }

        await _next(context);
    }
} 