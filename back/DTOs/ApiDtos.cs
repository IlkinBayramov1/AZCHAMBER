using System.Globalization;
using System.ComponentModel.DataAnnotations;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using AzChamber.Api.Middlewares;
using AzChamber.Api.Models;

namespace AzChamber.Api.DTOs;

public sealed record RegisterRequest(
    [Required, EmailAddress] string Email,
    [Required, MinLength(8), MaxLength(100)] string Password,
    [MinLength(2), MaxLength(160)] string? CompanyName
);

public sealed record LoginRequest(
    [Required, EmailAddress] string Email,
    [Required, MinLength(1)] string Password
);

public sealed record ChangePasswordRequest(
    [Required, MinLength(1)] string CurrentPassword,
    [Required, MinLength(8), MaxLength(100)] string NewPassword
);

public sealed record SetPasswordRequest(
    [Required, MinLength(16)] string Token,
    [Required, MinLength(8), MaxLength(100)] string Password
);

public sealed record NewsletterRequest(
    [Required, EmailAddress] string Email,
    [MaxLength(300)] string? Interests
);

public sealed record JsonFormSubmitRequest(
    string? Category,
    JsonElement Payload
);

public sealed record CompanyUpdateRequest(
    [Required, MinLength(2), MaxLength(160)] string Name,
    [MaxLength(120)] string? Sector,
    [Required, MinLength(2), MaxLength(80)] string Country,
    [MaxLength(255)] string? Website,
    [MaxLength(2000)] string? Description
);

public sealed record SubmissionStatusRequest(
    [Required] SubmissionStatus Status,
    [MaxLength(2000)] string? AdminNote = null
);

public sealed record CompanyVerifyRequest(
    bool Verified,
    MembershipTier? MembershipTier,
    bool? Published = null
);

public sealed class UpsertCompanyForm
{
    [Required, MinLength(2), MaxLength(160)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(120)]
    public string? Sector { get; set; }

    [Required, MinLength(2), MaxLength(80)]
    public string Country { get; set; } = "Hungary";

    [MaxLength(100)]
    public string? City { get; set; }

    [MaxLength(255)]
    public string? Website { get; set; }

    [MaxLength(2000)]
    public string? Description { get; set; }

    public MembershipTier MembershipTier { get; set; } = MembershipTier.SME;

    public int MemberSince { get; set; } = DateTime.UtcNow.Year;

    public bool Verified { get; set; } = true;

    public bool Published { get; set; } = true;

    public bool RemoveLogo { get; set; } = false;

    public IFormFile? Logo { get; set; }
}

public sealed record AdminCompanyUserDto(string Email, UserStatus Status);

public sealed record AdminCompanyDto(
    string Id,
    string Name,
    string? Sector,
    string Country,
    string? City,
    string? Website,
    string? Description,
    MembershipTier MembershipTier,
    int MemberSince,
    bool Verified,
    bool Published,
    bool HasLogo,
    string? LogoUrl,
    AdminCompanyUserDto? User,
    DateTime CreatedAt,
    DateTime UpdatedAt
)
{
    public static AdminCompanyDto FromEntity(Company c)
    {
        var hasLogo = !string.IsNullOrWhiteSpace(c.LogoPath) || !string.IsNullOrWhiteSpace(c.StaticLogoUrl);
        var logoUrl = !string.IsNullOrWhiteSpace(c.LogoPath)
            ? $"/api/v1/admin/companies/{c.Id}/logo"
            : c.StaticLogoUrl;

        return new AdminCompanyDto(
            c.Id,
            c.Name,
            c.Sector,
            c.Country,
            c.City,
            c.Website,
            c.Description,
            c.MembershipTier,
            c.MemberSince,
            c.Verified,
            c.Published,
            hasLogo,
            logoUrl,
            c.User is null ? null : new AdminCompanyUserDto(c.User.Email, c.User.Status),
            c.CreatedAt,
            c.UpdatedAt
        );
    }
}

public sealed record PublicMemberDto(
    string Id,
    string Name,
    string? Sector,
    string Country,
    string? City,
    string? Website,
    string? Description,
    MembershipTier MembershipTier,
    int MemberSince,
    bool HasLogo,
    string? LogoUrl
)
{
    public static PublicMemberDto FromEntity(Company c)
    {
        var hasLogo = !string.IsNullOrWhiteSpace(c.LogoPath) || !string.IsNullOrWhiteSpace(c.StaticLogoUrl);
        var logoUrl = !string.IsNullOrWhiteSpace(c.LogoPath)
            ? $"/api/v1/public/members/{c.Id}/logo"
            : c.StaticLogoUrl;

        return new PublicMemberDto(
            c.Id,
            c.Name,
            c.Sector,
            c.Country,
            c.City,
            c.Website,
            c.Description,
            c.MembershipTier,
            c.MemberSince,
            hasLogo,
            logoUrl
        );
    }
}

public static class ContentConstants
{
    public static readonly string[] ImageKeys =
    [
        "conference", "team", "ship", "boulevard", "industry", "office",
        "agriculture", "stage", "containers", "meeting", "port", "skyline",
        "waterfront", "wind", "factory", "hero1", "hero2", "hero3"
    ];

    public static string NormalizeImageKey(string? imageKey)
    {
        if (string.IsNullOrWhiteSpace(imageKey)) return "conference";
        var trimmed = imageKey.Trim().ToLowerInvariant();
        return ImageKeys.Contains(trimmed) ? trimmed : "conference";
    }

    public static string NormalizeSlug(string? rawSlug, string title)
    {
        var source = string.IsNullOrWhiteSpace(rawSlug) ? title : rawSlug;
        var slug = Regex.Replace(source.Trim().ToLowerInvariant(), @"[^a-z0-9]+", "-").Trim('-');
        if (slug.Length > 180) slug = slug[..180].Trim('-');
        if (string.IsNullOrWhiteSpace(slug))
        {
            throw new AppException(400, "Could not generate a valid URL slug.");
        }
        return slug;
    }

    public static string ParseBodyToJson(string rawBody, string entityLabel = "content")
    {
        if (string.IsNullOrWhiteSpace(rawBody))
        {
            throw new AppException(400, $"Please provide {entityLabel}.");
        }

        var trimmed = rawBody.Trim();
        if (trimmed.StartsWith('['))
        {
            try
            {
                using var doc = JsonDocument.Parse(trimmed);
                if (doc.RootElement.ValueKind == JsonValueKind.Array && doc.RootElement.GetArrayLength() > 0)
                {
                    return doc.RootElement.GetRawText();
                }
            }
            catch (JsonException)
            {
                throw new AppException(400, $"Invalid {entityLabel} format.");
            }
        }

        var blocks = trimmed
            .Split(["\r\n\r\n", "\n\n"], StringSplitOptions.RemoveEmptyEntries)
            .Select(p => p.Trim())
            .Where(p => !string.IsNullOrWhiteSpace(p))
            .ToArray();

        if (blocks.Length == 0)
        {
            throw new AppException(400, $"Please provide at least one paragraph for {entityLabel}.");
        }

        return JsonSerializer.Serialize(blocks);
    }

    public static string ExtractSummary(string bodyJson, int maxLength = 1000)
    {
        try
        {
            using var doc = JsonDocument.Parse(bodyJson);
            if (doc.RootElement.ValueKind == JsonValueKind.Array)
            {
                foreach (var el in doc.RootElement.EnumerateArray())
                {
                    if (el.ValueKind == JsonValueKind.String)
                    {
                        var text = el.GetString()?.Trim();
                        if (!string.IsNullOrWhiteSpace(text))
                        {
                            return text.Length > maxLength ? text[..maxLength] : text;
                        }
                    }
                }
            }
        }
        catch (JsonException) { }
        return string.Empty;
    }

    public static string HashTokenSha256(string rawToken)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(rawToken.Trim()));
        return Convert.ToHexString(bytes).ToLowerInvariant();
    }
}

public sealed class UpsertEventForm
{
    [Required, MinLength(2), MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [MaxLength(200)]
    public string? Slug { get; set; }

    [Required, MaxLength(80)]
    public string Type { get; set; } = "Forum";

    [Required]
    public string Date { get; set; } = string.Empty;

    public string? End { get; set; }

    [Required, MaxLength(40)]
    public string Time { get; set; } = "10:00–12:00";

    [Required, MinLength(2), MaxLength(100)]
    public string City { get; set; } = "Budapest";

    [MaxLength(200)]
    public string? Venue { get; set; }

    [MaxLength(40)]
    public string? ImageKey { get; set; }

    [Required]
    public string Body { get; set; } = string.Empty;

    public bool Published { get; set; } = true;
    public bool RemoveImage { get; set; } = false;
    public IFormFile? Image { get; set; }
}

public static class EventConstants
{
    public static readonly string[] EventTypes =
    [
        "Forum", "Conference", "Workshop", "Networking", "Roundtable", "Webinar", "Matchmaking"
    ];

    private static readonly Dictionary<string, string> LegacyAliases = new(StringComparer.OrdinalIgnoreCase)
    {
        ["Forums"] = "Forum",
        ["Conferences"] = "Conference",
        ["Training"] = "Workshop",
        ["Workshops"] = "Workshop",
        ["Delegations"] = "Conference",
    };

    public static string? NormalizeType(string? rawType)
    {
        if (string.IsNullOrWhiteSpace(rawType)) return null;
        var trimmed = rawType.Trim();
        var exact = EventTypes.FirstOrDefault(t => string.Equals(t, trimmed, StringComparison.OrdinalIgnoreCase));
        if (exact is not null) return exact;
        return LegacyAliases.TryGetValue(trimmed, out var mapped) ? mapped : null;
    }

    public static string NormalizeTimeRange(string? rawTime)
    {
        if (string.IsNullOrWhiteSpace(rawTime))
        {
            throw new AppException(400, "Event time range is required (e.g. 09:30–17:00).");
        }
        var match = Regex.Match(rawTime.Trim(), @"^(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})$");
        if (!match.Success)
        {
            throw new AppException(400, "Event time must be in HH:MM–HH:MM format (e.g. 09:30–17:00).");
        }
        var h1 = int.Parse(match.Groups[1].Value, CultureInfo.InvariantCulture);
        var m1 = int.Parse(match.Groups[2].Value, CultureInfo.InvariantCulture);
        var h2 = int.Parse(match.Groups[3].Value, CultureInfo.InvariantCulture);
        var m2 = int.Parse(match.Groups[4].Value, CultureInfo.InvariantCulture);
        if (h1 > 23 || h2 > 23 || m1 > 59 || m2 > 59)
        {
            throw new AppException(400, "Event time contains invalid hours or minutes.");
        }
        return $"{h1:D2}:{m1:D2}–{h2:D2}:{m2:D2}";
    }
}

public sealed record EventDto(
    string Id,
    string Slug,
    string Title,
    string Type,
    string Date,
    string? End,
    string Time,
    string City,
    string? Venue,
    string ImageKey,
    bool HasUploadedImage,
    string? CoverImageUrl,
    JsonElement Body,
    bool Published,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    string? AuthorUserId = null,
    string? AuthorName = null
)
{
    public static EventDto FromEntity(Event ev, bool adminRoute = false, bool portalRoute = false)
    {
        var hasUpload = !string.IsNullOrWhiteSpace(ev.CoverImagePath);
        var coverUrl = hasUpload
            ? (adminRoute
                ? $"/api/v1/admin/events/{ev.Id}/image"
                : portalRoute
                    ? $"/api/v1/portal/events/{ev.Id}/image"
                    : $"/api/v1/public/events/{ev.Id}/image")
            : null;
        var startDate = (ev.EventDate ?? ev.CreatedAt).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        var endDate = ev.EndDate?.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        var bodyRaw = string.IsNullOrWhiteSpace(ev.BodyJson) || ev.BodyJson == "[]"
            ? (string.IsNullOrWhiteSpace(ev.Summary) ? "[]" : JsonSerializer.Serialize(new[] { ev.Summary }))
            : ev.BodyJson;

        return new EventDto(
            ev.Id,
            ev.Slug,
            ev.Title,
            EventConstants.NormalizeType(ev.Category) ?? "Forum",
            startDate,
            endDate,
            string.IsNullOrWhiteSpace(ev.TimeRange) ? "10:00–12:00" : ev.TimeRange,
            string.IsNullOrWhiteSpace(ev.City) ? (ev.Location ?? "Budapest") : ev.City,
            ev.Venue,
            ContentConstants.NormalizeImageKey(ev.ImageKey),
            hasUpload,
            coverUrl,
            JsonSerializer.Deserialize<JsonElement>(bodyRaw),
            ev.Published,
            ev.CreatedAt,
            ev.UpdatedAt,
            ev.AuthorUserId,
            ev.AuthorName
        );
    }
}

public sealed record UpsertFaqRequest(
    [Required, MaxLength(64)] string PageKey,
    [Required, MinLength(3), MaxLength(500)] string Question,
    [Required, MinLength(3), MaxLength(4000)] string Answer,
    int SortOrder = 0,
    bool Published = true
);

public sealed class UpsertPolicyDocumentForm
{
    [Required, MinLength(2), MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required, MaxLength(64)]
    public string Category { get; set; } = "Policy";

    public int SortOrder { get; set; } = 0;

    public bool Published { get; set; } = true;

    public bool ShowInFooter { get; set; } = false;

    public IFormFile? File { get; set; }
}

public static class PolicyDocumentConstants
{
    public static readonly string[] Categories = ["Report", "Policy", "Governance"];

    public static string? NormalizeCategory(string? category)
    {
        if (string.IsNullOrWhiteSpace(category)) return null;
        var trimmed = category.Trim();
        return Categories.FirstOrDefault(c => string.Equals(c, trimmed, StringComparison.OrdinalIgnoreCase));
    }

    public static string BuildDownloadFileName(string title)
    {
        var invalid = Path.GetInvalidFileNameChars();
        var cleaned = new string(title.Trim().Select(ch => invalid.Contains(ch) ? '-' : ch).ToArray());
        if (string.IsNullOrWhiteSpace(cleaned)) cleaned = "Document";
        return $"AZCHAM - {cleaned}.pdf";
    }
}

public sealed record PolicyDocumentDto(
    string Id,
    string Title,
    string Category,
    long FileSizeBytes,
    int SortOrder,
    bool Published,
    bool ShowInFooter,
    bool HasUploadedFile,
    string? DownloadUrl,
    string FileName,
    DateTime CreatedAt,
    DateTime UpdatedAt
)
{
    public static PolicyDocumentDto FromEntity(PolicyDocument d, bool adminRoute = false)
    {
        var hasUpload = !string.IsNullOrWhiteSpace(d.FilePath);
        var downloadUrl = hasUpload
            ? (adminRoute ? $"/api/v1/admin/documents/{d.Id}/download" : $"/api/v1/public/documents/{d.Id}/download")
            : d.StaticUrl;

        return new PolicyDocumentDto(
            d.Id,
            d.Title,
            d.Category,
            d.FileSizeBytes,
            d.SortOrder,
            d.Published,
            d.ShowInFooter,
            hasUpload,
            downloadUrl,
            PolicyDocumentConstants.BuildDownloadFileName(d.Title),
            d.CreatedAt,
            d.UpdatedAt
        );
    }
}

public sealed record SubmissionDto(
    string Id,
    SubmissionCategory Category,
    JsonElement Payload,
    List<string> FilePaths,
    SubmissionStatus Status,
    string? AdminNote,
    DateTime CreatedAt,
    string? UserId = null
)
{
    public static SubmissionDto FromEntity(FormSubmission s) => new(
        s.Id,
        s.Category,
        JsonSerializer.Deserialize<JsonElement>(string.IsNullOrWhiteSpace(s.PayloadJson) ? "{}" : s.PayloadJson),
        s.FilePaths,
        s.Status,
        s.AdminNote,
        s.CreatedAt,
        s.UserId
    );
}

public sealed class UpsertPartnerForm
{
    [Required, MinLength(2), MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(80)]
    public string Category { get; set; } = "Corporate partner";

    [Required, MinLength(2), MaxLength(80)]
    public string Country { get; set; } = "Hungary";

    [MaxLength(80)]
    public string? AgreementType { get; set; }

    public string? SignedDate { get; set; }

    [MaxLength(255)]
    public string? Website { get; set; }

    [MaxLength(600)]
    public string? Description { get; set; }

    public int SortOrder { get; set; } = 0;

    public bool Published { get; set; } = true;

    public bool RemoveLogo { get; set; } = false;

    public IFormFile? Logo { get; set; }
}

public static class PartnerConstants
{
    public static readonly string[] Categories =
    [
        "Chamber of commerce",
        "Business association",
        "Trade promotion",
        "Public institution",
        "University",
        "Financial institution",
        "Advisory & legal",
        "Logistics & trade",
        "Corporate partner"
    ];

    public static string? NormalizeCategory(string? category)
    {
        if (string.IsNullOrWhiteSpace(category)) return null;
        var trimmed = category.Trim();
        return Categories.FirstOrDefault(c => string.Equals(c, trimmed, StringComparison.OrdinalIgnoreCase));
    }

    public static string? NormalizeWebsite(string? website)
    {
        if (string.IsNullOrWhiteSpace(website)) return null;
        var trimmed = website.Trim();
        if (!trimmed.Contains("://", StringComparison.Ordinal) && !trimmed.Contains(':', StringComparison.Ordinal))
        {
            trimmed = "https://" + trimmed;
        }
        if (!Uri.TryCreate(trimmed, UriKind.Absolute, out var uri)
            || (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps))
        {
            throw new AppException(400, "Website URL must use http:// or https://.");
        }
        return uri.ToString();
    }

    public static DateTime? ParseSignedDate(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return null;
        if (!DateTime.TryParse(raw.Trim(), CultureInfo.InvariantCulture, DateTimeStyles.None, out var dt))
        {
            throw new AppException(400, "Invalid signed date format.");
        }
        return DateTime.SpecifyKind(dt.Date, DateTimeKind.Utc);
    }
}

public sealed record PartnerDto(
    string Id,
    string Name,
    string Category,
    string Country,
    string? AgreementType,
    string? SignedDate,
    string? Website,
    string? Description,
    bool HasLogo,
    string? LogoUrl,
    int SortOrder,
    bool Published,
    DateTime CreatedAt,
    DateTime UpdatedAt
)
{
    public static PartnerDto FromEntity(Partner p, bool adminRoute = false)
    {
        var hasLogo = !string.IsNullOrWhiteSpace(p.LogoPath);
        var logoUrl = hasLogo
            ? (adminRoute ? $"/api/v1/admin/partners/{p.Id}/logo" : $"/api/v1/public/partners/{p.Id}/logo")
            : null;

        return new PartnerDto(
            p.Id,
            p.Name,
            p.Category,
            p.Country,
            p.AgreementType,
            p.SignedDate?.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            p.Website,
            p.Description,
            hasLogo,
            logoUrl,
            p.SortOrder,
            p.Published,
            p.CreatedAt,
            p.UpdatedAt
        );
    }
}

public static class MembershipPlanConstants
{
    public static readonly string[] Icons =
    [
        "users",
        "briefcase",
        "building",
        "globe",
        "handshake",
        "shield",
        "network",
        "chart",
        "book",
        "scale"
    ];

    public static string NormalizeIcon(string? icon)
    {
        if (string.IsNullOrWhiteSpace(icon)) return "briefcase";
        var trimmed = icon.Trim().ToLowerInvariant();
        return Icons.Contains(trimmed) ? trimmed : "briefcase";
    }

    public static List<string> NormalizeBenefits(IEnumerable<string>? benefits)
    {
        var list = (benefits ?? Array.Empty<string>())
            .Select(b => b?.Trim() ?? string.Empty)
            .Where(b => !string.IsNullOrWhiteSpace(b))
            .Take(12)
            .Select(b => b.Length > 180 ? b[..180] : b)
            .ToList();

        if (list.Count == 0)
        {
            throw new AppException(400, "Add at least one benefit point for the membership category.");
        }
        return list;
    }
}

public sealed record UpsertMembershipPlanRequest(
    [Required, MinLength(2), MaxLength(80)] string Name,
    [Required, MinLength(2), MaxLength(120)] string Tag,
    [Required, MinLength(4), MaxLength(500)] string Audience,
    [Required] List<string> Benefits,
    [MaxLength(80)] string? PriceLabel,
    [MaxLength(40)] string? IconName,
    bool Featured = false,
    int SortOrder = 0,
    bool Published = true
);

public sealed record MembershipPlanDto(
    string Id,
    string Name,
    string Tag,
    string Audience,
    List<string> Benefits,
    string? PriceLabel,
    string IconName,
    bool Featured,
    int SortOrder,
    bool Published,
    DateTime CreatedAt,
    DateTime UpdatedAt
)
{
    public static MembershipPlanDto FromEntity(MembershipPlan m) => new(
        m.Id,
        m.Name,
        m.Tag,
        m.Audience,
        m.Benefits,
        m.PriceLabel,
        m.IconName,
        m.Featured,
        m.SortOrder,
        m.Published,
        m.CreatedAt,
        m.UpdatedAt
    );
}

public static class ServiceItemConstants
{
    public const string DefaultCtaLabel = "Request this service";
    public const string DefaultCtaHref = "/contact?inquiry-type=Business%20services#contact-form";

    public static List<string> NormalizePoints(IEnumerable<string>? points)
    {
        return (points ?? Array.Empty<string>())
            .Select(p => p?.Trim() ?? string.Empty)
            .Where(p => !string.IsNullOrWhiteSpace(p))
            .Take(15)
            .Select(p => p.Length > 200 ? p[..200] : p)
            .ToList();
    }

    public static string NormalizeCtaHref(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return DefaultCtaHref;
        var trimmed = raw.Trim();
        if (trimmed.StartsWith('/') && !trimmed.StartsWith("//", StringComparison.Ordinal))
        {
            return trimmed;
        }
        if (Uri.TryCreate(trimmed, UriKind.Absolute, out var uri)
            && (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps))
        {
            return uri.ToString();
        }
        throw new AppException(400, "CTA link must be a relative path starting with / or a valid http(s) URL.");
    }
}

public sealed record UpsertServiceItemRequest(
    [Required, MinLength(2), MaxLength(120)] string Label,
    [MaxLength(200)] string? Title,
    [MaxLength(80)] string? Tag,
    [Required, MinLength(5), MaxLength(2000)] string Description,
    List<string>? Points,
    [MaxLength(80)] string? CtaLabel,
    [MaxLength(255)] string? CtaHref,
    int SortOrder = 0,
    bool Published = true
);

public sealed record ServiceItemDto(
    string Id,
    string Label,
    string Title,
    string? Tag,
    string Description,
    List<string> Points,
    string CtaLabel,
    string CtaHref,
    int SortOrder,
    bool Published,
    DateTime CreatedAt,
    DateTime UpdatedAt
)
{
    public static ServiceItemDto FromEntity(ServiceItem s) => new(
        s.Id,
        s.Label,
        s.Title,
        s.Tag,
        s.Description,
        s.Points,
        string.IsNullOrWhiteSpace(s.CtaLabel) ? ServiceItemConstants.DefaultCtaLabel : s.CtaLabel,
        string.IsNullOrWhiteSpace(s.CtaHref) ? ServiceItemConstants.DefaultCtaHref : s.CtaHref,
        s.SortOrder,
        s.Published,
        s.CreatedAt,
        s.UpdatedAt
    );
}

public sealed class UpsertInsightForm
{
    [Required, MinLength(3), MaxLength(240)]
    public string Title { get; set; } = string.Empty;

    [MaxLength(200)]
    public string? Slug { get; set; }

    [Required, MaxLength(40)]
    public string Category { get; set; } = "News";

    public string? Date { get; set; }

    [MaxLength(40)]
    public string? ImageKey { get; set; }

    [Required]
    public string Body { get; set; } = string.Empty;

    public bool Published { get; set; } = true;

    public bool RemoveImage { get; set; } = false;

    public IFormFile? Image { get; set; }
}

public static class InsightConstants
{
    public static readonly string[] Categories = ["News", "Analysis", "Research", "Press"];

    public static string[] ImageKeys => ContentConstants.ImageKeys;

    public static string? NormalizeCategory(string? category)
    {
        if (string.IsNullOrWhiteSpace(category)) return null;
        var trimmed = category.Trim();
        return Categories.FirstOrDefault(c => string.Equals(c, trimmed, StringComparison.OrdinalIgnoreCase));
    }

    public static string NormalizeImageKey(string? imageKey) => ContentConstants.NormalizeImageKey(imageKey);

    public static string NormalizeSlug(string? rawSlug, string title) => ContentConstants.NormalizeSlug(rawSlug, title);

    public static string ParseBodyToJson(string rawBody) => ContentConstants.ParseBodyToJson(rawBody, "article content");
}

public sealed record InsightArticleDto(
    string Id,
    string Slug,
    string Title,
    string Category,
    string Date,
    string ImageKey,
    bool HasUploadedImage,
    string? CoverImageUrl,
    JsonElement Body,
    bool Published,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    string? AuthorUserId = null,
    string? AuthorName = null
)
{
    public static InsightArticleDto FromEntity(InsightArticle a, bool adminRoute = false, bool portalRoute = false)
    {
        var hasUpload = !string.IsNullOrWhiteSpace(a.CoverImagePath);
        var coverUrl = hasUpload
            ? (adminRoute
                ? $"/api/v1/admin/insights/{a.Id}/image"
                : portalRoute
                    ? $"/api/v1/portal/insights/{a.Id}/image"
                    : $"/api/v1/public/insights/{a.Id}/image")
            : null;

        return new InsightArticleDto(
            a.Id,
            a.Slug,
            a.Title,
            a.Category,
            a.PublishedDate.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            a.ImageKey,
            hasUpload,
            coverUrl,
            JsonSerializer.Deserialize<JsonElement>(string.IsNullOrWhiteSpace(a.BodyJson) ? "[]" : a.BodyJson),
            a.Published,
            a.CreatedAt,
            a.UpdatedAt,
            a.AuthorUserId,
            a.AuthorName
        );
    }
}

public sealed class UpsertGalleryItemForm
{
    [Required, MinLength(2), MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required, MaxLength(60)]
    public string Category { get; set; } = "Events";

    [MaxLength(600)]
    public string? Caption { get; set; }

    [MaxLength(120)]
    public string? Location { get; set; }

    public string? TakenDate { get; set; }

    [MaxLength(40)]
    public string? ImageKey { get; set; }

    public int SortOrder { get; set; } = 0;
    public bool Published { get; set; } = true;
    public bool RemoveImage { get; set; } = false;
    public IFormFile? Image { get; set; }
}

public static class GalleryConstants
{
    public static readonly string[] Categories =
    [
        "Events", "Conferences", "Trade Missions", "Meetings", "Baku & Budapest"
    ];

    public static string? NormalizeCategory(string? category)
    {
        if (string.IsNullOrWhiteSpace(category)) return null;
        var trimmed = category.Trim();
        return Categories.FirstOrDefault(c => string.Equals(c, trimmed, StringComparison.OrdinalIgnoreCase));
    }
}

public sealed record GalleryItemDto(
    string Id,
    string Title,
    string Category,
    string? Caption,
    string? Location,
    string TakenDate,
    string ImageKey,
    bool HasUploadedImage,
    string? ImageUrl,
    int SortOrder,
    bool Published,
    DateTime CreatedAt,
    DateTime UpdatedAt
)
{
    public static GalleryItemDto FromEntity(GalleryItem g, bool adminRoute = false)
    {
        var hasUpload = !string.IsNullOrWhiteSpace(g.ImagePath);
        var imageUrl = hasUpload
            ? (adminRoute ? $"/api/v1/admin/gallery/{g.Id}/image" : $"/api/v1/public/gallery/{g.Id}/image")
            : null;

        return new GalleryItemDto(
            g.Id,
            g.Title,
            GalleryConstants.NormalizeCategory(g.Category) ?? "Events",
            g.Caption,
            g.Location,
            g.TakenDate.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            ContentConstants.NormalizeImageKey(g.ImageKey),
            hasUpload,
            imageUrl,
            g.SortOrder,
            g.Published,
            g.CreatedAt,
            g.UpdatedAt
        );
    }
}

public static class ContactSettingsConstants
{
    public const string DefaultId = "default";

    public static ContactSettings CreateDefault() => new()
    {
        Id = DefaultId,
        LeadText = "Write to the secretariat in Budapest about membership, services, investment, trade, events or partnerships. We reply on working days, in English, Hungarian or Azerbaijani.",
        Address = "Hieronica Kft. office address: Törökvész út 12/B, 2. em. 1. ajtó, H-1022",
        Phone = "+447577353212",
        Email = "contact@azchamber.hu",
        WorkingHours = "Monday–Friday",
        Languages = "English, Hungarian, Azerbaijani",
        MapQuery = "Törökvész út 12/B, 1022 Budapest, Hungary",
        MapZoom = 16,
    };
}

public sealed record UpdateContactSettingsRequest(
    [Required, MinLength(5), MaxLength(600)] string LeadText,
    [Required, MinLength(3), MaxLength(240)] string Address,
    [MaxLength(60)] string? Phone,
    [EmailAddress, MaxLength(160)] string? Email,
    [Required, MinLength(2), MaxLength(120)] string WorkingHours,
    [Required, MinLength(2), MaxLength(160)] string Languages,
    [MaxLength(240)] string? MapQuery,
    double? Latitude,
    double? Longitude,
    int MapZoom = 16
);

public sealed record ContactSettingsDto(
    string LeadText,
    string Address,
    string? Phone,
    string? Email,
    string WorkingHours,
    string Languages,
    string? MapQuery,
    double? Latitude,
    double? Longitude,
    int MapZoom,
    DateTime UpdatedAt
)
{
    public static ContactSettingsDto FromEntity(ContactSettings c) => new(
        c.LeadText,
        c.Address,
        c.Phone,
        c.Email,
        c.WorkingHours,
        c.Languages,
        c.MapQuery,
        c.Latitude,
        c.Longitude,
        c.MapZoom,
        c.UpdatedAt
    );
}

public static class TenderConstants
{
    public static readonly string[] RequestTypes =
    [
        "Tender", "RFP", "Partner Search", "Supplier Request", "Co-investment"
    ];

    public static readonly string[] Sectors =
    [
        "Energy & renewables",
        "Oil & gas services",
        "Agriculture & food",
        "Water management",
        "Pharmaceuticals & healthcare",
        "ICT",
        "Logistics & transport",
        "Construction & engineering",
        "Manufacturing & machinery",
        "Education",
        "Tourism",
        "Finance",
        "Professional services",
        "Other"
    ];

    public static readonly string[] Statuses = ["OPEN", "CLOSED"];

    private static readonly HashSet<string> StopWords = new(StringComparer.OrdinalIgnoreCase)
    {
        "and", "or", "the", "of", "for", "in", "with"
    };

    public static string? NormalizeRequestType(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return null;
        var trimmed = raw.Trim();
        return RequestTypes.FirstOrDefault(t => string.Equals(t, trimmed, StringComparison.OrdinalIgnoreCase));
    }

    public static string? NormalizeStatus(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return null;
        var upper = raw.Trim().ToUpperInvariant();
        return Statuses.Contains(upper) ? upper : null;
    }

    public static List<string> NormalizeSectors(IEnumerable<string>? sectors)
    {
        var list = (sectors ?? Array.Empty<string>())
            .Select(s => s?.Trim() ?? string.Empty)
            .Where(s => !string.IsNullOrWhiteSpace(s))
            .Select(s => Sectors.FirstOrDefault(std => string.Equals(std, s, StringComparison.OrdinalIgnoreCase)) ?? (s.Length > 80 ? s[..80] : s))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .Take(14)
            .ToList();

        if (list.Count == 0)
        {
            throw new AppException(400, "Select at least one target sector.");
        }
        return list;
    }

    public static bool SectorMatchesCompany(string? companySector, IEnumerable<string> targetSectors)
    {
        if (string.IsNullOrWhiteSpace(companySector)) return false;
        var normalizedCompany = companySector.Trim();
        var targets = targetSectors.Where(s => !string.IsNullOrWhiteSpace(s)).ToArray();
        if (targets.Length == 0) return false;

        foreach (var target in targets)
        {
            if (string.Equals(normalizedCompany, target.Trim(), StringComparison.OrdinalIgnoreCase))
            {
                return true;
            }
        }

        var companyTokens = ExtractSectorTokens(normalizedCompany);
        if (companyTokens.Count == 0) return false;

        foreach (var target in targets)
        {
            var targetTokens = ExtractSectorTokens(target);
            if (targetTokens.Overlaps(companyTokens))
            {
                return true;
            }
        }
        return false;
    }

    private static HashSet<string> ExtractSectorTokens(string value)
    {
        return Regex.Split(value.ToLowerInvariant(), @"[^a-z0-9]+")
            .Where(t => t.Length >= 2 && !StopWords.Contains(t))
            .ToHashSet(StringComparer.OrdinalIgnoreCase);
    }
}

public sealed record UpsertTenderRequest(
    [Required, MinLength(3), MaxLength(200)] string Title,
    [Required, MaxLength(60)] string RequestType,
    [Required] List<string> TargetSectors,
    [Required, MinLength(10), MaxLength(4000)] string Description,
    [MaxLength(120)] string? BudgetOrScale,
    string? Deadline,
    [Required, EmailAddress, MaxLength(160)] string ContactEmail
);

public sealed record UpdateTenderStatusRequest(
    [Required] string Status
);

public sealed record AdminModerateTenderRequest(
    string? Status = null,
    bool? Published = null
);

public sealed record MemberTenderDto(
    string Id,
    string AuthorUserId,
    string? CompanyId,
    string CompanyName,
    string Title,
    string RequestType,
    List<string> TargetSectors,
    string Description,
    string? BudgetOrScale,
    string? Deadline,
    string ContactEmail,
    string Status,
    int NotifiedCount,
    bool Published,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    bool MatchesMySector = false
)
{
    public static MemberTenderDto FromEntity(MemberTender t, bool matchesMySector = false) => new(
        t.Id,
        t.AuthorUserId,
        t.CompanyId,
        t.CompanyName,
        t.Title,
        t.RequestType,
        t.TargetSectors,
        t.Description,
        t.BudgetOrScale,
        t.Deadline?.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
        t.ContactEmail,
        t.Status,
        t.NotifiedCount,
        t.Published,
        t.CreatedAt,
        t.UpdatedAt,
        matchesMySector
    );
}

public sealed class UpsertOfferForm
{
    [Required, MinLength(3), MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required, MinLength(2), MaxLength(160)]
    public string ProductOrService { get; set; } = string.Empty;

    [Required, MinLength(2), MaxLength(80)]
    public string DiscountLabel { get; set; } = string.Empty;

    [MaxLength(60)]
    public string? PromoCode { get; set; }

    [Required, MinLength(10), MaxLength(2000)]
    public string Description { get; set; } = string.Empty;

    public string? ValidUntil { get; set; }

    [MaxLength(255)]
    public string? Website { get; set; }

    public bool RemoveImage { get; set; } = false;
    public IFormFile? Image { get; set; }
}

public sealed record AdminModerateOfferRequest(bool Published);

public sealed record MemberOfferDto(
    string Id,
    string AuthorUserId,
    string? CompanyId,
    string CompanyName,
    string Title,
    string ProductOrService,
    string DiscountLabel,
    string? PromoCode,
    string Description,
    string? ValidUntil,
    string? Website,
    bool HasImage,
    string? ImageUrl,
    bool Published,
    DateTime CreatedAt,
    DateTime UpdatedAt
)
{
    public static MemberOfferDto FromEntity(MemberOffer o, bool adminRoute = false)
    {
        var hasImage = !string.IsNullOrWhiteSpace(o.ImagePath);
        var imageUrl = hasImage
            ? (adminRoute ? $"/api/v1/admin/offers/{o.Id}/image" : $"/api/v1/portal/offers/{o.Id}/image")
            : null;

        return new MemberOfferDto(
            o.Id,
            o.AuthorUserId,
            o.CompanyId,
            o.CompanyName,
            o.Title,
            o.ProductOrService,
            o.DiscountLabel,
            o.PromoCode,
            o.Description,
            o.ValidUntil?.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            o.Website,
            hasImage,
            imageUrl,
            o.Published,
            o.CreatedAt,
            o.UpdatedAt
        );
    }
}

public static class MemberInquiryConstants
{
    public static readonly string[] Categories =
    [
        "Service Request",
        "Membership",
        "Introductions",
        "Events & Partnerships",
        "Technical Support",
        "Other"
    ];
}
