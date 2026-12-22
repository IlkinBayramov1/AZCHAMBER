using AzChamber.Api.Data;
using AzChamber.Api.DTOs;
using AzChamber.Api.Middlewares;
using AzChamber.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AzChamber.Api.Controllers;

[ApiController]
[Route("api/v1/public")]
public sealed class PublicController(AppDbContext db, FileStorageService storage) : ControllerBase
{
    [HttpGet("events")]
    public async Task<IActionResult> Events([FromQuery] string? type, CancellationToken ct)
    {
        var query = db.Events.Where(e => e.Published);
        if (!string.IsNullOrWhiteSpace(type))
        {
            var normalized = EventConstants.NormalizeType(type);
            if (normalized is null)
            {
                return Ok(new { ok = true, events = Array.Empty<object>() });
            }
            query = query.Where(e => e.Category == normalized);
        }

        var events = await query
            .OrderByDescending(e => e.EventDate ?? e.CreatedAt)
            .ThenByDescending(e => e.CreatedAt)
            .ToListAsync(ct);

        return Ok(new { ok = true, events = events.Select(e => EventDto.FromEntity(e)) });
    }

    [HttpGet("events/{slug}")]
    public async Task<IActionResult> EventBySlug(string slug, CancellationToken ct)
    {
        var clean = slug.Trim().ToLowerInvariant();
        var rawId = clean.StartsWith("db-", StringComparison.Ordinal) ? clean[3..] : clean;
        var item = await db.Events.FirstOrDefaultAsync(
            e => e.Published && (e.Slug == clean || e.Id == rawId),
            ct) ?? throw new AppException(404, "Event not found.");

        return Ok(new { ok = true, @event = EventDto.FromEntity(item) });
    }

    [HttpGet("events/{id}/image")]
    public async Task<IActionResult> EventImage(string id, CancellationToken ct)
    {
        var ev = await db.Events.FirstOrDefaultAsync(e => e.Id == id && e.Published, ct)
            ?? throw new AppException(404, "Event image not found.");

        var resolved = storage.ResolveEventImage(ev.CoverImagePath)
            ?? throw new AppException(404, "Event image file not found.");

        return PhysicalFile(resolved.FullPath, resolved.ContentType);
    }

    [HttpGet("faqs")]
    public async Task<IActionResult> Faqs([FromQuery] string? pageKey, CancellationToken ct)
    {
        var query = db.FaqItems.Where(f => f.Published);

        if (!string.IsNullOrWhiteSpace(pageKey))
        {
            var normalized = FaqConstants.NormalizeKey(pageKey);
            if (normalized is null)
            {
                return Ok(new { ok = true, faqs = Array.Empty<object>() });
            }
            query = query.Where(f => f.PageKey == normalized);
        }

        var faqs = await query
            .OrderBy(f => f.SortOrder)
            .ThenBy(f => f.CreatedAt)
            .Select(f => new
            {
                f.Id,
                f.PageKey,
                f.Question,
                f.Answer,
                f.SortOrder,
            })
            .ToListAsync(ct);

        return Ok(new { ok = true, faqs });
    }

    [HttpGet("documents")]
    public async Task<IActionResult> Documents([FromQuery] bool footer = false, CancellationToken ct = default)
    {
        var query = db.PolicyDocuments.Where(d => d.Published);
        if (footer)
        {
            query = query.Where(d => d.ShowInFooter);
        }

        var items = await query
            .OrderBy(d => d.SortOrder)
            .ThenBy(d => d.CreatedAt)
            .ToListAsync(ct);

        return Ok(new { ok = true, documents = items.Select(d => PolicyDocumentDto.FromEntity(d)) });
    }

    [HttpGet("documents/{id}/download")]
    public async Task<IActionResult> DownloadDocument(string id, CancellationToken ct)
    {
        var doc = await db.PolicyDocuments.FirstOrDefaultAsync(d => d.Id == id && d.Published, ct)
            ?? throw new AppException(404, "Document not found.");

        if (!string.IsNullOrWhiteSpace(doc.FilePath))
        {
            var fullPath = storage.GetPolicyFilePath(doc.FilePath)
                ?? throw new AppException(404, "Document file not found.");
            return PhysicalFile(fullPath, "application/pdf", PolicyDocumentConstants.BuildDownloadFileName(doc.Title));
        }

        if (!string.IsNullOrWhiteSpace(doc.StaticUrl))
        {
            return Redirect(doc.StaticUrl);
        }

        throw new AppException(404, "Document file is not configured.");
    }

    [HttpGet("partners")]
    public async Task<IActionResult> Partners(CancellationToken ct)
    {
        var items = await db.Partners
            .Where(p => p.Published)
            .OrderBy(p => p.SortOrder)
            .ThenBy(p => p.Name)
            .ToListAsync(ct);

        return Ok(new { ok = true, partners = items.Select(p => PartnerDto.FromEntity(p)) });
    }

    [HttpGet("partners/{id}/logo")]
    public async Task<IActionResult> PartnerLogo(string id, CancellationToken ct)
    {
        var partner = await db.Partners.FirstOrDefaultAsync(p => p.Id == id && p.Published, ct)
            ?? throw new AppException(404, "Partner logo not found.");

        var resolved = storage.ResolvePartnerLogo(partner.LogoPath)
            ?? throw new AppException(404, "Partner logo file not found.");

        return PhysicalFile(resolved.FullPath, resolved.ContentType);
    }

    [HttpGet("membership-plans")]
    public async Task<IActionResult> MembershipPlans(CancellationToken ct)
    {
        var items = await db.MembershipPlans
            .Where(m => m.Published)
            .OrderBy(m => m.SortOrder)
            .ThenBy(m => m.CreatedAt)
            .ToListAsync(ct);

        return Ok(new { ok = true, plans = items.Select(MembershipPlanDto.FromEntity) });
    }

    [HttpGet("members")]
    public async Task<IActionResult> Members(CancellationToken ct)
    {
        var items = await db.Companies
            .Where(c => c.Verified && c.Published)
            .OrderBy(c => c.Name)
            .ToListAsync(ct);

        return Ok(new { ok = true, members = items.Select(PublicMemberDto.FromEntity) });
    }

    [HttpGet("members/{id}/logo")]
    public async Task<IActionResult> MemberLogo(string id, CancellationToken ct)
    {
        var company = await db.Companies.FirstOrDefaultAsync(c => c.Id == id && c.Verified && c.Published, ct)
            ?? throw new AppException(404, "Member logo not found.");

        if (!string.IsNullOrWhiteSpace(company.LogoPath))
        {
            var resolved = storage.ResolveMemberLogo(company.LogoPath)
                ?? throw new AppException(404, "Member logo file not found.");
            return PhysicalFile(resolved.FullPath, resolved.ContentType);
        }

        if (!string.IsNullOrWhiteSpace(company.StaticLogoUrl))
        {
            return Redirect(company.StaticLogoUrl);
        }

        throw new AppException(404, "Member logo is not configured.");
    }

    [HttpGet("services")]
    public async Task<IActionResult> Services(CancellationToken ct)
    {
        var items = await db.ServiceItems
            .Where(s => s.Published)
            .OrderBy(s => s.SortOrder)
            .ThenBy(s => s.CreatedAt)
            .ToListAsync(ct);

        return Ok(new { ok = true, services = items.Select(ServiceItemDto.FromEntity) });
    }

    [HttpGet("insights")]
    public async Task<IActionResult> Insights([FromQuery] string? category, CancellationToken ct)
    {
        var query = db.InsightArticles.Where(a => a.Published);
        if (!string.IsNullOrWhiteSpace(category))
        {
            var normalized = InsightConstants.NormalizeCategory(category);
            if (normalized is null)
            {
                return Ok(new { ok = true, articles = Array.Empty<object>() });
            }
            query = query.Where(a => a.Category == normalized);
        }

        var items = await query
            .OrderByDescending(a => a.PublishedDate)
            .ThenByDescending(a => a.CreatedAt)
            .ToListAsync(ct);

        return Ok(new { ok = true, articles = items.Select(a => InsightArticleDto.FromEntity(a)) });
    }

    [HttpGet("insights/{slug}")]
    public async Task<IActionResult> InsightBySlug(string slug, CancellationToken ct)
    {
        var clean = slug.Trim().ToLowerInvariant();
        var item = await db.InsightArticles.FirstOrDefaultAsync(a => a.Slug == clean && a.Published, ct)
            ?? throw new AppException(404, "Article not found.");

        return Ok(new { ok = true, article = InsightArticleDto.FromEntity(item) });
    }

    [HttpGet("insights/{id}/image")]
    public async Task<IActionResult> InsightImage(string id, CancellationToken ct)
    {
        var article = await db.InsightArticles.FirstOrDefaultAsync(a => a.Id == id && a.Published, ct)
            ?? throw new AppException(404, "Article image not found.");

        var resolved = storage.ResolveInsightImage(article.CoverImagePath)
            ?? throw new AppException(404, "Article image file not found.");

        return PhysicalFile(resolved.FullPath, resolved.ContentType);
    }

    [HttpGet("gallery")]
    public async Task<IActionResult> Gallery([FromQuery] string? category, CancellationToken ct)
    {
        var query = db.GalleryItems.Where(g => g.Published);
        if (!string.IsNullOrWhiteSpace(category))
        {
            var normalized = GalleryConstants.NormalizeCategory(category);
            if (normalized is null)
            {
                return Ok(new { ok = true, items = Array.Empty<object>() });
            }
            query = query.Where(g => g.Category == normalized);
        }

        var list = await query
            .OrderBy(g => g.SortOrder)
            .ThenByDescending(g => g.TakenDate)
            .ThenByDescending(g => g.CreatedAt)
            .ToListAsync(ct);

        return Ok(new { ok = true, items = list.Select(g => GalleryItemDto.FromEntity(g)) });
    }

    [HttpGet("gallery/{id}/image")]
    public async Task<IActionResult> GalleryImage(string id, CancellationToken ct)
    {
        var item = await db.GalleryItems.FirstOrDefaultAsync(g => g.Id == id && g.Published, ct)
            ?? throw new AppException(404, "Gallery photo not found.");

        var resolved = storage.ResolveGalleryImage(item.ImagePath)
            ?? throw new AppException(404, "Gallery photo file not found.");

        return PhysicalFile(resolved.FullPath, resolved.ContentType);
    }

    [HttpGet("contact")]
    public async Task<IActionResult> Contact(CancellationToken ct)
    {
        var item = await db.ContactSettings.FirstOrDefaultAsync(c => c.Id == ContactSettingsConstants.DefaultId, ct)
            ?? ContactSettingsConstants.CreateDefault();

        return Ok(new { ok = true, contact = ContactSettingsDto.FromEntity(item) });
    }
}
