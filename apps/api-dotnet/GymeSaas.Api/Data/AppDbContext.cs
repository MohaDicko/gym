using GymeSaas.Api.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace GymeSaas.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Tenant> Tenants => Set<Tenant>();
    public DbSet<User> Users => Set<User>();
    public DbSet<Gym> Gyms => Set<Gym>();
    public DbSet<Membership> Memberships => Set<Membership>();
    public DbSet<GymClass> Classes => Set<GymClass>();
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<CheckIn> CheckIns => Set<CheckIn>();
    public DbSet<TenantSubscriptionPayment> TenantSubscriptionPayments => Set<TenantSubscriptionPayment>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Tenant>(entity =>
        {
            entity.ToTable("Tenant");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.SaasStatus);
            entity.HasIndex(e => e.SubscriptionEndDate);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.Name).HasColumnName("name").IsRequired();
            entity.Property(e => e.City).HasColumnName("city");
            entity.Property(e => e.ContactPhone).HasColumnName("contactPhone");
            entity.Property(e => e.SaasPlan).HasColumnName("saasPlan").HasDefaultValue("PRO").IsRequired();
            entity.Property(e => e.SaasStatus).HasColumnName("saasStatus").HasDefaultValue("TRIAL").IsRequired();
            entity.Property(e => e.MonthlyFeeXof).HasColumnName("monthlyFeeXof").HasDefaultValue(30000L);
            entity.Property(e => e.TrialEndsAt).HasColumnName("trialEndsAt");
            entity.Property(e => e.SubscriptionEndDate).HasColumnName("subscriptionEndDate");
            entity.Property(e => e.LastPaymentAt).HasColumnName("lastPaymentAt");
            entity.Property(e => e.CreatedAt).HasColumnName("createdAt");
        });

        modelBuilder.Entity<User>(entity =>
        {
            entity.ToTable("User");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Email).IsUnique();
            entity.HasIndex(e => e.StripeCustomerId);
            entity.HasIndex(e => e.TenantId);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.Email).HasColumnName("email").IsRequired();
            entity.Property(e => e.Password).HasColumnName("password").IsRequired();
            entity.Property(e => e.FirstName).HasColumnName("firstName");
            entity.Property(e => e.LastName).HasColumnName("lastName");
            entity.Property(e => e.Phone).HasColumnName("phone");
            entity.Property(e => e.Role).HasColumnName("role").HasDefaultValue("MEMBER").IsRequired();
            entity.Property(e => e.TenantId).HasColumnName("tenantId").IsRequired();
            entity.Property(e => e.CreatedAt).HasColumnName("createdAt");
            entity.Property(e => e.StripeCustomerId).HasColumnName("stripeCustomerId");

            entity.HasOne(e => e.Tenant)
                  .WithMany(t => t.Users)
                  .HasForeignKey(e => e.TenantId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Gym>(entity =>
        {
            entity.ToTable("Gym");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.TenantId);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.Name).HasColumnName("name").IsRequired();
            entity.Property(e => e.Address).HasColumnName("address");
            entity.Property(e => e.Phone).HasColumnName("phone");
            entity.Property(e => e.Latitude).HasColumnName("latitude");
            entity.Property(e => e.Longitude).HasColumnName("longitude");
            entity.Property(e => e.TenantId).HasColumnName("tenantId").IsRequired();
            entity.Property(e => e.CreatedAt).HasColumnName("createdAt");
            entity.Property(e => e.UpdatedAt).HasColumnName("updatedAt");

            entity.HasOne(e => e.Tenant)
                  .WithMany(t => t.Gyms)
                  .HasForeignKey(e => e.TenantId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Membership>(entity =>
        {
            entity.ToTable("Membership");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.UserId);
            entity.HasIndex(e => e.EndDate);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.UserId).HasColumnName("userId").IsRequired();
            entity.Property(e => e.Plan).HasColumnName("plan").HasDefaultValue("BASIC").IsRequired();
            entity.Property(e => e.Status).HasColumnName("status").HasDefaultValue("ACTIVE").IsRequired();
            entity.Property(e => e.StartDate).HasColumnName("startDate");
            entity.Property(e => e.EndDate).HasColumnName("endDate");
            entity.Property(e => e.FrozenUntil).HasColumnName("frozenUntil");
            entity.Property(e => e.IsActive).HasColumnName("isActive").HasDefaultValue(true);
            entity.Property(e => e.CreatedAt).HasColumnName("createdAt");

            entity.HasOne(e => e.User)
                  .WithMany(u => u.Memberships)
                  .HasForeignKey(e => e.UserId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<GymClass>(entity =>
        {
            entity.ToTable("Class");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => new { e.TenantId, e.Schedule });
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.Name).HasColumnName("name").IsRequired();
            entity.Property(e => e.Description).HasColumnName("description");
            entity.Property(e => e.Schedule).HasColumnName("schedule");
            entity.Property(e => e.Capacity).HasColumnName("capacity");
            entity.Property(e => e.TenantId).HasColumnName("tenantId").IsRequired();
            entity.Property(e => e.GymId).HasColumnName("gymId");
            entity.Property(e => e.CreatedAt).HasColumnName("createdAt");

            entity.HasOne(e => e.Tenant)
                  .WithMany(t => t.Classes)
                  .HasForeignKey(e => e.TenantId)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.Gym)
                  .WithMany()
                  .HasForeignKey(e => e.GymId)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<Booking>(entity =>
        {
            entity.ToTable("Booking");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => new { e.ClassId, e.UserId }).IsUnique();
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.ClassId).HasColumnName("classId").IsRequired();
            entity.Property(e => e.UserId).HasColumnName("userId").IsRequired();
            entity.Property(e => e.Status).HasColumnName("status").HasDefaultValue("CONFIRMED").IsRequired();
            entity.Property(e => e.CreatedAt).HasColumnName("createdAt");

            entity.HasOne(e => e.Class)
                  .WithMany(c => c.Bookings)
                  .HasForeignKey(e => e.ClassId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.User)
                  .WithMany(u => u.Bookings)
                  .HasForeignKey(e => e.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Payment>(entity =>
        {
            entity.ToTable("Payment");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => new { e.TenantId, e.CreatedAt });
            entity.HasIndex(e => e.TransactionRef).IsUnique();
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.TenantId).HasColumnName("tenantId").IsRequired();
            entity.Property(e => e.UserId).HasColumnName("userId").IsRequired();
            entity.Property(e => e.MembershipId).HasColumnName("membershipId");
            entity.Property(e => e.RecordedByUserId).HasColumnName("recordedByUserId");
            entity.Property(e => e.AmountXof).HasColumnName("amountXof");
            entity.Property(e => e.Currency).HasColumnName("currency").HasDefaultValue("XOF").IsRequired();
            entity.Property(e => e.Provider).HasColumnName("provider").HasDefaultValue("CASH").IsRequired();
            entity.Property(e => e.PhoneNumber).HasColumnName("phoneNumber");
            entity.Property(e => e.TransactionRef).HasColumnName("transactionRef").IsRequired();
            entity.Property(e => e.DurationMonths).HasColumnName("durationMonths").HasDefaultValue(1);
            entity.Property(e => e.Status).HasColumnName("status").HasDefaultValue("PAID").IsRequired();
            entity.Property(e => e.CreatedAt).HasColumnName("createdAt");

            entity.HasOne(e => e.User)
                  .WithMany()
                  .HasForeignKey(e => e.UserId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<CheckIn>(entity =>
        {
            entity.ToTable("CheckIn");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => new { e.TenantId, e.ScannedAt });
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.TenantId).HasColumnName("tenantId").IsRequired();
            entity.Property(e => e.GymId).HasColumnName("gymId");
            entity.Property(e => e.UserId).HasColumnName("userId").IsRequired();
            entity.Property(e => e.CheckedInByUserId).HasColumnName("checkedInByUserId");
            entity.Property(e => e.Status).HasColumnName("status").HasDefaultValue("GRANTED").IsRequired();
            entity.Property(e => e.Reason).HasColumnName("reason");
            entity.Property(e => e.ScannedAt).HasColumnName("scannedAt");

            entity.HasOne(e => e.User)
                  .WithMany()
                  .HasForeignKey(e => e.UserId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<TenantSubscriptionPayment>(entity =>
        {
            entity.ToTable("TenantSubscriptionPayment");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => new { e.TenantId, e.CreatedAt });
            entity.HasIndex(e => e.Status);
            entity.HasIndex(e => e.TransactionRef).IsUnique();
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.TenantId).HasColumnName("tenantId").IsRequired();
            entity.Property(e => e.RecordedByUserId).HasColumnName("recordedByUserId");
            entity.Property(e => e.SaasPlan).HasColumnName("saasPlan").HasDefaultValue("PRO").IsRequired();
            entity.Property(e => e.AmountXof).HasColumnName("amountXof");
            entity.Property(e => e.Currency).HasColumnName("currency").HasDefaultValue("XOF").IsRequired();
            entity.Property(e => e.Provider).HasColumnName("provider").HasDefaultValue("ORANGE_MONEY").IsRequired();
            entity.Property(e => e.PhoneNumber).HasColumnName("phoneNumber");
            entity.Property(e => e.TransactionRef).HasColumnName("transactionRef").IsRequired();
            entity.Property(e => e.DurationMonths).HasColumnName("durationMonths").HasDefaultValue(1);
            entity.Property(e => e.Status).HasColumnName("status").HasDefaultValue("PAID").IsRequired();
            entity.Property(e => e.Notes).HasColumnName("notes");
            entity.Property(e => e.CreatedAt).HasColumnName("createdAt");

            entity.HasOne(e => e.Tenant)
                  .WithMany(t => t.SubscriptionPayments)
                  .HasForeignKey(e => e.TenantId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
