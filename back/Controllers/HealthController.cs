using AzChamber.Api.Data;
using Microsoft.AspNetCore.Mvc;

namespace AzChamber.Api.Controllers;

[ApiController]
[Route("api/v1/health")]
public sealed class HealthController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken ct)
    {
        try
        {
            var canConnect = await db.Database.CanConnectAsync(ct);
            if (!canConnect)
            {
                return StatusCode(503, new { ok = false, status = "degraded", db = "disconnected" });
            }
            return Ok(new { ok = true, status = "up", db = "connected" });
        }
        catch
        {
            return StatusCode(503, new { ok = false, status = "degraded", db = "disconnected" });
        }
    }
}
