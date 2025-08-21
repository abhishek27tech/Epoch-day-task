using Epoch.Api.Models;
using Epoch.Api.Services;
using Microsoft.EntityFrameworkCore;

namespace Epoch.Api.Data;

public static class DbSeeder
{
    public static async Task SeedDataAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DataContext>();
        var passwordHasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher>();

        // Ensure database is created and migrations are applied
        await context.Database.MigrateAsync();

        // Add default manager if none exists
        if (!await context.Users.AnyAsync(u => u.Role == Role.Manager))
        {
            var managerUser = new User
            {
                Username = "admin",
                PasswordHash = passwordHasher.HashPassword("Admin@123"),
                Role = Role.Manager,
                CreatedAt = DateTime.UtcNow
            };

            context.Users.Add(managerUser);
            await context.SaveChangesAsync();
        }
    }
} 