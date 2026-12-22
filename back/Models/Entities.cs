using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace AzChamber.Api.Models;

public enum UserRole { MEMBER, ADMIN, COUNTRY_ADMIN }
public enum UserStatus { PENDING, ACTIVE, SUSPENDED }
public enum MembershipTier { INDIVIDUAL, SME, CORPORATE, INTERNATIONAL, INSTITUTIONAL }
public enum SubmissionCategory { MEMBERSHIP, SERVICE, CONTACT, COUNTRY_PARTNER, MEMBER_INQUIRY, GENERAL }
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

    [MaxLength(128)]
    public string? PasswordSetupTokenHash { get; set; }

    public DateTime? PasswordSetupExpiresAt { get; set; }

    public Company? Company { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public sealed class Company
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    public string? UserId { get; set; }
    public User? User { get; set; }

    [Required, MaxLength(160)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(120)]
    public string? Sector { get; set; }

    [MaxLength(80)]
    public string Country { get; set; } = "Hungary";

    [MaxLength(100)]
    public string? City { get; set; }

    [MaxLength(255)]
    public string? Website { get; set; }

    public string? Description { get; set; }

    [MaxLength(260)]
    public string? LogoPath { get; set; }

    [MaxLength(260)]
    public string? StaticLogoUrl { get; set; }

    public int MemberSince { get; set; } = DateTime.UtcNow.Year;
    public MembershipTier MembershipTier { get; set; } = MembershipTier.SME;
    public bool Verified { get; set; } = false;
    public bool Published { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public sealed class FormSubmission
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [MaxLength(64)]
    public string? UserId { get; set; }

    public SubmissionCategory Category { get; set; } = SubmissionCategory.GENERAL;

    [Column(TypeName = "jsonb")]
    public string PayloadJson { get; set; } = "{}";

    [Column(TypeName = "text[]")]
    public List<string> FilePaths { get; set; } = new();

    public SubmissionStatus Status { get; set; } = SubmissionStatus.NEW;

    [MaxLength(2000)]
    public string? AdminNote { get; set; }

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
    public string Slug { get; set; } = string.Empty;

    [Required, MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required, MaxLength(80)]
    public string Category { get; set; } = "Forum";

    [MaxLength(1000)]
    public string Summary { get; set; } = string.Empty;

    [MaxLength(160)]
    public string? Location { get; set; }

    public DateTime? EventDate { get; set; }
    public DateTime? EndDate { get; set; }

    [Required, MaxLength(40)]
    public string TimeRange { get; set; } = "10:00–12:00";

    [Required, MaxLength(100)]
    public string City { get; set; } = "Budapest";

    [MaxLength(200)]
    public string? Venue { get; set; }

    [Required, MaxLength(40)]
    public string ImageKey { get; set; } = "conference";

    [MaxLength(260)]
    public string? CoverImagePath { get; set; }

    [Column(TypeName = "jsonb")]
    public string BodyJson { get; set; } = "[]";

    [MaxLength(64)]
    public string? AuthorUserId { get; set; }

    [MaxLength(160)]
    public string? AuthorName { get; set; }

    public bool Published { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public sealed class FaqItem
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required, MaxLength(64)]
    public string PageKey { get; set; } = "home";

    [Required, MaxLength(500)]
    public string Question { get; set; } = string.Empty;

    [Required, MaxLength(4000)]
    public string Answer { get; set; } = string.Empty;

    public int SortOrder { get; set; } = 0;
    public bool Published { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public sealed class PolicyDocument
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required, MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required, MaxLength(64)]
    public string Category { get; set; } = "Policy";

    [MaxLength(260)]
    public string? FilePath { get; set; }

    [MaxLength(260)]
    public string? StaticUrl { get; set; }

    public long FileSizeBytes { get; set; } = 0;
    public int SortOrder { get; set; } = 0;
    public bool Published { get; set; } = true;
    public bool ShowInFooter { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public sealed class Partner
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(80)]
    public string Category { get; set; } = "Corporate partner";

    [Required, MaxLength(80)]
    public string Country { get; set; } = "Hungary";

    [MaxLength(80)]
    public string? AgreementType { get; set; }

    public DateTime? SignedDate { get; set; }

    [MaxLength(255)]
    public string? Website { get; set; }

    [MaxLength(600)]
    public string? Description { get; set; }

    [MaxLength(260)]
    public string? LogoPath { get; set; }

    public int SortOrder { get; set; } = 0;
    public bool Published { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public sealed class MembershipPlan
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required, MaxLength(80)]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(120)]
    public string Tag { get; set; } = string.Empty;

    [Required, MaxLength(500)]
    public string Audience { get; set; } = string.Empty;

    [Column(TypeName = "text[]")]
    public List<string> Benefits { get; set; } = new();

    [MaxLength(80)]
    public string? PriceLabel { get; set; }

    [Required, MaxLength(40)]
    public string IconName { get; set; } = "briefcase";

    public bool Featured { get; set; } = false;
    public int SortOrder { get; set; } = 0;
    public bool Published { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public sealed class ServiceItem
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required, MaxLength(120)]
    public string Label { get; set; } = string.Empty;

    [Required, MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [MaxLength(80)]
    public string? Tag { get; set; }

    [Required, MaxLength(2000)]
    public string Description { get; set; } = string.Empty;

    [Column(TypeName = "text[]")]
    public List<string> Points { get; set; } = new();

    [MaxLength(80)]
    public string? CtaLabel { get; set; }

    [MaxLength(255)]
    public string? CtaHref { get; set; }

    public int SortOrder { get; set; } = 0;
    public bool Published { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public sealed class InsightArticle
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required, MaxLength(200)]
    public string Slug { get; set; } = string.Empty;

    [Required, MaxLength(240)]
    public string Title { get; set; } = string.Empty;

    [Required, MaxLength(40)]
    public string Category { get; set; } = "News";

    public DateTime PublishedDate { get; set; } = DateTime.UtcNow.Date;

    [Required, MaxLength(40)]
    public string ImageKey { get; set; } = "conference";

    [MaxLength(260)]
    public string? CoverImagePath { get; set; }

    [Column(TypeName = "jsonb")]
    public string BodyJson { get; set; } = "[]";

    [MaxLength(64)]
    public string? AuthorUserId { get; set; }

    [MaxLength(160)]
    public string? AuthorName { get; set; }

    public bool Published { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public sealed class GalleryItem
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required, MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required, MaxLength(60)]
    public string Category { get; set; } = "Events";

    [MaxLength(600)]
    public string? Caption { get; set; }

    [MaxLength(120)]
    public string? Location { get; set; }

    public DateTime TakenDate { get; set; } = DateTime.UtcNow.Date;

    [Required, MaxLength(40)]
    public string ImageKey { get; set; } = "conference";

    [MaxLength(260)]
    public string? ImagePath { get; set; }

    public int SortOrder { get; set; } = 0;
    public bool Published { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public sealed class ContactSettings
{
    [Key, MaxLength(40)]
    public string Id { get; set; } = "default";

    [Required, MaxLength(600)]
    public string LeadText { get; set; } = string.Empty;

    [Required, MaxLength(240)]
    public string Address { get; set; } = string.Empty;

    [MaxLength(60)]
    public string? Phone { get; set; }

    [MaxLength(160)]
    public string? Email { get; set; }

    [Required, MaxLength(120)]
    public string WorkingHours { get; set; } = string.Empty;

    [Required, MaxLength(160)]
    public string Languages { get; set; } = string.Empty;

    [MaxLength(240)]
    public string? MapQuery { get; set; }

    public double? Latitude { get; set; }
    public double? Longitude { get; set; }
    public int MapZoom { get; set; } = 16;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public sealed class MemberTender
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required, MaxLength(64)]
    public string AuthorUserId { get; set; } = string.Empty;

    [MaxLength(64)]
    public string? CompanyId { get; set; }

    [Required, MaxLength(160)]
    public string CompanyName { get; set; } = string.Empty;

    [Required, MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required, MaxLength(60)]
    public string RequestType { get; set; } = "Tender";

    [Column(TypeName = "text[]")]
    public List<string> TargetSectors { get; set; } = new();

    [Required, MaxLength(4000)]
    public string Description { get; set; } = string.Empty;

    [MaxLength(120)]
    public string? BudgetOrScale { get; set; }

    public DateTime? Deadline { get; set; }

    [Required, MaxLength(160)]
    public string ContactEmail { get; set; } = string.Empty;

    [Required, MaxLength(24)]
    public string Status { get; set; } = "OPEN";

    public int NotifiedCount { get; set; } = 0;

    public bool Published { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public sealed class MemberOffer
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required, MaxLength(64)]
    public string AuthorUserId { get; set; } = string.Empty;

    [MaxLength(64)]
    public string? CompanyId { get; set; }

    [Required, MaxLength(160)]
    public string CompanyName { get; set; } = string.Empty;

    [Required, MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required, MaxLength(160)]
    public string ProductOrService { get; set; } = string.Empty;

    [Required, MaxLength(80)]
    public string DiscountLabel { get; set; } = string.Empty;

    [MaxLength(60)]
    public string? PromoCode { get; set; }

    [Required, MaxLength(2000)]
    public string Description { get; set; } = string.Empty;

    public DateTime? ValidUntil { get; set; }

    [MaxLength(255)]
    public string? Website { get; set; }

    [MaxLength(260)]
    public string? ImagePath { get; set; }

    public bool Published { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
