using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace AzChamber.Api.Models;

public enum UserRole { MEMBER, ADMIN, COUNTRY_ADMIN }
public enum UserStatus { PENDING, ACTIVE, SUSPENDED }
public enum MembershipTier { INDIVIDUAL, SME, CORPORATE, INTERNATIONAL, INSTITUTIONAL }
public enum SubmissionCategory { MEMBERSHIP, SERVICE, CONTACT, COUNTRY_PARTNER, GENERAL }
public enum SubmissionStatus { NEW, IN_REVIEW, APPROVED, REJECTED }

public sealed class User
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required, MaxLength(255)]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string PasswordHash { get; set; } = string.Empty;

    public UserRole Role { get; set; } = UserRole.MEMBER;
    public UserStatus Status { get; set; } = UserStatus.ACTIVE;

    public Company? Company { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public sealed class Company
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required]
    public string UserId { get; set; } = string.Empty;
    public User? User { get; set; }

    [Required, MaxLength(160)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(120)]
    public string? Sector { get; set; }

    [MaxLength(80)]
    public string Country { get; set; } = "Hungary";

    [MaxLength(255)]
    public string? Website { get; set; }

    public string? Description { get; set; }

    public MembershipTier MembershipTier { get; set; } = MembershipTier.SME;
    public bool Verified { get; set; } = false;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public sealed class FormSubmission
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    public SubmissionCategory Category { get; set; } = SubmissionCategory.GENERAL;

    [Column(TypeName = "jsonb")]
    public string PayloadJson { get; set; } = "{}";

    [Column(TypeName = "text[]")]
    public List<string> FilePaths { get; set; } = new();

    public SubmissionStatus Status { get; set; } = SubmissionStatus.NEW;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public sealed class NewsletterSubscriber
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required, MaxLength(255)]
    public string Email { get; set; } = string.Empty;

    [MaxLength(300)]
    public string? Interests { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public sealed class Event
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required, MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required, MaxLength(80)]
    public string Category { get; set; } = string.Empty;

    [Required, MaxLength(1000)]
    public string Summary { get; set; } = string.Empty;

    [MaxLength(160)]
    public string? Location { get; set; }

    public DateTime? EventDate { get; set; }
    public bool Published { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
