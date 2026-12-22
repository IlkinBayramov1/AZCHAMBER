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
[Route("api/v1/portal")]
[Authorize(Roles = "MEMBER,ADMIN,COUNTRY_ADMIN")]
public sealed class PortalController(
    AppDbContext db,
    FileStorageService storage,
    EmailService emailService,
    ContentService content) : ControllerBase
{
    private async Task<(string UserId, string ActorEmail, string ActorName, Company? Company)> ResolveActorAsync(CancellationToken ct)
    {
        var userId = User.FindFirst("sub")?.Value
            ?? throw new AppException(401, "Authentication required");

        var user = await db.Users.FirstOrDefaultAsync(u => u.Id == userId, ct)
            ?? throw new AppException(401, "Account not found");

        var company = await db.Companies.FirstOrDefaultAsync(c => c.UserId == userId, ct);
        var actorName = !string.IsNullOrWhiteSpace(company?.Name)
            ? company.Name.Trim()
            : user.Email;

        return (userId, user.Email, actorName, company);
    }

    private static string? NormalizeOptionalWebsite(string? website)
    {
        if (string.IsNullOrWhiteSpace(website)) return null;
        var trimmed = website.Trim();
        if (!Uri.TryCreate(trimmed, UriKind.Absolute, out var uri)
            || (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps))
        {
            throw new AppException(400, "Website URL must start with http:// or https://.");
        }
        return uri.ToString();
    }

    [HttpGet("dashboard")]
    public async Task<IActionResult> Dashboard(CancellationToken ct)
    {
        var (userId, _, _, company) = await ResolveActorAsync(ct);

        var todayUtc = DateTime.UtcNow.Date;
        var upcomingEvents = await db.Events.CountAsync(
            e => e.Published && (e.EndDate ?? e.EventDate ?? e.CreatedAt) >= todayUtc,
            ct);
        var verifiedMembers = await db.Companies.CountAsync(c => c.Verified, ct);
        var myInsights = await db.InsightArticles.CountAsync(a => a.AuthorUserId == userId, ct);
        var openTenders = await db.MemberTenders.CountAsync(t => t.Published && t.Status == "OPEN", ct);
        var myEvents = await db.Events.CountAsync(e => e.AuthorUserId == userId, ct);
        var activeOffers = await db.MemberOffers.CountAsync(o => o.Published && (o.ValidUntil == null || o.ValidUntil >= todayUtc), ct);
        var myInquiries = await db.FormSubmissions.CountAsync(s => s.UserId == userId && s.Category == SubmissionCategory.MEMBER_INQUIRY, ct);

        return Ok(new
        {
            ok = true,
            company = company is null ? null : new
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
            stats = new
            {
                upcomingEvents,
                verifiedMembers,
                myInsights,
                openTenders,
                myEvents,
                activeOffers,
                myInquiries,
            }
        });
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

    // ---------- 1. Member Insights / News ----------

    [HttpGet("insights")]
    public async Task<IActionResult> Insights(CancellationToken ct)
    {
        var (userId, _, _, _) = await ResolveActorAsync(ct);
        var list = await db.InsightArticles
            .Where(a => a.AuthorUserId == userId)
            .OrderByDescending(a => a.PublishedDate)
            .ThenByDescending(a => a.CreatedAt)
            .ToListAsync(ct);

        return Ok(new
        {
            ok = true,
            articles = list.Select(a => InsightArticleDto.FromEntity(a, portalRoute: true)),
            categories = InsightConstants.Categories,
            imageKeys = InsightConstants.ImageKeys,
        });
    }

    [HttpGet("insights/{id}/image")]
    public async Task<IActionResult> InsightImage(string id, CancellationToken ct)
    {
        var userId = User.FindFirst("sub")?.Value ?? throw new AppException(401, "Authentication required");
        var article = await db.InsightArticles.FirstOrDefaultAsync(a => a.Id == id && (a.Published || a.AuthorUserId == userId), ct)
            ?? throw new AppException(404, "Article image not found.");

        var resolved = storage.ResolveInsightImage(article.CoverImagePath)
            ?? throw new AppException(404, "Article image file not found.");

        return PhysicalFile(resolved.FullPath, resolved.ContentType);
    }

    [HttpPost("insights")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<IActionResult> CreateInsight([FromForm] UpsertInsightForm form, CancellationToken ct)
    {
        var (userId, _, actorName, _) = await ResolveActorAsync(ct);
        form.Published = true;
        var item = await content.CreateInsightAsync(form, userId, actorName, ct);
        return StatusCode(201, new { ok = true, article = InsightArticleDto.FromEntity(item, portalRoute: true) });
    }

    [HttpPut("insights/{id}")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<IActionResult> UpdateInsight(string id, [FromForm] UpsertInsightForm form, CancellationToken ct)
    {
        var userId = User.FindFirst("sub")?.Value ?? throw new AppException(401, "Authentication required");
        var item = await db.InsightArticles.FirstOrDefaultAsync(a => a.Id == id, ct)
            ?? throw new AppException(404, "Article not found.");

        if (item.AuthorUserId != userId)
        {
            throw new AppException(403, "You can only modify articles published by your account.");
        }

        form.Published = item.Published;
        await content.UpdateInsightAsync(item, form, ct);
        return Ok(new { ok = true, article = InsightArticleDto.FromEntity(item, portalRoute: true) });
    }

    [HttpDelete("insights/{id}")]
    public async Task<IActionResult> DeleteInsight(string id, CancellationToken ct)
    {
        var userId = User.FindFirst("sub")?.Value ?? throw new AppException(401, "Authentication required");
        var item = await db.InsightArticles.FirstOrDefaultAsync(a => a.Id == id, ct)
            ?? throw new AppException(404, "Article not found.");

        if (item.AuthorUserId != userId)
        {
            throw new AppException(403, "You can only delete articles published by your account.");
        }

        await content.DeleteInsightAsync(item, ct);
        return Ok(new { ok = true });
    }

    // ---------- 2. Tenders & Partner Requests ----------

    [HttpGet("tenders")]
    public async Task<IActionResult> Tenders(CancellationToken ct)
    {
        var (userId, _, _, company) = await ResolveActorAsync(ct);
        var list = await db.MemberTenders
            .Where(t => t.Published || t.AuthorUserId == userId)
            .OrderByDescending(t => t.CreatedAt)
            .ToListAsync(ct);

        var mySector = company?.Sector;
        return Ok(new
        {
            ok = true,
            tenders = list.Select(t => MemberTenderDto.FromEntity(
                t,
                matchesMySector: TenderConstants.SectorMatchesCompany(mySector, t.TargetSectors))),
            myCompanySector = mySector,
            requestTypes = TenderConstants.RequestTypes,
            sectors = TenderConstants.Sectors,
        });
    }

    [HttpPost("tenders")]
    public async Task<IActionResult> CreateTender([FromBody] UpsertTenderRequest req, CancellationToken ct)
    {
        var (userId, _, actorName, company) = await ResolveActorAsync(ct);
        var requestType = TenderConstants.NormalizeRequestType(req.RequestType)
            ?? throw new AppException(400, "Invalid request type.");
        var sectors = TenderConstants.NormalizeSectors(req.TargetSectors);
        var deadlineUtc = PartnerConstants.ParseSignedDate(req.Deadline);

        var candidateCompanies = await db.Companies
            .Include(c => c.User)
            .Where(c => c.Verified && c.User != null && c.User.Status == UserStatus.ACTIVE && c.UserId != userId)
            .ToListAsync(ct);

        var recipientEmails = candidateCompanies
            .Where(c => TenderConstants.SectorMatchesCompany(c.Sector, sectors))
            .Select(c => c.User!.Email)
            .Where(e => !string.IsNullOrWhiteSpace(e))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        var tender = new MemberTender
        {
            AuthorUserId = userId,
            CompanyId = company?.Id,
            CompanyName = actorName,
            Title = req.Title.Trim(),
            RequestType = requestType,
            TargetSectors = sectors,
            Description = req.Description.Trim(),
            BudgetOrScale = string.IsNullOrWhiteSpace(req.BudgetOrScale) ? null : req.BudgetOrScale.Trim(),
            Deadline = deadlineUtc,
            ContactEmail = req.ContactEmail.Trim().ToLowerInvariant(),
            Status = "OPEN",
            NotifiedCount = recipientEmails.Count,
            Published = true,
        };

        db.MemberTenders.Add(tender);
        await db.SaveChangesAsync(ct);

        if (recipientEmails.Count > 0)
        {
            var portalUrl = emailService.BuildFrontendUrl("/portal/tenders");
            var sentCount = await emailService.SendTenderNotificationAsync(
                recipientEmails,
                actorName,
                tender.Title,
                tender.RequestType,
                tender.TargetSectors,
                tender.Description,
                tender.ContactEmail,
                portalUrl,
                ct);

            if (sentCount != tender.NotifiedCount)
            {
                tender.NotifiedCount = sentCount;
                await db.SaveChangesAsync(ct);
            }
        }

        return StatusCode(201, new
        {
            ok = true,
            tender = MemberTenderDto.FromEntity(tender),
            notifiedCount = tender.NotifiedCount,
        });
    }

    [HttpPatch("tenders/{id}/status")]
    public async Task<IActionResult> UpdateTenderStatus(string id, [FromBody] UpdateTenderStatusRequest req, CancellationToken ct)
    {
        var userId = User.FindFirst("sub")?.Value ?? throw new AppException(401, "Authentication required");
        var tender = await db.MemberTenders.FirstOrDefaultAsync(t => t.Id == id, ct)
            ?? throw new AppException(404, "Tender not found.");

        if (tender.AuthorUserId != userId)
        {
            throw new AppException(403, "You can only update your own tenders.");
        }

        tender.Status = TenderConstants.NormalizeStatus(req.Status)
            ?? throw new AppException(400, "Status must be OPEN or CLOSED.");
        tender.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);

        return Ok(new { ok = true, tender = MemberTenderDto.FromEntity(tender) });
    }

    [HttpDelete("tenders/{id}")]
    public async Task<IActionResult> DeleteTender(string id, CancellationToken ct)
    {
        var userId = User.FindFirst("sub")?.Value ?? throw new AppException(401, "Authentication required");
        var tender = await db.MemberTenders.FirstOrDefaultAsync(t => t.Id == id, ct)
            ?? throw new AppException(404, "Tender not found.");

        if (tender.AuthorUserId != userId)
        {
            throw new AppException(403, "You can only delete your own tenders.");
        }

        db.MemberTenders.Remove(tender);
        await db.SaveChangesAsync(ct);
        return Ok(new { ok = true });
    }

    // ---------- 3. Promoted Member Events ----------

    [HttpGet("events")]
    public async Task<IActionResult> Events(CancellationToken ct)
    {
        var (userId, _, _, _) = await ResolveActorAsync(ct);
        var list = await db.Events
            .Where(e => e.AuthorUserId == userId)
            .OrderByDescending(e => e.EventDate ?? e.CreatedAt)
            .ThenByDescending(e => e.CreatedAt)
            .ToListAsync(ct);

        return Ok(new
        {
            ok = true,
            events = list.Select(e => EventDto.FromEntity(e, portalRoute: true)),
            eventTypes = EventConstants.EventTypes,
            imageKeys = ContentConstants.ImageKeys,
        });
    }

    [HttpGet("events/{id}/image")]
    public async Task<IActionResult> EventImage(string id, CancellationToken ct)
    {
        var userId = User.FindFirst("sub")?.Value ?? throw new AppException(401, "Authentication required");
        var ev = await db.Events.FirstOrDefaultAsync(e => e.Id == id && (e.Published || e.AuthorUserId == userId), ct)
            ?? throw new AppException(404, "Event image not found.");

        var resolved = storage.ResolveEventImage(ev.CoverImagePath)
            ?? throw new AppException(404, "Event image file not found.");

        return PhysicalFile(resolved.FullPath, resolved.ContentType);
    }

    [HttpPost("events")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<IActionResult> CreateEvent([FromForm] UpsertEventForm form, CancellationToken ct)
    {
        var (userId, _, actorName, _) = await ResolveActorAsync(ct);
        form.Published = true;
        var ev = await content.CreateEventAsync(form, userId, actorName, ct);
        return StatusCode(201, new { ok = true, @event = EventDto.FromEntity(ev, portalRoute: true) });
    }

    [HttpPut("events/{id}")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<IActionResult> UpdateEvent(string id, [FromForm] UpsertEventForm form, CancellationToken ct)
    {
        var userId = User.FindFirst("sub")?.Value ?? throw new AppException(401, "Authentication required");
        var ev = await db.Events.FirstOrDefaultAsync(e => e.Id == id, ct)
            ?? throw new AppException(404, "Event not found.");

        if (ev.AuthorUserId != userId)
        {
            throw new AppException(403, "You can only modify events created by your account.");
        }

        form.Published = ev.Published;
        await content.UpdateEventAsync(ev, form, ct);
        return Ok(new { ok = true, @event = EventDto.FromEntity(ev, portalRoute: true) });
    }

    [HttpDelete("events/{id}")]
    public async Task<IActionResult> DeleteEvent(string id, CancellationToken ct)
    {
        var userId = User.FindFirst("sub")?.Value ?? throw new AppException(401, "Authentication required");
        var ev = await db.Events.FirstOrDefaultAsync(e => e.Id == id, ct)
            ?? throw new AppException(404, "Event not found.");

        if (ev.AuthorUserId != userId)
        {
            throw new AppException(403, "You can only delete events created by your account.");
        }

        await content.DeleteEventAsync(ev, ct);
        return Ok(new { ok = true });
    }

    // ---------- 4. Inquiries to AZCHAM Admin ----------

    [HttpGet("inquiries")]
    public async Task<IActionResult> Inquiries(CancellationToken ct)
    {
        var userId = User.FindFirst("sub")?.Value ?? throw new AppException(401, "Authentication required");
        var items = await db.FormSubmissions
            .Where(s => s.UserId == userId && s.Category == SubmissionCategory.MEMBER_INQUIRY)
            .OrderByDescending(s => s.CreatedAt)
            .ToListAsync(ct);

        return Ok(new
        {
            ok = true,
            inquiries = items.Select(SubmissionDto.FromEntity),
            categories = MemberInquiryConstants.Categories,
        });
    }

    [HttpGet("inquiries/files/{filename}")]
    public async Task<IActionResult> InquiryFile(string filename, CancellationToken ct)
    {
        var userId = User.FindFirst("sub")?.Value ?? throw new AppException(401, "Authentication required");
        var safeName = Path.GetFileName(filename);
        if (string.IsNullOrWhiteSpace(safeName)) throw new AppException(404, "File not found.");

        var myFileLists = await db.FormSubmissions
            .Where(s => s.UserId == userId && s.Category == SubmissionCategory.MEMBER_INQUIRY)
            .Select(s => s.FilePaths)
            .ToListAsync(ct);

        var ownsFile = myFileLists.Any(paths => paths.Contains(safeName));

        if (!ownsFile)
        {
            throw new AppException(404, "File not found.");
        }

        var fullPath = storage.GetExistingFilePath(safeName)
            ?? throw new AppException(404, "File not found.");

        return PhysicalFile(fullPath, "application/octet-stream", safeName);
    }

    [HttpPost("inquiries")]
    [RequestSizeLimit(30 * 1024 * 1024)]
    public async Task<IActionResult> CreateInquiry(CancellationToken ct)
    {
        var (userId, actorEmail, actorName, _) = await ResolveActorAsync(ct);

        string category;
        string subject;
        string message;
        var filePaths = new List<string>();

        if (Request.HasFormContentType)
        {
            var form = await Request.ReadFormAsync(ct);
            category = form["category"].FirstOrDefault()?.Trim() ?? string.Empty;
            subject = form["subject"].FirstOrDefault()?.Trim() ?? string.Empty;
            message = form["message"].FirstOrDefault()?.Trim() ?? string.Empty;
            if (form.Files.Count > 0)
            {
                filePaths = await storage.SaveFilesAsync(form.Files, ct);
            }
        }
        else
        {
            using var doc = await JsonDocument.ParseAsync(Request.Body, cancellationToken: ct);
            var root = doc.RootElement;
            category = root.TryGetProperty("category", out var cProp) ? cProp.GetString()?.Trim() ?? "" : "";
            subject = root.TryGetProperty("subject", out var sProp) ? sProp.GetString()?.Trim() ?? "" : "";
            message = root.TryGetProperty("message", out var mProp) ? mProp.GetString()?.Trim() ?? "" : "";
        }

        if (string.IsNullOrWhiteSpace(category)) category = "Service Request";
        if (subject.Length < 3 || subject.Length > 200)
        {
            foreach (var f in filePaths) storage.DeleteSubmissionFile(f);
            throw new AppException(400, "Inquiry subject must be between 3 and 200 characters.");
        }
        if (message.Length < 10 || message.Length > 4000)
        {
            foreach (var f in filePaths) storage.DeleteSubmissionFile(f);
            throw new AppException(400, "Inquiry message must be between 10 and 4000 characters.");
        }

        var payloadObj = new
        {
            companyName = actorName,
            email = actorEmail,
            inquiryCategory = category,
            subject,
            message,
            source = "member-portal",
        };

        var submission = new FormSubmission
        {
            UserId = userId,
            Category = SubmissionCategory.MEMBER_INQUIRY,
            PayloadJson = JsonSerializer.Serialize(payloadObj),
            FilePaths = filePaths,
            Status = SubmissionStatus.NEW,
        };

        try
        {
            db.FormSubmissions.Add(submission);
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            foreach (var f in filePaths) storage.DeleteSubmissionFile(f);
            throw;
        }

        var contactSettings = await db.ContactSettings.FirstOrDefaultAsync(c => c.Id == ContactSettingsConstants.DefaultId, ct);
        var adminEmail = !string.IsNullOrWhiteSpace(contactSettings?.Email)
            ? contactSettings.Email
            : "contact@azchamber.hu";

        await emailService.SendMemberInquiryNotificationAsync(
            adminEmail,
            actorName,
            actorEmail,
            category,
            subject,
            message,
            ct);

        return StatusCode(201, new { ok = true, inquiry = SubmissionDto.FromEntity(submission) });
    }

    // ---------- 5. Exclusive Member Offers & Discounts ----------

    [HttpGet("offers")]
    public async Task<IActionResult> Offers(CancellationToken ct)
    {
        var userId = User.FindFirst("sub")?.Value ?? throw new AppException(401, "Authentication required");
        var list = await db.MemberOffers
            .Where(o => o.Published || o.AuthorUserId == userId)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync(ct);

        return Ok(new { ok = true, offers = list.Select(o => MemberOfferDto.FromEntity(o)) });
    }

    [HttpGet("offers/{id}/image")]
    public async Task<IActionResult> OfferImage(string id, CancellationToken ct)
    {
        var userId = User.FindFirst("sub")?.Value ?? throw new AppException(401, "Authentication required");
        var offer = await db.MemberOffers.FirstOrDefaultAsync(o => o.Id == id && (o.Published || o.AuthorUserId == userId), ct)
            ?? throw new AppException(404, "Offer image not found.");

        var resolved = storage.ResolveOfferImage(offer.ImagePath)
            ?? throw new AppException(404, "Offer image file not found.");

        return PhysicalFile(resolved.FullPath, resolved.ContentType);
    }

    [HttpPost("offers")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<IActionResult> CreateOffer([FromForm] UpsertOfferForm form, CancellationToken ct)
    {
        var (userId, _, actorName, company) = await ResolveActorAsync(ct);
        var validUntil = PartnerConstants.ParseSignedDate(form.ValidUntil);
        var website = NormalizeOptionalWebsite(form.Website);

        string? savedImage = null;
        if (form.Image is { Length: > 0 })
        {
            savedImage = await storage.SaveOfferImageAsync(form.Image, ct);
        }

        var offer = new MemberOffer
        {
            AuthorUserId = userId,
            CompanyId = company?.Id,
            CompanyName = actorName,
            Title = form.Title.Trim(),
            ProductOrService = form.ProductOrService.Trim(),
            DiscountLabel = form.DiscountLabel.Trim(),
            PromoCode = string.IsNullOrWhiteSpace(form.PromoCode) ? null : form.PromoCode.Trim(),
            Description = form.Description.Trim(),
            ValidUntil = validUntil,
            Website = website,
            ImagePath = savedImage,
            Published = true,
        };

        try
        {
            db.MemberOffers.Add(offer);
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            storage.DeleteOfferImage(savedImage);
            throw;
        }

        return StatusCode(201, new { ok = true, offer = MemberOfferDto.FromEntity(offer) });
    }

    [HttpPut("offers/{id}")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<IActionResult> UpdateOffer(string id, [FromForm] UpsertOfferForm form, CancellationToken ct)
    {
        var userId = User.FindFirst("sub")?.Value ?? throw new AppException(401, "Authentication required");
        var offer = await db.MemberOffers.FirstOrDefaultAsync(o => o.Id == id, ct)
            ?? throw new AppException(404, "Offer not found.");

        if (offer.AuthorUserId != userId)
        {
            throw new AppException(403, "You can only modify offers created by your account.");
        }

        var validUntil = PartnerConstants.ParseSignedDate(form.ValidUntil);
        var website = NormalizeOptionalWebsite(form.Website);

        string? newImage = null;
        string? oldImage = null;
        if (form.Image is { Length: > 0 })
        {
            newImage = await storage.SaveOfferImageAsync(form.Image, ct);
            oldImage = offer.ImagePath;
            offer.ImagePath = newImage;
        }
        else if (form.RemoveImage && !string.IsNullOrWhiteSpace(offer.ImagePath))
        {
            oldImage = offer.ImagePath;
            offer.ImagePath = null;
        }

        offer.Title = form.Title.Trim();
        offer.ProductOrService = form.ProductOrService.Trim();
        offer.DiscountLabel = form.DiscountLabel.Trim();
        offer.PromoCode = string.IsNullOrWhiteSpace(form.PromoCode) ? null : form.PromoCode.Trim();
        offer.Description = form.Description.Trim();
        offer.ValidUntil = validUntil;
        offer.Website = website;
        offer.UpdatedAt = DateTime.UtcNow;

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            storage.DeleteOfferImage(newImage);
            throw;
        }

        storage.DeleteOfferImage(oldImage);
        return Ok(new { ok = true, offer = MemberOfferDto.FromEntity(offer) });
    }

    [HttpDelete("offers/{id}")]
    public async Task<IActionResult> DeleteOffer(string id, CancellationToken ct)
    {
        var userId = User.FindFirst("sub")?.Value ?? throw new AppException(401, "Authentication required");
        var offer = await db.MemberOffers.FirstOrDefaultAsync(o => o.Id == id, ct)
            ?? throw new AppException(404, "Offer not found.");

        if (offer.AuthorUserId != userId)
        {
            throw new AppException(403, "You can only delete offers created by your account.");
        }

        var oldImage = offer.ImagePath;
        db.MemberOffers.Remove(offer);
        await db.SaveChangesAsync(ct);
        storage.DeleteOfferImage(oldImage);
        return Ok(new { ok = true });
    }
}
