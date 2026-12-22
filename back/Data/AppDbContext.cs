using AzChamber.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace AzChamber.Api.Data;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Company> Companies => Set<Company>();
    public DbSet<FormSubmission> FormSubmissions => Set<FormSubmission>();
    public DbSet<NewsletterSubscriber> NewsletterSubscribers => Set<NewsletterSubscriber>();
    public DbSet<Event> Events => Set<Event>();
    public DbSet<FaqItem> FaqItems => Set<FaqItem>();
    public DbSet<PolicyDocument> PolicyDocuments => Set<PolicyDocument>();
    public DbSet<Partner> Partners => Set<Partner>();
    public DbSet<MembershipPlan> MembershipPlans => Set<MembershipPlan>();
    public DbSet<ServiceItem> ServiceItems => Set<ServiceItem>();
    public DbSet<InsightArticle> InsightArticles => Set<InsightArticle>();
    public DbSet<GalleryItem> GalleryItems => Set<GalleryItem>();
    public DbSet<ContactSettings> ContactSettings => Set<ContactSettings>();
    public DbSet<MemberTender> MemberTenders => Set<MemberTender>();
    public DbSet<MemberOffer> MemberOffers => Set<MemberOffer>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(e =>
        {
            e.HasIndex(u => u.Email).IsUnique();
            e.HasIndex(u => u.PasswordSetupTokenHash);
            e.Property(u => u.Role).HasConversion<string>().HasMaxLength(32);
            e.Property(u => u.Status).HasConversion<string>().HasMaxLength(32);
            e.HasOne(u => u.Company)
             .WithOne(c => c.User)
             .HasForeignKey<Company>(c => c.UserId)
             .IsRequired(false)
             .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<Company>(e =>
        {
            e.HasIndex(c => c.UserId).IsUnique();
            e.Property(c => c.MembershipTier).HasConversion<string>().HasMaxLength(32);
        });

        modelBuilder.Entity<FormSubmission>(e =>
        {
            e.HasIndex(s => s.UserId);
            e.Property(s => s.Category).HasConversion<string>().HasMaxLength(32);
            e.Property(s => s.Status).HasConversion<string>().HasMaxLength(32);
        });

        modelBuilder.Entity<NewsletterSubscriber>(e =>
        {
            e.HasIndex(n => n.Email).IsUnique();
        });

        modelBuilder.Entity<FaqItem>(e =>
        {
            e.HasIndex(f => new { f.PageKey, f.SortOrder });
        });

        modelBuilder.Entity<PolicyDocument>(e =>
        {
            e.HasIndex(d => new { d.SortOrder, d.CreatedAt });
        });

        modelBuilder.Entity<Partner>(e =>
        {
            e.HasIndex(p => new { p.SortOrder, p.Name });
        });

        modelBuilder.Entity<MembershipPlan>(e =>
        {
            e.HasIndex(m => new { m.SortOrder, m.CreatedAt });
        });

        modelBuilder.Entity<ServiceItem>(e =>
        {
            e.HasIndex(s => new { s.SortOrder, s.CreatedAt });
        });

        modelBuilder.Entity<InsightArticle>(e =>
        {
            e.HasIndex(a => a.Slug).IsUnique();
            e.HasIndex(a => a.AuthorUserId);
            e.HasIndex(a => new { a.PublishedDate, a.CreatedAt });
        });

        modelBuilder.Entity<Event>(e =>
        {
            e.HasIndex(ev => ev.Slug).IsUnique();
            e.HasIndex(ev => ev.AuthorUserId);
            e.HasIndex(ev => new { ev.EventDate, ev.CreatedAt });
        });

        modelBuilder.Entity<GalleryItem>(e =>
        {
            e.HasIndex(g => new { g.SortOrder, g.TakenDate, g.CreatedAt });
        });

        modelBuilder.Entity<MemberTender>(e =>
        {
            e.HasIndex(t => t.AuthorUserId);
            e.HasIndex(t => new { t.Published, t.CreatedAt });
        });

        modelBuilder.Entity<MemberOffer>(e =>
        {
            e.HasIndex(o => o.AuthorUserId);
            e.HasIndex(o => new { o.Published, o.CreatedAt });
        });
    }
}
