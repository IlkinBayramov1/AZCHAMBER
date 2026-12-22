using AzChamber.Api.Data;
using AzChamber.Api.DTOs;
using AzChamber.Api.Middlewares;
using AzChamber.Api.Models;
using AzChamber.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;

namespace AzChamber.Api.Controllers;

[ApiController]
[Route("api/v1/auth")]
public sealed class AuthController(AppDbContext db, TokenService tokens, EmailService emailService) : ControllerBase
{
    [HttpPost("register")]
    [EnableRateLimiting("auth")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest req, CancellationToken ct)
    {
        var email = req.Email.Trim().ToLowerInvariant();
        if (await db.Users.AnyAsync(u => u.Email == email, ct))
        {
            throw new AppException(409, "An account with this email already exists.");
        }

        var user = new User
        {
            Email = email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password, 12),
            Role = UserRole.MEMBER,
            Status = UserStatus.ACTIVE,
        };

        if (!string.IsNullOrWhiteSpace(req.CompanyName))
        {
            user.Company = new Company
            {
                UserId = user.Id,
                Name = req.CompanyName.Trim(),
            };
        }

        db.Users.Add(user);
        await db.SaveChangesAsync(ct);

        tokens.SetAuthCookie(Response, user);
        return StatusCode(201, new { ok = true, user = new { user.Id, user.Email, user.Role } });
    }

    [HttpPost("login")]
    [EnableRateLimiting("auth")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req, CancellationToken ct)
    {
        var user = await AuthenticateAsync(req.Email, req.Password, null, ct);
        tokens.SetAuthCookie(Response, user);
        return Ok(new { ok = true, user = new { user.Id, user.Email, user.Role } });
    }

    [HttpPost("admin/login")]
    [EnableRateLimiting("auth")]
    public async Task<IActionResult> AdminLogin([FromBody] LoginRequest req, CancellationToken ct)
    {
        var user = await AuthenticateAsync(
            req.Email,
            req.Password,
            [UserRole.ADMIN, UserRole.COUNTRY_ADMIN],
            ct
        );
        tokens.SetAuthCookie(Response, user);
        return Ok(new { ok = true, user = new { user.Id, user.Email, user.Role } });
    }

    [HttpPost("logout")]
    public IActionResult Logout()
    {
        tokens.ClearAuthCookie(Response);
        return Ok(new { ok = true });
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> Me(CancellationToken ct)
    {
        var userId = User.FindFirst("sub")?.Value;
        var user = await db.Users
            .Include(u => u.Company)
            .FirstOrDefaultAsync(u => u.Id == userId, ct);

        if (user is null) throw new AppException(401, "Session user not found.");

        return Ok(new
        {
            ok = true,
            user = new
            {
                user.Id,
                user.Email,
                user.Role,
                user.Status,
                company = user.Company is null ? null : new
                {
                    user.Company.Id,
                    user.Company.Name,
                    user.Company.Sector,
                    user.Company.Country,
                    user.Company.Website,
                    user.Company.Description,
                    user.Company.MembershipTier,
                    user.Company.Verified,
                }
            }
        });
    }

    [HttpGet("set-password/verify")]
    [EnableRateLimiting("auth")]
    public async Task<IActionResult> VerifyPasswordSetupToken([FromQuery] string? token, CancellationToken ct)
    {
        var user = await FindValidSetupUserAsync(token, ct);
        return Ok(new
        {
            ok = true,
            email = user.Email,
            companyName = user.Company?.Name ?? "AZCHAM Member",
        });
    }

    [HttpPost("set-password")]
    [EnableRateLimiting("auth")]
    public async Task<IActionResult> SetPassword([FromBody] SetPasswordRequest req, CancellationToken ct)
    {
        var user = await FindValidSetupUserAsync(req.Token, ct);

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password, 12);
        user.Status = UserStatus.ACTIVE;
        user.PasswordSetupTokenHash = null;
        user.PasswordSetupExpiresAt = null;
        user.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);

        var loginPath = $"/member-portal?email={Uri.EscapeDataString(user.Email)}";
        var loginUrl = emailService.BuildFrontendUrl(loginPath);
        var dispatch = await emailService.SendAccountReadyEmailAsync(
            user.Email,
            user.Company?.Name ?? "AZCHAM Member",
            loginUrl,
            ct);

        return Ok(new
        {
            ok = true,
            email = user.Email,
            loginPath,
            loginEmailSent = dispatch.Sent,
            emailMode = dispatch.Mode,
            message = "Password created successfully. Use the login link to enter the Member Portal.",
        });
    }

    private async Task<User> FindValidSetupUserAsync(string? rawToken, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(rawToken))
        {
            throw new AppException(400, "Password setup token is missing.");
        }

        var tokenHash = ContentConstants.HashTokenSha256(rawToken);
        var user = await db.Users
            .Include(u => u.Company)
            .FirstOrDefaultAsync(u => u.PasswordSetupTokenHash == tokenHash, ct);

        if (user is null || user.PasswordSetupExpiresAt is null || user.PasswordSetupExpiresAt <= DateTime.UtcNow)
        {
            throw new AppException(400, "This password setup link is invalid or has expired.");
        }

        return user;
    }

    [Authorize]
    [HttpPatch("password")]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest req, CancellationToken ct)
    {
        var userId = User.FindFirst("sub")?.Value;
        var user = await db.Users.FirstOrDefaultAsync(u => u.Id == userId, ct);
        if (user is null || !BCrypt.Net.BCrypt.Verify(req.CurrentPassword, user.PasswordHash))
        {
            throw new AppException(400, "Current password is incorrect.");
        }

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.NewPassword, 12);
        user.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);

        return Ok(new { ok = true, message = "Password updated successfully." });
    }

    private async Task<User> AuthenticateAsync(string rawEmail, string password, UserRole[]? allowedRoles, CancellationToken ct)
    {
        var email = rawEmail.Trim().ToLowerInvariant();
        var user = await db.Users.FirstOrDefaultAsync(u => u.Email == email, ct);
        if (user is null || !BCrypt.Net.BCrypt.Verify(password, user.PasswordHash))
        {
            throw new AppException(401, "Invalid email or password.");
        }
        if (user.Status == UserStatus.PENDING)
        {
            throw new AppException(403, "Please set your password using the activation link sent to your email.");
        }
        if (user.Status != UserStatus.ACTIVE)
        {
            throw new AppException(403, "Account is not active.");
        }
        if (allowedRoles is not null && !allowedRoles.Contains(user.Role))
        {
            throw new AppException(403, "Access denied for this portal.");
        }
        return user;
    }
}
