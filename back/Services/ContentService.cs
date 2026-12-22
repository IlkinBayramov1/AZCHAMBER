using AzChamber.Api.Data;
using AzChamber.Api.DTOs;
using AzChamber.Api.Middlewares;
using AzChamber.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace AzChamber.Api.Services;

public sealed class ContentService(AppDbContext db, FileStorageService storage)
{
    public async Task<Event> CreateEventAsync(
        UpsertEventForm form,
        string? authorUserId,
        string? authorName,
        CancellationToken ct)
    {
        var (eventType, startUtc, endUtc, timeRange, city, venue, imageKey, bodyJson, baseSlug) = ParseEventForm(form);
        var slug = await ResolveUniqueSlugAsync(
            baseSlug,
            enforceExplicit: !string.IsNullOrWhiteSpace(form.Slug),
            existsAsync: s => db.Events.AnyAsync(e => e.Slug == s, ct),
            conflictMessage: "An event with this slug already exists.");

        string? savedImage = null;
        if (form.Image is { Length: > 0 })
        {
            savedImage = await storage.SaveEventImageAsync(form.Image, ct);
        }

        var ev = new Event
        {
            Slug = slug,
            Title = form.Title.Trim(),
            Category = eventType,
            Summary = ContentConstants.ExtractSummary(bodyJson),
            Location = city.Length > 160 ? city[..160] : city,
            EventDate = startUtc,
            EndDate = endUtc,
            TimeRange = timeRange,
            City = city,
            Venue = venue,
            ImageKey = imageKey,
            CoverImagePath = savedImage,
            BodyJson = bodyJson,
            AuthorUserId = authorUserId,
            AuthorName = string.IsNullOrWhiteSpace(authorName) ? null : authorName.Trim(),
            Published = form.Published,
        };

        try
        {
            db.Events.Add(ev);
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            storage.DeleteEventImage(savedImage);
            throw;
        }

        return ev;
    }

    public async Task UpdateEventAsync(Event ev, UpsertEventForm form, CancellationToken ct)
    {
        var (eventType, startUtc, endUtc, timeRange, city, venue, imageKey, bodyJson, baseSlug) = ParseEventForm(form);
        var slug = await ResolveUniqueSlugAsync(
            baseSlug,
            enforceExplicit: !string.IsNullOrWhiteSpace(form.Slug),
            existsAsync: s => db.Events.AnyAsync(e => e.Slug == s && e.Id != ev.Id, ct),
            conflictMessage: "An event with this slug already exists.");

        string? newImage = null;
        string? oldImage = null;
        if (form.Image is { Length: > 0 })
        {
            newImage = await storage.SaveEventImageAsync(form.Image, ct);
            oldImage = ev.CoverImagePath;
            ev.CoverImagePath = newImage;
        }
        else if (form.RemoveImage && !string.IsNullOrWhiteSpace(ev.CoverImagePath))
        {
            oldImage = ev.CoverImagePath;
            ev.CoverImagePath = null;
        }

        ev.Slug = slug;
        ev.Title = form.Title.Trim();
        ev.Category = eventType;
        ev.Summary = ContentConstants.ExtractSummary(bodyJson);
        ev.Location = city.Length > 160 ? city[..160] : city;
        ev.EventDate = startUtc;
        ev.EndDate = endUtc;
        ev.TimeRange = timeRange;
        ev.City = city;
        ev.Venue = venue;
        ev.ImageKey = imageKey;
        ev.BodyJson = bodyJson;
        ev.Published = form.Published;
        ev.UpdatedAt = DateTime.UtcNow;

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            storage.DeleteEventImage(newImage);
            throw;
        }

        storage.DeleteEventImage(oldImage);
    }

    public async Task DeleteEventAsync(Event ev, CancellationToken ct)
    {
        var oldImage = ev.CoverImagePath;
        db.Events.Remove(ev);
        await db.SaveChangesAsync(ct);
        storage.DeleteEventImage(oldImage);
    }

    public async Task<InsightArticle> CreateInsightAsync(
        UpsertInsightForm form,
        string? authorUserId,
        string? authorName,
        CancellationToken ct)
    {
        var category = InsightConstants.NormalizeCategory(form.Category)
            ?? throw new AppException(400, "Invalid article category.");
        var imageKey = InsightConstants.NormalizeImageKey(form.ImageKey);
        var publishedDate = PartnerConstants.ParseSignedDate(form.Date)
            ?? DateTime.SpecifyKind(DateTime.UtcNow.Date, DateTimeKind.Utc);
        var bodyJson = InsightConstants.ParseBodyToJson(form.Body);

        var baseSlug = InsightConstants.NormalizeSlug(form.Slug, form.Title);
        var slug = await ResolveUniqueSlugAsync(
            baseSlug,
            enforceExplicit: !string.IsNullOrWhiteSpace(form.Slug),
            existsAsync: s => db.InsightArticles.AnyAsync(a => a.Slug == s, ct),
            conflictMessage: "An article with this slug already exists.");

        string? savedImage = null;
        if (form.Image is { Length: > 0 })
        {
            savedImage = await storage.SaveInsightImageAsync(form.Image, ct);
        }

        var item = new InsightArticle
        {
            Slug = slug,
            Title = form.Title.Trim(),
            Category = category,
            PublishedDate = publishedDate,
            ImageKey = imageKey,
            CoverImagePath = savedImage,
            BodyJson = bodyJson,
            AuthorUserId = authorUserId,
            AuthorName = string.IsNullOrWhiteSpace(authorName) ? null : authorName.Trim(),
            Published = form.Published,
        };

        try
        {
            db.InsightArticles.Add(item);
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            storage.DeleteInsightImage(savedImage);
            throw;
        }

        return item;
    }

    public async Task UpdateInsightAsync(InsightArticle item, UpsertInsightForm form, CancellationToken ct)
    {
        var category = InsightConstants.NormalizeCategory(form.Category)
            ?? throw new AppException(400, "Invalid article category.");
        var imageKey = InsightConstants.NormalizeImageKey(form.ImageKey);
        var publishedDate = PartnerConstants.ParseSignedDate(form.Date) ?? item.PublishedDate;
        var bodyJson = InsightConstants.ParseBodyToJson(form.Body);
        var baseSlug = InsightConstants.NormalizeSlug(form.Slug, form.Title);

        var slug = await ResolveUniqueSlugAsync(
            baseSlug,
            enforceExplicit: !string.IsNullOrWhiteSpace(form.Slug),
            existsAsync: s => db.InsightArticles.AnyAsync(a => a.Slug == s && a.Id != item.Id, ct),
            conflictMessage: "An article with this slug already exists.");

        string? newImage = null;
        string? oldImage = null;
        if (form.Image is { Length: > 0 })
        {
            newImage = await storage.SaveInsightImageAsync(form.Image, ct);
            oldImage = item.CoverImagePath;
            item.CoverImagePath = newImage;
        }
        else if (form.RemoveImage && !string.IsNullOrWhiteSpace(item.CoverImagePath))
        {
            oldImage = item.CoverImagePath;
            item.CoverImagePath = null;
        }

        item.Slug = slug;
        item.Title = form.Title.Trim();
        item.Category = category;
        item.PublishedDate = publishedDate;
        item.ImageKey = imageKey;
        item.BodyJson = bodyJson;
        item.Published = form.Published;
        item.UpdatedAt = DateTime.UtcNow;

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            storage.DeleteInsightImage(newImage);
            throw;
        }

        storage.DeleteInsightImage(oldImage);
    }

    public async Task DeleteInsightAsync(InsightArticle item, CancellationToken ct)
    {
        var oldImage = item.CoverImagePath;
        db.InsightArticles.Remove(item);
        await db.SaveChangesAsync(ct);
        storage.DeleteInsightImage(oldImage);
    }

    private static (string EventType, DateTime StartUtc, DateTime? EndUtc, string TimeRange, string City, string? Venue, string ImageKey, string BodyJson, string BaseSlug)
        ParseEventForm(UpsertEventForm form)
    {
        var eventType = EventConstants.NormalizeType(form.Type)
            ?? throw new AppException(400, "Invalid event type.");
        var startUtc = PartnerConstants.ParseSignedDate(form.Date)
            ?? throw new AppException(400, "Please provide a valid event start date.");
        var endUtc = PartnerConstants.ParseSignedDate(form.End);
        if (endUtc is not null && endUtc < startUtc)
        {
            throw new AppException(400, "Event end date cannot be earlier than start date.");
        }

        var timeRange = EventConstants.NormalizeTimeRange(form.Time);
        var city = form.City.Trim();
        var venue = string.IsNullOrWhiteSpace(form.Venue) ? null : form.Venue.Trim();
        var imageKey = ContentConstants.NormalizeImageKey(form.ImageKey);
        var bodyJson = ContentConstants.ParseBodyToJson(form.Body, "event description");
        var baseSlug = ContentConstants.NormalizeSlug(form.Slug, form.Title);
        return (eventType, startUtc, endUtc, timeRange, city, venue, imageKey, bodyJson, baseSlug);
    }

    private static async Task<string> ResolveUniqueSlugAsync(
        string baseSlug,
        bool enforceExplicit,
        Func<string, Task<bool>> existsAsync,
        string conflictMessage)
    {
        var slug = baseSlug;
        if (enforceExplicit)
        {
            if (await existsAsync(slug))
            {
                throw new AppException(409, conflictMessage);
            }
            return slug;
        }

        var suffix = 2;
        while (await existsAsync(slug))
        {
            slug = $"{baseSlug}-{suffix++}";
        }
        return slug;
    }
}
