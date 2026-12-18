using AzChamber.Api.Data;
using AzChamber.Api.DTOs;
using AzChamber.Api.Middlewares;
using AzChamber.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AzChamber.Api.Controllers;

[ApiController]
[Route("api/v1/portal")]
[Authorize(Roles = "MEMBER,ADMIN,COUNTRY_ADMIN")]
public sealed class PortalController(AppDbContext db) : ControllerBase
{
    [HttpGet("dashboard")]
    public async Task<IActionResult> Dashboard(CancellationToken ct)
    {
        var userId = User.FindFirst("sub")?.Value ?? throw new AppException(401, "Authentication required");
        var company = await db.Companies
            .Where(c => c.UserId == userId)
            .Select(c => new
            {
                c.Id,
                c.Name,
                c.Sector,
                c.Country,
                c.Website,
                c.Description,
                c.MembershipTier,
                c.Verified,
            })
            .FirstOrDefaultAsync(ct);

        var upcomingEvents = await db.Events.CountAsync(e => e.Published, ct);
        var verifiedMembers = await db.Companies.CountAsync(c => c.Verified, ct);

        return Ok(new { ok = true, company, stats = new { upcomingEvents, verifiedMembers } });
    }

    [HttpPut("company")]
    public async Task<IActionResult> UpdateCompany([FromBody] CompanyUpdateRequest req, CancellationToken ct)
    {
        var userId = User.FindFirst("sub")?.Value ?? throw new AppException(401, "Authentication required");
        var company = await db.Companies.FirstOrDefaultAsync(c => c.UserId == userId, ct);

        if (company is null)
        {
            company = new Company
            {
                UserId = userId,
                Name = req.Name.Trim(),
                Sector = req.Sector?.Trim(),
                Country = req.Country.Trim(),
                Website = req.Website?.Trim(),
                Description = req.Description?.Trim(),
            };
            db.Companies.Add(company);
        }
        else
        {
            company.Name = req.Name.Trim();
            company.Sector = req.Sector?.Trim();
            company.Country = req.Country.Trim();
            company.Website = req.Website?.Trim();
            company.Description = req.Description?.Trim();
            company.UpdatedAt = DateTime.UtcNow;
        }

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
                company.Website,
                company.Description,
                company.MembershipTier,
                company.Verified,
            },
            message = "Company profile updated.",
        });
    }

    [HttpGet("directory")]
    public async Task<IActionResult> Directory(CancellationToken ct)
    {
        var companies = await db.Companies
            .Where(c => c.Verified)
            .OrderBy(c => c.Name)
            .Select(c => new
            {
                c.Id,
                c.Name,
                c.Sector,
                c.Country,
                c.Website,
                c.MembershipTier,
            })
            .ToListAsync(ct);

        return Ok(new { ok = true, companies });
    }
}
