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

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(e =>
        {
            e.HasIndex(u => u.Email).IsUnique();
            e.Property(u => u.Role).HasConversion<string>().HasMaxLength(32);
            e.Property(u => u.Status).HasConversion<string>().HasMaxLength(32);
            e.HasOne(u => u.Company)
             .WithOne(c => c.User)
             .HasForeignKey<Company>(c => c.UserId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Company>(e =>
        {
            e.HasIndex(c => c.UserId).IsUnique();
            e.Property(c => c.MembershipTier).HasConversion<string>().HasMaxLength(32);
        });

        modelBuilder.Entity<FormSubmission>(e =>
        {
            e.Property(s => s.Category).HasConversion<string>().HasMaxLength(32);
            e.Property(s => s.Status).HasConversion<string>().HasMaxLength(32);
        });

        modelBuilder.Entity<NewsletterSubscriber>(e =>
        {
            e.HasIndex(n => n.Email).IsUnique();
        });
    }
}
