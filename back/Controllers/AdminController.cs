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
public sealed class AdminController(AppDbContext db, FileStorageService storage, EmailService emailService, ContentService content) : ControllerBase
{
    [HttpGet("overview")]
    public async Task<IActionResult> Overview(CancellationToken ct)
    {
        var submissions = await db.FormSubmissions.CountAsync(ct);
        var newSubmissions = await db.FormSubmissions.CountAsync(s => s.Status == SubmissionStatus.NEW, ct);
        var contactSubmissions = await db.FormSubmissions.CountAsync(s => s.Category == SubmissionCategory.CONTACT, ct);
        var newContactSubmissions = await db.FormSubmissions.CountAsync(s => s.Category == SubmissionCategory.CONTACT && s.Status == SubmissionStatus.NEW, ct);
        var memberInquiries = await db.FormSubmissions.CountAsync(s => s.Category == SubmissionCategory.MEMBER_INQUIRY, ct);
        var newMemberInquiries = await db.FormSubmissions.CountAsync(s => s.Category == SubmissionCategory.MEMBER_INQUIRY && s.Status == SubmissionStatus.NEW, ct);
        var companies = await db.Companies.CountAsync(ct);
        var subscribers = await db.NewsletterSubscribers.CountAsync(ct);
        var events = await db.Events.CountAsync(ct);
        var faqs = await db.FaqItems.CountAsync(ct);
        var documents = await db.PolicyDocuments.CountAsync(ct);
        var partners = await db.Partners.CountAsync(ct);
        var membershipPlans = await db.MembershipPlans.CountAsync(ct);
        var services = await db.ServiceItems.CountAsync(ct);
        var insights = await db.InsightArticles.CountAsync(ct);
        var gallery = await db.GalleryItems.CountAsync(ct);
        var tenders = await db.MemberTenders.CountAsync(ct);
        var openTenders = await db.MemberTenders.CountAsync(t => t.Status == "OPEN" && t.Published, ct);
        var offers = await db.MemberOffers.CountAsync(ct);

        return Ok(new { ok = true, stats = new { submissions, newSubmissions, contactSubmissions, newContactSubmissions, memberInquiries, newMemberInquiries, companies, subscribers, events, faqs, documents, partners, membershipPlans, services, insights, gallery, tenders, openTenders, offers } });
    }

    [HttpGet("submissions")]
    public async Task<IActionResult> Submissions([FromQuery] string? category, [FromQuery] string? status, [FromQuery] string? q, CancellationToken ct)
    {
        var query = db.FormSubmissions.AsQueryable();

        if (!string.IsNullOrWhiteSpace(category) && Enum.TryParse<SubmissionCategory>(category.Trim(), ignoreCase: true, out var catVal))
        {
            query = query.Where(s => s.Category == catVal);
        }
        if (!string.IsNullOrWhiteSpace(status) && Enum.TryParse<SubmissionStatus>(status.Trim(), ignoreCase: true, out var statusVal))
        {
            query = query.Where(s => s.Status == statusVal);
        }

        var list = await query
            .OrderByDescending(s => s.CreatedAt)
            .Take(string.IsNullOrWhiteSpace(q) ? 200 : 500)
            .ToListAsync(ct);

        if (!string.IsNullOrWhiteSpace(q))
        {
            var term = q.Trim();
            list = list
                .Where(s => s.PayloadJson.Contains(term, StringComparison.OrdinalIgnoreCase)
                    || (s.AdminNote?.Contains(term, StringComparison.OrdinalIgnoreCase) ?? false))
                .Take(200)
                .ToList();
        }

        return Ok(new { ok = true, submissions = list.Select(SubmissionDto.FromEntity) });
    }

    [HttpPatch("submissions/{id}")]
    public async Task<IActionResult> UpdateSubmissionStatus(string id, [FromBody] SubmissionStatusRequest req, CancellationToken ct)
    {
        var sub = await db.FormSubmissions.FirstOrDefaultAsync(s => s.Id == id, ct)
            ?? throw new AppException(404, "Submission not found.");

        sub.Status = req.Status;
        if (req.AdminNote is not null)
        {
            sub.AdminNote = string.IsNullOrWhiteSpace(req.AdminNote) ? null : req.AdminNote.Trim();
        }
        sub.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);

        return Ok(new { ok = true, submission = SubmissionDto.FromEntity(sub) });
    }

    [HttpDelete("submissions/{id}")]
    public async Task<IActionResult> DeleteSubmission(string id, CancellationToken ct)
    {
        var sub = await db.FormSubmissions.FirstOrDefaultAsync(s => s.Id == id, ct)
            ?? throw new AppException(404, "Submission not found.");

        var files = sub.FilePaths.ToList();
        db.FormSubmissions.Remove(sub);
        await db.SaveChangesAsync(ct);

        foreach (var f in files)
        {
            storage.DeleteSubmissionFile(f);
        }

        return Ok(new { ok = true });
    }

    [HttpGet("contact")]
    public async Task<IActionResult> GetContactSettings(CancellationToken ct)
    {
        var item = await db.ContactSettings.FirstOrDefaultAsync(c => c.Id == ContactSettingsConstants.DefaultId, ct)
            ?? ContactSettingsConstants.CreateDefault();

        return Ok(new { ok = true, contact = ContactSettingsDto.FromEntity(item) });
    }

    [HttpPut("contact")]
    public async Task<IActionResult> UpdateContactSettings([FromBody] UpdateContactSettingsRequest req, CancellationToken ct)
    {
        if (req.Latitude.HasValue != req.Longitude.HasValue)
        {
            throw new AppException(400, "Please provide both latitude and longitude, or leave both empty.");
        }
        if (req.Latitude is < -90 or > 90)
        {
            throw new AppException(400, "Latitude must be between -90 and 90.");
        }
        if (req.Longitude is < -180 or > 180)
        {
            throw new AppException(400, "Longitude must be between -180 and 180.");
        }
        if (req.MapZoom is < 1 or > 20)
        {
            throw new AppException(400, "Map zoom must be between 1 and 20.");
        }

        var item = await db.ContactSettings.FirstOrDefaultAsync(c => c.Id == ContactSettingsConstants.DefaultId, ct);
        if (item is null)
        {
            item = ContactSettingsConstants.CreateDefault();
            db.ContactSettings.Add(item);
        }

        item.LeadText = req.LeadText.Trim();
        item.Address = req.Address.Trim();
        item.Phone = string.IsNullOrWhiteSpace(req.Phone) ? null : req.Phone.Trim();
        item.Email = string.IsNullOrWhiteSpace(req.Email) ? null : req.Email.Trim();
        item.WorkingHours = req.WorkingHours.Trim();
        item.Languages = req.Languages.Trim();
        item.MapQuery = string.IsNullOrWhiteSpace(req.MapQuery) ? null : req.MapQuery.Trim();
        item.Latitude = req.Latitude;
        item.Longitude = req.Longitude;
        item.MapZoom = req.MapZoom;
        item.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync(ct);
        return Ok(new { ok = true, contact = ContactSettingsDto.FromEntity(item) });
    }

    [HttpPost("submissions/{id}/provision")]
    public async Task<IActionResult> Provision(string id, CancellationToken ct)
    {
        var sub = await db.FormSubmissions.FirstOrDefaultAsync(s => s.Id == id, ct)
            ?? throw new AppException(404, "Submission not found.");

        var payload = JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(
            string.IsNullOrWhiteSpace(sub.PayloadJson) ? "{}" : sub.PayloadJson
        ) ?? new Dictionary<string, JsonElement>();

        var info = ExtractMembershipApplication(payload, sub.FilePaths);

        if (string.IsNullOrWhiteSpace(info.Email) || !info.Email.Contains('@'))
        {
            throw new AppException(400, "Submission does not contain a valid email address.");
        }

        if (await db.Users.AnyAsync(u => u.Email == info.Email, ct))
        {
            throw new AppException(409, $"A user account for {info.Email} already exists.");
        }

        var copiedLogo = await storage.CopySubmissionImageToMemberLogoAsync(info.LogoFileName, ct);

        var rawToken = Convert.ToHexString(RandomNumberGenerator.GetBytes(32)).ToLowerInvariant();
        var user = new User
        {
            Email = info.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(Guid.NewGuid().ToString("N"), 12),
            Role = UserRole.MEMBER,
            Status = UserStatus.PENDING,
            PasswordSetupTokenHash = ContentConstants.HashTokenSha256(rawToken),
            PasswordSetupExpiresAt = DateTime.UtcNow.AddHours(48),
            Company = new Company
            {
                Name = info.CompanyName,
                Sector = info.Sector,
                Country = info.Country,
                Website = info.Website,
                Description = info.Description,
                MembershipTier = info.Tier,
                LogoPath = copiedLogo,
                Verified = true,
                Published = true,
            }
        };

        try
        {
            await using var tx = db.Database.IsRelational()
                ? await db.Database.BeginTransactionAsync(ct)
                : null;
            db.Users.Add(user);
            sub.Status = SubmissionStatus.APPROVED;
            sub.UpdatedAt = DateTime.UtcNow;
            await db.SaveChangesAsync(ct);
            if (tx is not null) await tx.CommitAsync(ct);
        }
        catch
        {
            storage.DeleteMemberLogo(copiedLogo);
            throw;
        }

        var setupUrl = emailService.BuildFrontendUrl($"/set-password?token={rawToken}");
        var dispatch = await emailService.SendPasswordSetupEmailAsync(user.Email, user.Company.Name, setupUrl, ct);

        return StatusCode(201, new
        {
            ok = true,
            user = new { user.Id, user.Email, user.Role, user.Status },
            emailSent = dispatch.Sent,
            emailMode = dispatch.Mode,
            setupUrl = dispatch.Mode == "smtp" ? null : setupUrl,
            message = dispatch.Mode == "smtp"
                ? $"Account approved and password setup link sent to {user.Email}."
                : $"Account approved. Password setup link generated for {user.Email} ({dispatch.Mode}).",
            submission = SubmissionDto.FromEntity(sub),
        });
    }

    [HttpPost("submissions/{id}/resend-setup")]
    public async Task<IActionResult> ResendPasswordSetupLink(string id, CancellationToken ct)
    {
        var sub = await db.FormSubmissions.FirstOrDefaultAsync(s => s.Id == id, ct)
            ?? throw new AppException(404, "Submission not found.");

        var payload = JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(
            string.IsNullOrWhiteSpace(sub.PayloadJson) ? "{}" : sub.PayloadJson
        ) ?? new Dictionary<string, JsonElement>();

        var info = ExtractMembershipApplication(payload, sub.FilePaths);
        if (string.IsNullOrWhiteSpace(info.Email))
        {
            throw new AppException(400, "Submission does not contain a valid email address.");
        }

        var user = await db.Users
            .Include(u => u.Company)
            .FirstOrDefaultAsync(u => u.Email == info.Email, ct)
            ?? throw new AppException(404, "No member account has been provisioned for this submission yet.");

        if (user.Status == UserStatus.ACTIVE)
        {
            throw new AppException(400, "This member account has already completed password setup and is active.");
        }

        var rawToken = Convert.ToHexString(RandomNumberGenerator.GetBytes(32)).ToLowerInvariant();
        user.PasswordSetupTokenHash = ContentConstants.HashTokenSha256(rawToken);
        user.PasswordSetupExpiresAt = DateTime.UtcNow.AddHours(48);
        user.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);

        var setupUrl = emailService.BuildFrontendUrl($"/set-password?token={rawToken}");
        var dispatch = await emailService.SendPasswordSetupEmailAsync(
            user.Email,
            user.Company?.Name ?? info.CompanyName,
            setupUrl,
            ct);

        return Ok(new
        {
            ok = true,
            email = user.Email,
            emailSent = dispatch.Sent,
            emailMode = dispatch.Mode,
            setupUrl = dispatch.Mode == "smtp" ? null : setupUrl,
            message = dispatch.Mode == "smtp"
                ? $"New password setup link sent to {user.Email}."
                : $"New password setup link generated for {user.Email} ({dispatch.Mode}).",
        });
    }

    private static (
        string Email,
        string CompanyName,
        string? Sector,
        string Country,
        string? Website,
        string? Description,
        MembershipTier Tier,
        string? LogoFileName
    ) ExtractMembershipApplication(Dictionary<string, JsonElement> payload, List<string> filePaths)
    {
        string? FindValue(params string[] exactKeys)
        {
            foreach (var key in exactKeys)
            {
                var match = payload.FirstOrDefault(kv =>
                    string.Equals(kv.Key, key, StringComparison.OrdinalIgnoreCase)
                    && kv.Value.ValueKind == JsonValueKind.String);
                var val = match.Value.ValueKind == JsonValueKind.String ? match.Value.GetString()?.Trim() : null;
                if (!string.IsNullOrWhiteSpace(val)) return val;
            }
            return null;
        }

        var email = (FindValue("Company email", "Contact person – Email", "Primary representative – Email", "Email")
            ?? payload.FirstOrDefault(kv =>
                kv.Key.Contains("email", StringComparison.OrdinalIgnoreCase)
                && kv.Value.ValueKind == JsonValueKind.String).Value.GetString()
            ?? string.Empty).Trim().ToLowerInvariant();

        var companyName = FindValue("Company name", "Company", "Organisation name", "Name") ?? "Member Company";
        var sector = FindValue("Industry", "Sector");
        var country = FindValue("Country of incorporation", "Country") ?? "Hungary";
        var rawWebsite = FindValue("Website");
        string? website = null;
        if (!string.IsNullOrWhiteSpace(rawWebsite))
        {
            try { website = PartnerConstants.NormalizeWebsite(rawWebsite); } catch { website = null; }
        }
        var description = FindValue("Brief description", "Tagline", "Description");

        var rawTier = FindValue("Membership category", "MembershipTier", "Tier") ?? "SME";
        var tier = Enum.TryParse<MembershipTier>(rawTier, ignoreCase: true, out var parsedTier)
            ? parsedTier
            : MembershipTier.SME;

        string? logoFileName = null;
        if (payload.TryGetValue("_fileRoles", out var rolesEl) && rolesEl.ValueKind == JsonValueKind.Object)
        {
            foreach (var prop in rolesEl.EnumerateObject())
            {
                if (prop.Name.Contains("logo", StringComparison.OrdinalIgnoreCase) && prop.Value.ValueKind == JsonValueKind.String)
                {
                    logoFileName = prop.Value.GetString();
                    break;
                }
            }
        }
        logoFileName ??= filePaths.FirstOrDefault(f =>
            f.EndsWith(".png", StringComparison.OrdinalIgnoreCase)
            || f.EndsWith(".jpg", StringComparison.OrdinalIgnoreCase)
            || f.EndsWith(".jpeg", StringComparison.OrdinalIgnoreCase)
            || f.EndsWith(".webp", StringComparison.OrdinalIgnoreCase));

        return (email, companyName, sector, country, website, description, tier, logoFileName);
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
            .ToListAsync(ct);

        return Ok(new { ok = true, companies = companies.Select(AdminCompanyDto.FromEntity) });
    }

    [HttpGet("companies/{id}/logo")]
    public async Task<IActionResult> CompanyLogo(string id, CancellationToken ct)
    {
        var company = await db.Companies.FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new AppException(404, "Company not found.");

        if (!string.IsNullOrWhiteSpace(company.LogoPath))
        {
            var resolved = storage.ResolveMemberLogo(company.LogoPath)
                ?? throw new AppException(404, "Company logo file not found.");
            return PhysicalFile(resolved.FullPath, resolved.ContentType);
        }

        if (!string.IsNullOrWhiteSpace(company.StaticLogoUrl))
        {
            return Redirect(company.StaticLogoUrl);
        }

        throw new AppException(404, "Company logo is not configured.");
    }

    [HttpPost("companies")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<IActionResult> CreateCompany([FromForm] UpsertCompanyForm form, CancellationToken ct)
    {
        var website = PartnerConstants.NormalizeWebsite(form.Website);
        string? savedLogo = null;
        if (form.Logo is { Length: > 0 })
        {
            savedLogo = await storage.SaveMemberLogoAsync(form.Logo, ct);
        }

        var company = new Company
        {
            Name = form.Name.Trim(),
            Sector = string.IsNullOrWhiteSpace(form.Sector) ? null : form.Sector.Trim(),
            Country = form.Country.Trim(),
            City = string.IsNullOrWhiteSpace(form.City) ? null : form.City.Trim(),
            Website = website,
            Description = string.IsNullOrWhiteSpace(form.Description) ? null : form.Description.Trim(),
            MembershipTier = form.MembershipTier,
            MemberSince = form.MemberSince > 1900 ? form.MemberSince : DateTime.UtcNow.Year,
            Verified = form.Verified,
            Published = form.Published,
            LogoPath = savedLogo,
        };

        try
        {
            db.Companies.Add(company);
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            storage.DeleteMemberLogo(savedLogo);
            throw;
        }

        return StatusCode(201, new { ok = true, company = AdminCompanyDto.FromEntity(company) });
    }

    [HttpPut("companies/{id}")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<IActionResult> ReplaceCompany(string id, [FromForm] UpsertCompanyForm form, CancellationToken ct)
    {
        var company = await db.Companies
            .Include(c => c.User)
            .FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new AppException(404, "Company not found.");

        var website = PartnerConstants.NormalizeWebsite(form.Website);
        string? newLogo = null;
        string? oldLogo = null;

        if (form.Logo is { Length: > 0 })
        {
            newLogo = await storage.SaveMemberLogoAsync(form.Logo, ct);
            oldLogo = company.LogoPath;
            company.LogoPath = newLogo;
            company.StaticLogoUrl = null;
        }
        else if (form.RemoveLogo)
        {
            oldLogo = company.LogoPath;
            company.LogoPath = null;
            company.StaticLogoUrl = null;
        }

        company.Name = form.Name.Trim();
        company.Sector = string.IsNullOrWhiteSpace(form.Sector) ? null : form.Sector.Trim();
        company.Country = form.Country.Trim();
        company.City = string.IsNullOrWhiteSpace(form.City) ? null : form.City.Trim();
        company.Website = website;
        company.Description = string.IsNullOrWhiteSpace(form.Description) ? null : form.Description.Trim();
        company.MembershipTier = form.MembershipTier;
        if (form.MemberSince > 1900) company.MemberSince = form.MemberSince;
        company.Verified = form.Verified;
        company.Published = form.Published;
        company.UpdatedAt = DateTime.UtcNow;

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            storage.DeleteMemberLogo(newLogo);
            throw;
        }

        storage.DeleteMemberLogo(oldLogo);
        return Ok(new { ok = true, company = AdminCompanyDto.FromEntity(company) });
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
        if (req.Published.HasValue)
        {
            company.Published = req.Published.Value;
        }
        company.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);

        return Ok(new { ok = true, company = AdminCompanyDto.FromEntity(company) });
    }

    [HttpDelete("companies/{id}")]
    public async Task<IActionResult> DeleteCompany(string id, CancellationToken ct)
    {
        var company = await db.Companies.FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new AppException(404, "Company not found.");

        var oldLogo = company.LogoPath;
        db.Companies.Remove(company);
        await db.SaveChangesAsync(ct);

        storage.DeleteMemberLogo(oldLogo);
        return Ok(new { ok = true });
    }

    [HttpGet("events")]
    public async Task<IActionResult> Events(CancellationToken ct)
    {
        var events = await db.Events
            .OrderByDescending(e => e.EventDate ?? e.CreatedAt)
            .ThenByDescending(e => e.CreatedAt)
            .ToListAsync(ct);

        return Ok(new
        {
            ok = true,
            events = events.Select(e => EventDto.FromEntity(e, adminRoute: true)),
            eventTypes = EventConstants.EventTypes,
            imageKeys = ContentConstants.ImageKeys,
        });
    }

    [HttpGet("events/{id}/image")]
    public async Task<IActionResult> EventImage(string id, CancellationToken ct)
    {
        var ev = await db.Events.FirstOrDefaultAsync(e => e.Id == id, ct)
            ?? throw new AppException(404, "Event not found.");

        var resolved = storage.ResolveEventImage(ev.CoverImagePath)
            ?? throw new AppException(404, "Event image file not found.");

        return PhysicalFile(resolved.FullPath, resolved.ContentType);
    }

    [HttpPost("events")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<IActionResult> CreateEvent([FromForm] UpsertEventForm form, CancellationToken ct)
    {
        var ev = await content.CreateEventAsync(form, authorUserId: null, authorName: null, ct);
        return StatusCode(201, new { ok = true, @event = EventDto.FromEntity(ev, adminRoute: true) });
    }

    [HttpPut("events/{id}")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<IActionResult> UpdateEvent(string id, [FromForm] UpsertEventForm form, CancellationToken ct)
    {
        var ev = await db.Events.FirstOrDefaultAsync(e => e.Id == id, ct)
            ?? throw new AppException(404, "Event not found.");
        await content.UpdateEventAsync(ev, form, ct);
        return Ok(new { ok = true, @event = EventDto.FromEntity(ev, adminRoute: true) });
    }

    [HttpDelete("events/{id}")]
    public async Task<IActionResult> DeleteEvent(string id, CancellationToken ct)
    {
        var ev = await db.Events.FirstOrDefaultAsync(e => e.Id == id, ct)
            ?? throw new AppException(404, "Event not found.");
        await content.DeleteEventAsync(ev, ct);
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

    [HttpGet("faqs")]
    public async Task<IActionResult> Faqs([FromQuery] string? pageKey, CancellationToken ct)
    {
        var query = db.FaqItems.AsQueryable();
        if (!string.IsNullOrWhiteSpace(pageKey))
        {
            var normalized = FaqConstants.NormalizeKey(pageKey)
                ?? throw new AppException(400, "Unknown FAQ page category.");
            query = query.Where(f => f.PageKey == normalized);
        }

        var faqs = await query
            .OrderBy(f => f.PageKey)
            .ThenBy(f => f.SortOrder)
            .ThenBy(f => f.CreatedAt)
            .ToListAsync(ct);

        return Ok(new { ok = true, faqs, categories = FaqConstants.Pages });
    }

    [HttpPost("faqs")]
    public async Task<IActionResult> CreateFaq([FromBody] UpsertFaqRequest req, CancellationToken ct)
    {
        var pageKey = FaqConstants.NormalizeKey(req.PageKey)
            ?? throw new AppException(400, "Invalid FAQ page category.");

        var item = new FaqItem
        {
            PageKey = pageKey,
            Question = req.Question.Trim(),
            Answer = req.Answer.Trim(),
            SortOrder = req.SortOrder,
            Published = req.Published,
        };

        db.FaqItems.Add(item);
        await db.SaveChangesAsync(ct);

        return StatusCode(201, new { ok = true, faq = item });
    }

    [HttpPut("faqs/{id}")]
    public async Task<IActionResult> UpdateFaq(string id, [FromBody] UpsertFaqRequest req, CancellationToken ct)
    {
        var item = await db.FaqItems.FirstOrDefaultAsync(f => f.Id == id, ct)
            ?? throw new AppException(404, "FAQ item not found.");

        var pageKey = FaqConstants.NormalizeKey(req.PageKey)
            ?? throw new AppException(400, "Invalid FAQ page category.");

        item.PageKey = pageKey;
        item.Question = req.Question.Trim();
        item.Answer = req.Answer.Trim();
        item.SortOrder = req.SortOrder;
        item.Published = req.Published;
        item.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync(ct);
        return Ok(new { ok = true, faq = item });
    }

    [HttpDelete("faqs/{id}")]
    public async Task<IActionResult> DeleteFaq(string id, CancellationToken ct)
    {
        var item = await db.FaqItems.FirstOrDefaultAsync(f => f.Id == id, ct)
            ?? throw new AppException(404, "FAQ item not found.");

        db.FaqItems.Remove(item);
        await db.SaveChangesAsync(ct);
        return Ok(new { ok = true });
    }

    [HttpGet("documents")]
    public async Task<IActionResult> Documents(CancellationToken ct)
    {
        var list = await db.PolicyDocuments
            .OrderBy(d => d.SortOrder)
            .ThenBy(d => d.CreatedAt)
            .ToListAsync(ct);

        return Ok(new
        {
            ok = true,
            documents = list.Select(d => PolicyDocumentDto.FromEntity(d, adminRoute: true)),
            categories = PolicyDocumentConstants.Categories,
        });
    }

    [HttpGet("documents/{id}/download")]
    public async Task<IActionResult> DownloadDocument(string id, CancellationToken ct)
    {
        var doc = await db.PolicyDocuments.FirstOrDefaultAsync(d => d.Id == id, ct)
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

    [HttpPost("documents")]
    [RequestSizeLimit(20 * 1024 * 1024)]
    public async Task<IActionResult> CreateDocument([FromForm] UpsertPolicyDocumentForm form, CancellationToken ct)
    {
        var category = PolicyDocumentConstants.NormalizeCategory(form.Category)
            ?? throw new AppException(400, "Invalid document category. Allowed: Report, Policy, Governance.");

        if (form.File is null || form.File.Length == 0)
        {
            throw new AppException(400, "Please attach a PDF file.");
        }

        var (savedName, sizeBytes) = await storage.SavePolicyPdfAsync(form.File, ct);

        var item = new PolicyDocument
        {
            Title = form.Title.Trim(),
            Category = category,
            FilePath = savedName,
            FileSizeBytes = sizeBytes,
            SortOrder = form.SortOrder,
            Published = form.Published,
            ShowInFooter = form.ShowInFooter,
        };

        try
        {
            db.PolicyDocuments.Add(item);
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            storage.DeletePolicyFile(savedName);
            throw;
        }

        return StatusCode(201, new { ok = true, document = PolicyDocumentDto.FromEntity(item, adminRoute: true) });
    }

    [HttpPut("documents/{id}")]
    [RequestSizeLimit(20 * 1024 * 1024)]
    public async Task<IActionResult> UpdateDocument(string id, [FromForm] UpsertPolicyDocumentForm form, CancellationToken ct)
    {
        var item = await db.PolicyDocuments.FirstOrDefaultAsync(d => d.Id == id, ct)
            ?? throw new AppException(404, "Document not found.");

        var category = PolicyDocumentConstants.NormalizeCategory(form.Category)
            ?? throw new AppException(400, "Invalid document category. Allowed: Report, Policy, Governance.");

        string? newFileName = null;
        string? oldFileName = null;

        if (form.File is { Length: > 0 })
        {
            var (savedName, sizeBytes) = await storage.SavePolicyPdfAsync(form.File, ct);
            newFileName = savedName;
            oldFileName = item.FilePath;
            item.FilePath = savedName;
            item.StaticUrl = null;
            item.FileSizeBytes = sizeBytes;
        }

        item.Title = form.Title.Trim();
        item.Category = category;
        item.SortOrder = form.SortOrder;
        item.Published = form.Published;
        item.ShowInFooter = form.ShowInFooter;
        item.UpdatedAt = DateTime.UtcNow;

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            storage.DeletePolicyFile(newFileName);
            throw;
        }

        if (!string.IsNullOrWhiteSpace(oldFileName))
        {
            storage.DeletePolicyFile(oldFileName);
        }

        return Ok(new { ok = true, document = PolicyDocumentDto.FromEntity(item, adminRoute: true) });
    }

    [HttpDelete("documents/{id}")]
    public async Task<IActionResult> DeleteDocument(string id, CancellationToken ct)
    {
        var item = await db.PolicyDocuments.FirstOrDefaultAsync(d => d.Id == id, ct)
            ?? throw new AppException(404, "Document not found.");

        var oldFileName = item.FilePath;
        db.PolicyDocuments.Remove(item);
        await db.SaveChangesAsync(ct);

        storage.DeletePolicyFile(oldFileName);
        return Ok(new { ok = true });
    }

    [HttpGet("partners")]
    public async Task<IActionResult> Partners(CancellationToken ct)
    {
        var list = await db.Partners
            .OrderBy(p => p.SortOrder)
            .ThenBy(p => p.Name)
            .ToListAsync(ct);

        return Ok(new
        {
            ok = true,
            partners = list.Select(p => PartnerDto.FromEntity(p, adminRoute: true)),
            categories = PartnerConstants.Categories,
        });
    }

    [HttpGet("partners/{id}/logo")]
    public async Task<IActionResult> PartnerLogo(string id, CancellationToken ct)
    {
        var partner = await db.Partners.FirstOrDefaultAsync(p => p.Id == id, ct)
            ?? throw new AppException(404, "Partner not found.");

        var resolved = storage.ResolvePartnerLogo(partner.LogoPath)
            ?? throw new AppException(404, "Partner logo file not found.");

        return PhysicalFile(resolved.FullPath, resolved.ContentType);
    }

    [HttpPost("partners")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<IActionResult> CreatePartner([FromForm] UpsertPartnerForm form, CancellationToken ct)
    {
        var (category, website, signedDate) = ValidatePartnerMetadata(form);
        string? savedLogo = null;
        if (form.Logo is { Length: > 0 })
        {
            savedLogo = await storage.SavePartnerLogoAsync(form.Logo, ct);
        }

        var item = new Partner
        {
            Name = form.Name.Trim(),
            Category = category,
            Country = form.Country.Trim(),
            AgreementType = string.IsNullOrWhiteSpace(form.AgreementType) ? null : form.AgreementType.Trim(),
            SignedDate = signedDate,
            Website = website,
            Description = string.IsNullOrWhiteSpace(form.Description) ? null : form.Description.Trim(),
            LogoPath = savedLogo,
            SortOrder = form.SortOrder,
            Published = form.Published,
        };

        try
        {
            db.Partners.Add(item);
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            storage.DeletePartnerLogo(savedLogo);
            throw;
        }

        return StatusCode(201, new { ok = true, partner = PartnerDto.FromEntity(item, adminRoute: true) });
    }

    [HttpPut("partners/{id}")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<IActionResult> UpdatePartner(string id, [FromForm] UpsertPartnerForm form, CancellationToken ct)
    {
        var item = await db.Partners.FirstOrDefaultAsync(p => p.Id == id, ct)
            ?? throw new AppException(404, "Partner not found.");

        var (category, website, signedDate) = ValidatePartnerMetadata(form);

        string? newLogo = null;
        string? oldLogo = null;

        if (form.Logo is { Length: > 0 })
        {
            newLogo = await storage.SavePartnerLogoAsync(form.Logo, ct);
            oldLogo = item.LogoPath;
            item.LogoPath = newLogo;
        }
        else if (form.RemoveLogo && !string.IsNullOrWhiteSpace(item.LogoPath))
        {
            oldLogo = item.LogoPath;
            item.LogoPath = null;
        }

        item.Name = form.Name.Trim();
        item.Category = category;
        item.Country = form.Country.Trim();
        item.AgreementType = string.IsNullOrWhiteSpace(form.AgreementType) ? null : form.AgreementType.Trim();
        item.SignedDate = signedDate;
        item.Website = website;
        item.Description = string.IsNullOrWhiteSpace(form.Description) ? null : form.Description.Trim();
        item.SortOrder = form.SortOrder;
        item.Published = form.Published;
        item.UpdatedAt = DateTime.UtcNow;

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            storage.DeletePartnerLogo(newLogo);
            throw;
        }

        storage.DeletePartnerLogo(oldLogo);
        return Ok(new { ok = true, partner = PartnerDto.FromEntity(item, adminRoute: true) });
    }

    [HttpDelete("partners/{id}")]
    public async Task<IActionResult> DeletePartner(string id, CancellationToken ct)
    {
        var item = await db.Partners.FirstOrDefaultAsync(p => p.Id == id, ct)
            ?? throw new AppException(404, "Partner not found.");

        var oldLogo = item.LogoPath;
        db.Partners.Remove(item);
        await db.SaveChangesAsync(ct);

        storage.DeletePartnerLogo(oldLogo);
        return Ok(new { ok = true });
    }

    private static (string Category, string? Website, DateTime? SignedDate) ValidatePartnerMetadata(UpsertPartnerForm form)
    {
        var category = PartnerConstants.NormalizeCategory(form.Category)
            ?? throw new AppException(400, "Invalid partner category.");
        var website = PartnerConstants.NormalizeWebsite(form.Website);
        var signedDate = PartnerConstants.ParseSignedDate(form.SignedDate);
        return (category, website, signedDate);
    }

    [HttpGet("membership-plans")]
    public async Task<IActionResult> MembershipPlans(CancellationToken ct)
    {
        var list = await db.MembershipPlans
            .OrderBy(m => m.SortOrder)
            .ThenBy(m => m.CreatedAt)
            .ToListAsync(ct);

        return Ok(new
        {
            ok = true,
            plans = list.Select(MembershipPlanDto.FromEntity),
            icons = MembershipPlanConstants.Icons,
        });
    }

    [HttpPost("membership-plans")]
    public async Task<IActionResult> CreateMembershipPlan([FromBody] UpsertMembershipPlanRequest req, CancellationToken ct)
    {
        var item = new MembershipPlan();
        ApplyMembershipPlanFields(item, req);

        db.MembershipPlans.Add(item);
        await db.SaveChangesAsync(ct);

        return StatusCode(201, new { ok = true, plan = MembershipPlanDto.FromEntity(item) });
    }

    [HttpPut("membership-plans/{id}")]
    public async Task<IActionResult> UpdateMembershipPlan(string id, [FromBody] UpsertMembershipPlanRequest req, CancellationToken ct)
    {
        var item = await db.MembershipPlans.FirstOrDefaultAsync(m => m.Id == id, ct)
            ?? throw new AppException(404, "Membership plan not found.");

        ApplyMembershipPlanFields(item, req);
        item.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync(ct);
        return Ok(new { ok = true, plan = MembershipPlanDto.FromEntity(item) });
    }

    [HttpDelete("membership-plans/{id}")]
    public async Task<IActionResult> DeleteMembershipPlan(string id, CancellationToken ct)
    {
        var item = await db.MembershipPlans.FirstOrDefaultAsync(m => m.Id == id, ct)
            ?? throw new AppException(404, "Membership plan not found.");

        db.MembershipPlans.Remove(item);
        await db.SaveChangesAsync(ct);
        return Ok(new { ok = true });
    }

    private static void ApplyMembershipPlanFields(MembershipPlan item, UpsertMembershipPlanRequest req)
    {
        item.Name = req.Name.Trim();
        item.Tag = req.Tag.Trim();
        item.Audience = req.Audience.Trim();
        item.Benefits = MembershipPlanConstants.NormalizeBenefits(req.Benefits);
        item.PriceLabel = string.IsNullOrWhiteSpace(req.PriceLabel) ? null : req.PriceLabel.Trim();
        item.IconName = MembershipPlanConstants.NormalizeIcon(req.IconName);
        item.Featured = req.Featured;
        item.SortOrder = req.SortOrder;
        item.Published = req.Published;
    }

    [HttpGet("services")]
    public async Task<IActionResult> Services(CancellationToken ct)
    {
        var list = await db.ServiceItems
            .OrderBy(s => s.SortOrder)
            .ThenBy(s => s.CreatedAt)
            .ToListAsync(ct);

        return Ok(new { ok = true, services = list.Select(ServiceItemDto.FromEntity) });
    }

    [HttpPost("services")]
    public async Task<IActionResult> CreateService([FromBody] UpsertServiceItemRequest req, CancellationToken ct)
    {
        var item = new ServiceItem();
        ApplyServiceFields(item, req);

        db.ServiceItems.Add(item);
        await db.SaveChangesAsync(ct);

        return StatusCode(201, new { ok = true, service = ServiceItemDto.FromEntity(item) });
    }

    [HttpPut("services/{id}")]
    public async Task<IActionResult> UpdateService(string id, [FromBody] UpsertServiceItemRequest req, CancellationToken ct)
    {
        var item = await db.ServiceItems.FirstOrDefaultAsync(s => s.Id == id, ct)
            ?? throw new AppException(404, "Service item not found.");

        ApplyServiceFields(item, req);
        item.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync(ct);
        return Ok(new { ok = true, service = ServiceItemDto.FromEntity(item) });
    }

    [HttpDelete("services/{id}")]
    public async Task<IActionResult> DeleteService(string id, CancellationToken ct)
    {
        var item = await db.ServiceItems.FirstOrDefaultAsync(s => s.Id == id, ct)
            ?? throw new AppException(404, "Service item not found.");

        db.ServiceItems.Remove(item);
        await db.SaveChangesAsync(ct);
        return Ok(new { ok = true });
    }

    private static void ApplyServiceFields(ServiceItem item, UpsertServiceItemRequest req)
    {
        var label = req.Label.Trim();
        item.Label = label;
        item.Title = string.IsNullOrWhiteSpace(req.Title) ? label : req.Title.Trim();
        item.Tag = string.IsNullOrWhiteSpace(req.Tag) ? null : req.Tag.Trim();
        item.Description = req.Description.Trim();
        item.Points = ServiceItemConstants.NormalizePoints(req.Points);
        item.CtaLabel = string.IsNullOrWhiteSpace(req.CtaLabel) ? null : req.CtaLabel.Trim();
        item.CtaHref = ServiceItemConstants.NormalizeCtaHref(req.CtaHref);
        item.SortOrder = req.SortOrder;
        item.Published = req.Published;
    }

    [HttpGet("insights")]
    public async Task<IActionResult> Insights(CancellationToken ct)
    {
        var list = await db.InsightArticles
            .OrderByDescending(a => a.PublishedDate)
            .ThenByDescending(a => a.CreatedAt)
            .ToListAsync(ct);

        return Ok(new
        {
            ok = true,
            articles = list.Select(a => InsightArticleDto.FromEntity(a, adminRoute: true)),
            categories = InsightConstants.Categories,
            imageKeys = InsightConstants.ImageKeys,
        });
    }

    [HttpGet("insights/{id}/image")]
    public async Task<IActionResult> InsightImage(string id, CancellationToken ct)
    {
        var article = await db.InsightArticles.FirstOrDefaultAsync(a => a.Id == id, ct)
            ?? throw new AppException(404, "Article not found.");

        var resolved = storage.ResolveInsightImage(article.CoverImagePath)
            ?? throw new AppException(404, "Article image file not found.");

        return PhysicalFile(resolved.FullPath, resolved.ContentType);
    }

    [HttpPost("insights")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<IActionResult> CreateInsight([FromForm] UpsertInsightForm form, CancellationToken ct)
    {
        var item = await content.CreateInsightAsync(form, authorUserId: null, authorName: null, ct);
        return StatusCode(201, new { ok = true, article = InsightArticleDto.FromEntity(item, adminRoute: true) });
    }

    [HttpPut("insights/{id}")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<IActionResult> UpdateInsight(string id, [FromForm] UpsertInsightForm form, CancellationToken ct)
    {
        var item = await db.InsightArticles.FirstOrDefaultAsync(a => a.Id == id, ct)
            ?? throw new AppException(404, "Article not found.");
        await content.UpdateInsightAsync(item, form, ct);
        return Ok(new { ok = true, article = InsightArticleDto.FromEntity(item, adminRoute: true) });
    }

    [HttpDelete("insights/{id}")]
    public async Task<IActionResult> DeleteInsight(string id, CancellationToken ct)
    {
        var item = await db.InsightArticles.FirstOrDefaultAsync(a => a.Id == id, ct)
            ?? throw new AppException(404, "Article not found.");
        await content.DeleteInsightAsync(item, ct);
        return Ok(new { ok = true });
    }

    [HttpGet("gallery")]
    public async Task<IActionResult> Gallery(CancellationToken ct)
    {
        var list = await db.GalleryItems
            .OrderBy(g => g.SortOrder)
            .ThenByDescending(g => g.TakenDate)
            .ThenByDescending(g => g.CreatedAt)
            .ToListAsync(ct);

        return Ok(new
        {
            ok = true,
            items = list.Select(g => GalleryItemDto.FromEntity(g, adminRoute: true)),
            categories = GalleryConstants.Categories,
            imageKeys = ContentConstants.ImageKeys,
        });
    }

    [HttpGet("gallery/{id}/image")]
    public async Task<IActionResult> GalleryImage(string id, CancellationToken ct)
    {
        var item = await db.GalleryItems.FirstOrDefaultAsync(g => g.Id == id, ct)
            ?? throw new AppException(404, "Gallery item not found.");

        var resolved = storage.ResolveGalleryImage(item.ImagePath)
            ?? throw new AppException(404, "Gallery image file not found.");

        return PhysicalFile(resolved.FullPath, resolved.ContentType);
    }

    [HttpPost("gallery")]
    [RequestSizeLimit(12 * 1024 * 1024)]
    public async Task<IActionResult> CreateGalleryItem([FromForm] UpsertGalleryItemForm form, CancellationToken ct)
    {
        var category = GalleryConstants.NormalizeCategory(form.Category)
            ?? throw new AppException(400, "Invalid gallery category.");

        if (form.Image is not { Length: > 0 } && string.IsNullOrWhiteSpace(form.ImageKey))
        {
            throw new AppException(400, "Please upload a photo or select a preset image.");
        }

        var takenDate = PartnerConstants.ParseSignedDate(form.TakenDate)
            ?? DateTime.SpecifyKind(DateTime.UtcNow.Date, DateTimeKind.Utc);
        var imageKey = ContentConstants.NormalizeImageKey(form.ImageKey);

        string? savedImage = null;
        if (form.Image is { Length: > 0 })
        {
            savedImage = await storage.SaveGalleryImageAsync(form.Image, ct);
        }

        var item = new GalleryItem
        {
            Title = form.Title.Trim(),
            Category = category,
            Caption = string.IsNullOrWhiteSpace(form.Caption) ? null : form.Caption.Trim(),
            Location = string.IsNullOrWhiteSpace(form.Location) ? null : form.Location.Trim(),
            TakenDate = takenDate,
            ImageKey = imageKey,
            ImagePath = savedImage,
            SortOrder = form.SortOrder,
            Published = form.Published,
        };

        try
        {
            db.GalleryItems.Add(item);
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            storage.DeleteGalleryImage(savedImage);
            throw;
        }

        return StatusCode(201, new { ok = true, item = GalleryItemDto.FromEntity(item, adminRoute: true) });
    }

    [HttpPut("gallery/{id}")]
    [RequestSizeLimit(12 * 1024 * 1024)]
    public async Task<IActionResult> UpdateGalleryItem(string id, [FromForm] UpsertGalleryItemForm form, CancellationToken ct)
    {
        var item = await db.GalleryItems.FirstOrDefaultAsync(g => g.Id == id, ct)
            ?? throw new AppException(404, "Gallery item not found.");

        var category = GalleryConstants.NormalizeCategory(form.Category)
            ?? throw new AppException(400, "Invalid gallery category.");
        var takenDate = PartnerConstants.ParseSignedDate(form.TakenDate) ?? item.TakenDate;
        var imageKey = ContentConstants.NormalizeImageKey(form.ImageKey);

        string? newImage = null;
        string? oldImage = null;
        if (form.Image is { Length: > 0 })
        {
            newImage = await storage.SaveGalleryImageAsync(form.Image, ct);
            oldImage = item.ImagePath;
            item.ImagePath = newImage;
        }
        else if (form.RemoveImage && !string.IsNullOrWhiteSpace(item.ImagePath))
        {
            oldImage = item.ImagePath;
            item.ImagePath = null;
        }

        item.Title = form.Title.Trim();
        item.Category = category;
        item.Caption = string.IsNullOrWhiteSpace(form.Caption) ? null : form.Caption.Trim();
        item.Location = string.IsNullOrWhiteSpace(form.Location) ? null : form.Location.Trim();
        item.TakenDate = takenDate;
        item.ImageKey = imageKey;
        item.SortOrder = form.SortOrder;
        item.Published = form.Published;
        item.UpdatedAt = DateTime.UtcNow;

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            storage.DeleteGalleryImage(newImage);
            throw;
        }

        storage.DeleteGalleryImage(oldImage);
        return Ok(new { ok = true, item = GalleryItemDto.FromEntity(item, adminRoute: true) });
    }

    [HttpDelete("gallery/{id}")]
    public async Task<IActionResult> DeleteGalleryItem(string id, CancellationToken ct)
    {
        var item = await db.GalleryItems.FirstOrDefaultAsync(g => g.Id == id, ct)
            ?? throw new AppException(404, "Gallery item not found.");

        var oldImage = item.ImagePath;
        db.GalleryItems.Remove(item);
        await db.SaveChangesAsync(ct);
        storage.DeleteGalleryImage(oldImage);
        return Ok(new { ok = true });
    }

    [HttpGet("tenders")]
    public async Task<IActionResult> Tenders(CancellationToken ct)
    {
        var list = await db.MemberTenders
            .OrderByDescending(t => t.CreatedAt)
            .ToListAsync(ct);

        return Ok(new { ok = true, tenders = list.Select(t => MemberTenderDto.FromEntity(t)) });
    }

    [HttpPatch("tenders/{id}")]
    public async Task<IActionResult> ModerateTender(string id, [FromBody] AdminModerateTenderRequest req, CancellationToken ct)
    {
        var item = await db.MemberTenders.FirstOrDefaultAsync(t => t.Id == id, ct)
            ?? throw new AppException(404, "Tender not found.");

        if (!string.IsNullOrWhiteSpace(req.Status))
        {
            item.Status = TenderConstants.NormalizeStatus(req.Status)
                ?? throw new AppException(400, "Status must be OPEN or CLOSED.");
        }
        if (req.Published.HasValue)
        {
            item.Published = req.Published.Value;
        }
        item.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);

        return Ok(new { ok = true, tender = MemberTenderDto.FromEntity(item) });
    }

    [HttpDelete("tenders/{id}")]
    public async Task<IActionResult> DeleteTender(string id, CancellationToken ct)
    {
        var item = await db.MemberTenders.FirstOrDefaultAsync(t => t.Id == id, ct)
            ?? throw new AppException(404, "Tender not found.");
        db.MemberTenders.Remove(item);
        await db.SaveChangesAsync(ct);
        return Ok(new { ok = true });
    }

    [HttpGet("offers")]
    public async Task<IActionResult> Offers(CancellationToken ct)
    {
        var list = await db.MemberOffers
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync(ct);

        return Ok(new { ok = true, offers = list.Select(o => MemberOfferDto.FromEntity(o, adminRoute: true)) });
    }

    [HttpGet("offers/{id}/image")]
    public async Task<IActionResult> OfferImage(string id, CancellationToken ct)
    {
        var item = await db.MemberOffers.FirstOrDefaultAsync(o => o.Id == id, ct)
            ?? throw new AppException(404, "Offer not found.");

        var resolved = storage.ResolveOfferImage(item.ImagePath)
            ?? throw new AppException(404, "Offer image not found.");

        return PhysicalFile(resolved.FullPath, resolved.ContentType);
    }

    [HttpPatch("offers/{id}")]
    public async Task<IActionResult> ModerateOffer(string id, [FromBody] AdminModerateOfferRequest req, CancellationToken ct)
    {
        var item = await db.MemberOffers.FirstOrDefaultAsync(o => o.Id == id, ct)
            ?? throw new AppException(404, "Offer not found.");

        item.Published = req.Published;
        item.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);

        return Ok(new { ok = true, offer = MemberOfferDto.FromEntity(item, adminRoute: true) });
    }

    [HttpDelete("offers/{id}")]
    public async Task<IActionResult> DeleteOffer(string id, CancellationToken ct)
    {
        var item = await db.MemberOffers.FirstOrDefaultAsync(o => o.Id == id, ct)
            ?? throw new AppException(404, "Offer not found.");

        var oldImage = item.ImagePath;
        db.MemberOffers.Remove(item);
        await db.SaveChangesAsync(ct);
        storage.DeleteOfferImage(oldImage);
        return Ok(new { ok = true });
    }
}
