using GymeSaas.Api.Common;
using GymeSaas.Api.Data;
using GymeSaas.Api.Dtos;
using GymeSaas.Api.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;

namespace GymeSaas.Api.Tests;

internal sealed class FakeMailService : IMailService
{
    public List<string> SentWelcomeEmails { get; } = new();
    public List<(string Email, string Token)> SentResetEmails { get; } = new();

    public Task SendWelcomeEmailAsync(string email, string? firstName)
    {
        SentWelcomeEmails.Add(email);
        return Task.CompletedTask;
    }

    public Task SendPasswordResetEmailAsync(string email, string resetToken)
    {
        SentResetEmails.Add((email, resetToken));
        return Task.CompletedTask;
    }
}

public class GymeSaasServicesTests
{
    private static AppDbContext CreateDbContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }

    private static JwtTokenService CreateJwtService()
    {
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["JWT_SECRET"] = "test_super_secret_key_for_unit_tests_at_least_32_bytes"
            })
            .Build();
        return new JwtTokenService(config);
    }

    [Fact]
    public async Task Auth_RegisterAndLogin_ShouldCreateTenantAndReturnValidJwt()
    {
        await using var db = CreateDbContext();
        var jwt = CreateJwtService();
        var mail = new FakeMailService();
        var auth = new AuthService(db, jwt, mail);

        var registerRes = await auth.RegisterAsync(new RegisterDto(
            "admin@gym.ml", "SecurePass123!", "Jean", "Dupont", "Iron Gym Bamako"
        ));

        Assert.False(string.IsNullOrWhiteSpace(registerRes.AccessToken));
        Assert.Equal("ADMIN", registerRes.User.Role);
        Assert.Equal(1, await db.Tenants.CountAsync());

        var conflict = await Assert.ThrowsAsync<ApiException>(() =>
            auth.RegisterAsync(new RegisterDto("admin@gym.ml", "OtherPass123!", null, null, "Other Gym")));
        Assert.Equal(409, conflict.StatusCode);

        var loginRes = await auth.LoginAsync(new LoginDto("admin@gym.ml", "SecurePass123!"));
        Assert.Equal(registerRes.User.Id, loginRes.User.Id);

        var unauth = await Assert.ThrowsAsync<ApiException>(() =>
            auth.LoginAsync(new LoginDto("admin@gym.ml", "WrongPassword")));
        Assert.Equal(401, unauth.StatusCode);
    }

    [Fact]
    public async Task Auth_ResetPasswordToken_ShouldBeSingleUse()
    {
        await using var db = CreateDbContext();
        var jwt = CreateJwtService();
        var mail = new FakeMailService();
        var auth = new AuthService(db, jwt, mail);

        await auth.RegisterAsync(new RegisterDto("reset@gym.ml", "OldPass123!", "Alice", "Martin", "Gym Sikasso"));
        await auth.ForgotPasswordAsync("reset@gym.ml");

        var token = mail.SentResetEmails[0].Token;
        await auth.ResetPasswordAsync(token, "NewPass456!");

        // Reusing the same reset token must be rejected with 400
        var replay = await Assert.ThrowsAsync<ApiException>(() =>
            auth.ResetPasswordAsync(token, "AnotherPass789!"));
        Assert.Equal(400, replay.StatusCode);

        var login = await auth.LoginAsync(new LoginDto("reset@gym.ml", "NewPass456!"));
        Assert.Equal("reset@gym.ml", login.User.Email);
    }

    [Fact]
    public async Task Gyms_ShouldEnforceMultiTenantIsolation()
    {
        await using var db = CreateDbContext();
        var gyms = new GymsService(db);

        var gymA = await gyms.CreateAsync("tenant-A", new CreateGymDto("Gym A", "ACI 2000", "+22370000001", 12.6392, -8.0029));
        await gyms.CreateAsync("tenant-B", new CreateGymDto("Gym B", "Badalabougou", null));

        var listA = await gyms.FindAllAsync("tenant-A");
        Assert.Single(listA);
        Assert.Equal(12.6392, listA[0].Latitude);

        var notFound = await Assert.ThrowsAsync<ApiException>(() => gyms.FindOneAsync("tenant-B", gymA.Id));
        Assert.Equal(404, notFound.StatusCode);
    }

    [Fact]
    public async Task Bookings_ShouldBlockCrossTenantInjectionAndMemberUnauthorizedCancel()
    {
        await using var db = CreateDbContext();
        var jwt = CreateJwtService();
        var mail = new FakeMailService();
        var auth = new AuthService(db, jwt, mail);
        var classes = new ClassesService(db);
        var bookings = new BookingsService(db);

        var adminA = await auth.RegisterAsync(new RegisterDto("a@gym.ml", "Pass123!", "A", null, "Gym A"));
        var memberA = await auth.InviteMemberAsync(adminA.User.TenantId, new InviteMemberDto("ma@gym.ml", "Pass123!", "MA", null, "MEMBER"));
        var adminB = await auth.RegisterAsync(new RegisterDto("b@gym.ml", "Pass123!", "B", null, "Gym B"));

        var clsA = await classes.CreateAsync(adminA.User.TenantId, new CreateClassDto(
            "CrossFit", "Séance intense", DateTime.UtcNow.AddDays(1), Capacity: 2
        ));

        // Cross-tenant userId injection must fail with 404
        var crossTenantErr = await Assert.ThrowsAsync<ApiException>(() =>
            bookings.CreateAsync(adminA.User.TenantId, adminA.User.Id, "ADMIN", new CreateBookingDto(clsA.Id, adminB.User.Id, null)));
        Assert.Equal(404, crossTenantErr.StatusCode);

        // Booking by adminA succeeds
        var b1 = await bookings.CreateAsync(adminA.User.TenantId, adminA.User.Id, "ADMIN", new CreateBookingDto(clsA.Id, adminA.User.Id, null));
        Assert.Equal("CONFIRMED", b1.Status);

        // memberA cannot cancel adminA's booking (403 Forbidden)
        var forbidden = await Assert.ThrowsAsync<ApiException>(() =>
            bookings.UpdateStatusAsync(adminA.User.TenantId, memberA.Id, "MEMBER", b1.Id, new UpdateBookingDto("CANCELLED")));
        Assert.Equal(403, forbidden.StatusCode);

        // adminA can cancel their own booking
        var cancelled = await bookings.UpdateStatusAsync(adminA.User.TenantId, adminA.User.Id, "ADMIN", b1.Id, new UpdateBookingDto("CANCELLED"));
        Assert.Equal("CANCELLED", cancelled.Status);
    }

    [Fact]
    public async Task PaymentsAndCheckIns_ShouldPersistPaymentAndValidateSignedQr()
    {
        await using var db = CreateDbContext();
        var jwt = CreateJwtService();
        var mail = new FakeMailService();
        var auth = new AuthService(db, jwt, mail);
        var config = new ConfigurationBuilder().Build();
        var payments = new PaymentsService(db, config, NullLogger<PaymentsService>.Instance);
        var checkIns = new CheckInsService(db, jwt);

        var admin = await auth.RegisterAsync(new RegisterDto("gerant@bamakogym.ml", "Pass123!", "Moussa", "Traoré", "Bamako Fitness"));
        var member = await auth.InviteMemberAsync(admin.User.TenantId, new InviteMemberDto("aminata@bamakogym.ml", "Pass123!", "Aminata", "Diallo", "MEMBER"));

        // Before payment: QR scan must be DENIED
        var qrRes = await checkIns.GetQrTokenAsync(member.Id);
        var denied = await checkIns.ScanQrAsync(admin.User.TenantId, admin.User.Id, new ScanCheckInDto(qrRes.QrToken));
        Assert.False(denied.Granted);

        // Record Orange Money payment -> persists Payment row + activates Membership
        await payments.RecordLocalPaymentAsync(admin.User.TenantId, admin.User.Id, new RecordLocalPaymentDto(
            UserId: member.Id,
            Plan: "PREMIUM",
            Provider: "ORANGE_MONEY",
            PhoneNumber: "+22370112233",
            TransactionRef: "OM-ML-2026-001",
            DurationMonths: 3
        ));

        var savedPayment = await db.Payments.FirstOrDefaultAsync(p => p.TransactionRef == "OM-ML-2026-001");
        Assert.NotNull(savedPayment);
        Assert.Equal(90000, savedPayment.AmountXof); // 30 000 FCFA * 3 mois
        Assert.Equal("XOF", savedPayment.Currency);

        // After payment: QR scan must be GRANTED and logged in CheckIns
        var granted = await checkIns.ScanQrAsync(admin.User.TenantId, admin.User.Id, new ScanCheckInDto(qrRes.QrToken));
        Assert.True(granted.Granted);
        Assert.Equal(2, await db.CheckIns.CountAsync());
    }

    [Fact]
    public async Task SuperAdmin_OverdueDetectionAndPaymentApproval_ShouldWorkEndToEnd()
    {
        await using var db = CreateDbContext();
        var jwt = CreateJwtService();
        var mail = new FakeMailService();
        var auth = new AuthService(db, jwt, mail);
        var superAdmin = new SuperAdminService(db);

        var gymOwner = await auth.RegisterAsync(new RegisterDto("patron@salle-bamako.ml", "Pass123!", "Oumar", "Koné", "Bamako Force"));

        // Simulate expired subscription (5 days overdue)
        await superAdmin.UpdateTenantStatusAsync(gymOwner.User.TenantId, new UpdateTenantSaasStatusDto(
            SaasStatus: "ACTIVE",
            SaasPlan: "PRO",
            MonthlyFeeXof: 30000,
            SubscriptionEndDate: DateTime.UtcNow.AddDays(-5)
        ));

        // 1. Gym Owner portal must detect OVERDUE status
        var portalBefore = await superAdmin.GetTenantBillingPortalAsync(gymOwner.User.TenantId);
        Assert.Equal("OVERDUE", portalBefore.Subscription.EffectiveStatus);
        Assert.True(portalBefore.Subscription.IsOverdue);
        Assert.True(portalBefore.Subscription.DaysOverdue >= 5);

        // 2. Super Admin overview must flag 1 overdue tenant and 30 000 FCFA overdue
        var overviewBefore = await superAdmin.GetOverviewAsync();
        Assert.Equal(1, overviewBefore.OverdueTenants);
        Assert.Equal(30000, overviewBefore.OverdueAmountXof);

        // 3. Gym Owner declares an Orange Money payment
        var declared = await superAdmin.DeclareTenantPaymentAsync(gymOwner.User.TenantId, gymOwner.User.Id, new DeclareTenantPaymentDto(
            SaasPlan: "PRO",
            Provider: "ORANGE_MONEY",
            PhoneNumber: "+22376001122",
            TransactionRef: "OM-SAAS-998877",
            DurationMonths: 2
        ));
        Assert.Equal("PENDING_REVIEW", declared.Status);
        Assert.Equal(60000, declared.AmountXof);

        // 4. Super Admin approves -> Tenant becomes ACTIVE for 2 months
        await superAdmin.ApproveDeclaredPaymentAsync(declared.Id, "super-admin-1");
        var portalAfter = await superAdmin.GetTenantBillingPortalAsync(gymOwner.User.TenantId);
        Assert.Equal("ACTIVE", portalAfter.Subscription.EffectiveStatus);
        Assert.False(portalAfter.Subscription.IsOverdue);
        Assert.True(portalAfter.Subscription.DaysRemaining >= 55);
    }
}
