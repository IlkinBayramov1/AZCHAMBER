using AzChamber.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace AzChamber.Api.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(IServiceProvider services, IConfiguration config)
    {
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        if (db.Database.IsRelational())
        {
            await db.Database.EnsureCreatedAsync();
        }

        var email = config["SEED_ADMIN_EMAIL"] ?? "admin@azchamber.az";
        var password = config["SEED_ADMIN_PASSWORD"] ?? "Admin12345!";

        var existing = await db.Users.FirstOrDefaultAsync(u => u.Email == email);
        var hash = BCrypt.Net.BCrypt.HashPassword(password, 12);

        if (existing is null)
        {
            db.Users.Add(new User
            {
                Email = email,
                PasswordHash = hash,
                Role = UserRole.ADMIN,
                Status = UserStatus.ACTIVE,
            });
        }
        else
        {
            existing.PasswordHash = hash;
            existing.Role = UserRole.ADMIN;
            existing.Status = UserStatus.ACTIVE;
            existing.UpdatedAt = DateTime.UtcNow;
        }

        await db.SaveChangesAsync();
    }
}
