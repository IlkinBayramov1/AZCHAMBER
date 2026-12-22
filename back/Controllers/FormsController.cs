using System.Text.Json;
using System.Text.Json.Nodes;
using AzChamber.Api.Data;
using AzChamber.Api.DTOs;
using AzChamber.Api.Middlewares;
using AzChamber.Api.Models;
using AzChamber.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;

namespace AzChamber.Api.Controllers;

[ApiController]
[Route("api/v1/forms")]
public sealed class FormsController(AppDbContext db, FileStorageService storage) : ControllerBase
{
    private static readonly Dictionary<string, SubmissionCategory> CategoryMap = new(StringComparer.OrdinalIgnoreCase)
    {
        ["membership"] = SubmissionCategory.MEMBERSHIP,
        ["service"] = SubmissionCategory.SERVICE,
        ["contact"] = SubmissionCategory.CONTACT,
        ["country-partner"] = SubmissionCategory.COUNTRY_PARTNER,
        ["general"] = SubmissionCategory.GENERAL,
    };

    [HttpPost("submit")]
    [EnableRateLimiting("form")]
    [RequestSizeLimit(30 * 1024 * 1024)]
    public async Task<IActionResult> Submit(CancellationToken ct)
    {
        string? rawCategory;
        string payloadJson;
        var filePaths = new List<string>();

        if (Request.HasFormContentType)
        {
            var form = await Request.ReadFormAsync(ct);
            rawCategory = form["category"].FirstOrDefault();
            var rawPayload = form["payload"].FirstOrDefault();

            if (string.IsNullOrWhiteSpace(rawPayload))
            {
                throw new AppException(400, "Form payload is required.");
            }

            try
            {
                using var doc = JsonDocument.Parse(rawPayload);
                if (doc.RootElement.ValueKind != JsonValueKind.Object)
                {
                    throw new AppException(400, "Form payload must be a JSON object.");
                }
                payloadJson = doc.RootElement.GetRawText();
            }
            catch (JsonException)
            {
                throw new AppException(400, "Invalid form payload.");
            }

            filePaths = await storage.SaveFilesAsync(form.Files, ct);
            var fileRoles = form["fileRoles"].ToArray();
            if (filePaths.Count > 0 && fileRoles.Length == filePaths.Count)
            {
                var payloadObj = JsonNode.Parse(payloadJson)?.AsObject() ?? new JsonObject();
                var roleMap = new JsonObject();
                for (var i = 0; i < filePaths.Count; i++)
                {
                    var role = fileRoles[i]?.Trim();
                    if (!string.IsNullOrWhiteSpace(role))
                    {
                        roleMap[role] = filePaths[i];
                    }
                }
                payloadObj["_fileRoles"] = roleMap;
                payloadJson = payloadObj.ToJsonString();
            }
        }
        else
        {
            JsonFormSubmitRequest? body;
            try
            {
                body = await JsonSerializer.DeserializeAsync<JsonFormSubmitRequest>(
                    Request.Body,
                    new JsonSerializerOptions { PropertyNameCaseInsensitive = true },
                    ct
                );
            }
            catch (JsonException)
            {
                throw new AppException(400, "Invalid JSON payload.");
            }

            if (body is null || body.Payload.ValueKind != JsonValueKind.Object)
            {
                throw new AppException(400, "Form payload is required.");
            }

            rawCategory = body.Category;
            payloadJson = body.Payload.GetRawText();
        }

        var category = CategoryMap.GetValueOrDefault(rawCategory?.Trim() ?? "general", SubmissionCategory.GENERAL);

        if (category == SubmissionCategory.CONTACT)
        {
            ValidateContactPayload(payloadJson);
        }
        else if (category == SubmissionCategory.MEMBERSHIP)
        {
            ValidateMembershipPayload(payloadJson);
        }

        var record = new FormSubmission
        {
            Category = category,
            PayloadJson = payloadJson,
            FilePaths = filePaths,
        };

        db.FormSubmissions.Add(record);
        await db.SaveChangesAsync(ct);

        return StatusCode(201, new
        {
            ok = true,
            id = record.Id,
            message = "Your submission has been received. Our team will follow up shortly.",
        });
    }

    [HttpPost("newsletter")]
    [EnableRateLimiting("form")]
    public async Task<IActionResult> Newsletter([FromBody] NewsletterRequest req, CancellationToken ct)
    {
        var email = req.Email.Trim().ToLowerInvariant();
        var existing = await db.NewsletterSubscribers.FirstOrDefaultAsync(n => n.Email == email, ct);

        if (existing is null)
        {
            db.NewsletterSubscribers.Add(new NewsletterSubscriber { Email = email, Interests = req.Interests });
        }
        else
        {
            existing.Interests = req.Interests;
        }

        await db.SaveChangesAsync(ct);
        return StatusCode(201, new { ok = true, message = "Subscribed to AZCHAM business updates." });
    }

    private static void ValidateContactPayload(string payloadJson)
    {
        using var doc = JsonDocument.Parse(payloadJson);
        if (doc.RootElement.ValueKind != JsonValueKind.Object)
        {
            throw new AppException(400, "Invalid contact submission.");
        }

        string? email = null;
        string? message = null;
        foreach (var prop in doc.RootElement.EnumerateObject())
        {
            if (prop.Name.Contains("email", StringComparison.OrdinalIgnoreCase) && prop.Value.ValueKind == JsonValueKind.String)
            {
                email = prop.Value.GetString()?.Trim();
            }
            else if (prop.Name.Contains("message", StringComparison.OrdinalIgnoreCase) && prop.Value.ValueKind == JsonValueKind.String)
            {
                message = prop.Value.GetString()?.Trim();
            }
        }

        if (string.IsNullOrWhiteSpace(email) || !email.Contains('@'))
        {
            throw new AppException(400, "Please provide a valid email address.");
        }
        if (string.IsNullOrWhiteSpace(message))
        {
            throw new AppException(400, "Please enter your message.");
        }
    }

    private static void ValidateMembershipPayload(string payloadJson)
    {
        using var doc = JsonDocument.Parse(payloadJson);
        if (doc.RootElement.ValueKind != JsonValueKind.Object)
        {
            throw new AppException(400, "Invalid membership application payload.");
        }

        string? companyName = null;
        string? email = null;
        foreach (var prop in doc.RootElement.EnumerateObject())
        {
            if (prop.Value.ValueKind != JsonValueKind.String) continue;
            var val = prop.Value.GetString()?.Trim();
            if (string.IsNullOrWhiteSpace(val)) continue;

            if (string.Equals(prop.Name, "Company name", StringComparison.OrdinalIgnoreCase)
                || prop.Name.Contains("organisation name", StringComparison.OrdinalIgnoreCase))
            {
                companyName = val;
            }
            if (email is null && prop.Name.Contains("email", StringComparison.OrdinalIgnoreCase) && val.Contains('@'))
            {
                email = val;
            }
        }

        if (string.IsNullOrWhiteSpace(companyName))
        {
            throw new AppException(400, "Company name is required for membership applications.");
        }
        if (string.IsNullOrWhiteSpace(email))
        {
            throw new AppException(400, "A valid company or contact email address is required.");
        }
    }
}
