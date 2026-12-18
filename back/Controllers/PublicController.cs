using AzChamber.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AzChamber.Api.Controllers;

[ApiController]
[Route("api/v1/public")]
public sealed class PublicController(AppDbContext db) : ControllerBase
{
    [HttpGet("events")]
    public async Task<IActionResult> Events(CancellationToken ct)
    {
        var events = await db.Events
            .Where(e => e.Published)
            .OrderByDescending(e => e.CreatedAt)
            .ToListAsync(ct);

        return Ok(new { ok = true, events });
    }
}
