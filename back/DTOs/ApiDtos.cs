using System.ComponentModel.DataAnnotations;
using System.Text.Json;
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
    [Required] SubmissionStatus Status
);

public sealed record CompanyVerifyRequest(
    bool Verified,
    MembershipTier? MembershipTier
);

public sealed record CreateEventRequest(
    [Required, MinLength(2), MaxLength(200)] string Title,
    [Required, MinLength(2), MaxLength(80)] string Category,
    [Required, MinLength(5), MaxLength(1000)] string Summary,
    [MaxLength(160)] string? Location,
    string? EventDate
);

public sealed record SubmissionDto(
    string Id,
    SubmissionCategory Category,
    JsonElement Payload,
    List<string> FilePaths,
    SubmissionStatus Status,
    DateTime CreatedAt
)
{
    public static SubmissionDto FromEntity(FormSubmission s) => new(
        s.Id,
        s.Category,
        JsonSerializer.Deserialize<JsonElement>(string.IsNullOrWhiteSpace(s.PayloadJson) ? "{}" : s.PayloadJson),
        s.FilePaths,
        s.Status,
        s.CreatedAt
    );
}
