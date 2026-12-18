using System.Security.Cryptography;
using System.Text.Json;
using AzChamber.Api.Data;
using AzChamber.Api.DTOs;
using AzChamber.Api.Middlewares;
using AzChamber.Api.Models;
using AzChamber.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AzChamber.Api.Controllers;

[ApiController]
[Route("api/v1/admin")]
[Authorize(Roles = "ADMIN,COUNTRY_ADMIN")]
public sealed class AdminController(AppDbContext db, FileStorageService storage) : ControllerBase
{
    [HttpGet("overview")]
    public async Task<IActionResult> Overview(CancellationToken ct)
    {
        var submissions = await db.FormSubmissions.CountAsync(ct);
        var newSubmissions = await db.FormSubmissions.CountAsync(s => s.Status == SubmissionStatus.NEW, ct);
        var companies = await db.Companies.CountAsync(ct);
        var subscribers = await db.NewsletterSubscribers.CountAsync(ct);
        var events = await db.Events.CountAsync(ct);

        return Ok(new { ok = true, stats = new { submissions, newSubmissions, companies, subscribers, events } });
    }

    [HttpGet("submissions")]
    public async Task<IActionResult> Submissions(CancellationToken ct)
    {
        var list = await db.FormSubmissions
            .OrderByDescending(s => s.CreatedAt)
            .Take(100)
            .ToListAsync(ct);

        return Ok(new { ok = true, submissions = list.Select(SubmissionDto.FromEntity) });
    }

    [HttpPatch("submissions/{id}")]
    public async Task<IActionResult> UpdateSubmissionStatus(string id, [FromBody] SubmissionStatusRequest req, CancellationToken ct)
    {
        var sub = await db.FormSubmissions.FirstOrDefaultAsync(s => s.Id == id, ct)
            ?? throw new AppException(404, "Submission not found.");

        sub.Status = req.Status;
        sub.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);

        return Ok(new { ok = true, submission = SubmissionDto.FromEntity(sub) });
    }

    [HttpPost("submissions/{id}/provision")]
    public async Task<IActionResult> Provision(string id, CancellationToken ct)
    {
        var sub = await db.FormSubmissions.FirstOrDefaultAsync(s => s.Id == id, ct)
            ?? throw new AppException(404, "Submission not found.");

        var payload = JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(
            string.IsNullOrWhiteSpace(sub.PayloadJson) ? "{}" : sub.PayloadJson
        ) ?? new Dictionary<string, JsonElement>();

        var email = payload.FirstOrDefault(kv => kv.Key.Contains("email", StringComparison.OrdinalIgnoreCase)).Value.ToString().Trim().ToLowerInvariant();
        var companyName = payload.FirstOrDefault(kv =>
            kv.Key.Contains("company", StringComparison.OrdinalIgnoreCase) ||
            kv.Key.Contains("organisation", StringComparison.OrdinalIgnoreCase) ||
            kv.Key.Contains("name", StringComparison.OrdinalIgnoreCase)
        ).Value.ToString().Trim();

        if (string.IsNullOrWhiteSpace(email) || !email.Contains('@'))
        {
            throw new AppException(400, "Submission does not contain a valid email address.");
        }

        if (await db.Users.AnyAsync(u => u.Email == email, ct))
        {
            throw new AppException(409, $"A user account for {email} already exists.");
        }

        var tempPassword = $"Azc!{Convert.ToHexString(RandomNumberGenerator.GetBytes(4)).ToLowerInvariant()}";
        var user = new User
        {
            Email = email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(tempPassword, 12),
            Role = UserRole.MEMBER,
            Status = UserStatus.ACTIVE,
            Company = new Company
            {
                Name = string.IsNullOrWhiteSpace(companyName) ? "Member Company" : companyName,
                Verified = true,
            }
        };

        await using var tx = await db.Database.BeginTransactionAsync(ct);
        db.Users.Add(user);
        sub.Status = SubmissionStatus.APPROVED;
        sub.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        return StatusCode(201, new
        {
            ok = true,
            user = new { user.Id, user.Email, user.Role },
            tempPassword,
            submission = SubmissionDto.FromEntity(sub),
        });
    }

    [HttpGet("submissions/files/{filename}")]
    public IActionResult DownloadFile(string filename)
    {
        var fullPath = storage.GetExistingFilePath(filename);
        if (fullPath is null) throw new AppException(404, "File not found.");
        return PhysicalFile(fullPath, "application/octet-stream", Path.GetFileName(fullPath));
    }

    [HttpGet("companies")]
    public async Task<IActionResult> Companies(CancellationToken ct)
    {
        var companies = await db.Companies
            .Include(c => c.User)
            .OrderByDescending(c => c.CreatedAt)
            .Select(c => new
            {
                c.Id,
                c.Name,
                c.Sector,
                c.Country,
                c.MembershipTier,
                c.Verified,
                user = new { email = c.User!.Email, status = c.User.Status },
            })
            .ToListAsync(ct);

        return Ok(new { ok = true, companies });
    }

    [HttpPatch("companies/{id}")]
    public async Task<IActionResult> UpdateCompany(string id, [FromBody] CompanyVerifyRequest req, CancellationToken ct)
    {
        var company = await db.Companies
            .Include(c => c.User)
            .FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new AppException(404, "Company not found.");

        company.Verified = req.Verified;
        if (req.MembershipTier.HasValue)
        {
            company.MembershipTier = req.MembershipTier.Value;
        }
        company.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);

        return Ok(new
        {
            ok = true,
            company = new
            {
                company.Id,
                company.Name,
                company.Sector,
                company.Country,
                company.MembershipTier,
                company.Verified,
                user = new { email = company.User!.Email, status = company.User.Status },
            }
        });
    }

    [HttpGet("events")]
    public async Task<IActionResult> Events(CancellationToken ct)
    {
        var events = await db.Events.OrderByDescending(e => e.CreatedAt).ToListAsync(ct);
        return Ok(new { ok = true, events });
    }

    [HttpPost("events")]
    public async Task<IActionResult> CreateEvent([FromBody] CreateEventRequest req, CancellationToken ct)
    {
        DateTime? parsedDate = DateTime.TryParse(req.EventDate, out var dt)
            ? DateTime.SpecifyKind(dt, DateTimeKind.Utc)
            : null;

        var ev = new Event
        {
            Title = req.Title.Trim(),
            Category = req.Category.Trim(),
            Summary = req.Summary.Trim(),
            Location = string.IsNullOrWhiteSpace(req.Location) ? null : req.Location.Trim(),
            EventDate = parsedDate,
        };

        db.Events.Add(ev);
        await db.SaveChangesAsync(ct);

        return StatusCode(201, new { ok = true, @event = ev });
    }

    [HttpDelete("events/{id}")]
    public async Task<IActionResult> DeleteEvent(string id, CancellationToken ct)
    {
        var ev = await db.Events.FirstOrDefaultAsync(e => e.Id == id, ct)
            ?? throw new AppException(404, "Event not found.");
        db.Events.Remove(ev);
        await db.SaveChangesAsync(ct);
        return Ok(new { ok = true });
    }

    [HttpGet("newsletter")]
    public async Task<IActionResult> Newsletter(CancellationToken ct)
    {
        var subscribers = await db.NewsletterSubscribers
            .OrderByDescending(n => n.CreatedAt)
            .ToListAsync(ct);
        return Ok(new { ok = true, subscribers });
    }
}
