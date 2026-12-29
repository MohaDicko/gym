using GymeSaas.Api.Common;
using GymeSaas.Api.Data;
using GymeSaas.Api.Dtos;
using GymeSaas.Api.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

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
            "admin@gym.fr", "SecurePass123!", "Jean", "Dupont", "Iron Gym Paris"
        ));

        Assert.False(string.IsNullOrWhiteSpace(registerRes.AccessToken));
        Assert.Equal("ADMIN", registerRes.User.Role);
        Assert.Equal("admin@gym.fr", registerRes.User.Email);
        Assert.Equal(1, await db.Tenants.CountAsync());

        // Duplicate email must fail with 409 Conflict
        var conflict = await Assert.ThrowsAsync<ApiException>(() =>
            auth.RegisterAsync(new RegisterDto("admin@gym.fr", "OtherPass123!", null, null, "Other Gym")));
        Assert.Equal(409, conflict.StatusCode);

        // Login with valid credentials
        var loginRes = await auth.LoginAsync(new LoginDto("admin@gym.fr", "SecurePass123!"));
        Assert.Equal(registerRes.User.Id, loginRes.User.Id);

        // Login with wrong password fails with 401
        var unauth = await Assert.ThrowsAsync<ApiException>(() =>
            auth.LoginAsync(new LoginDto("admin@gym.fr", "WrongPassword")));
        Assert.Equal(401, unauth.StatusCode);
    }

    [Fact]
    public async Task Auth_ForgotAndResetPassword_ShouldUpdatePassword()
    {
        await using var db = CreateDbContext();
        var jwt = CreateJwtService();
        var mail = new FakeMailService();
        var auth = new AuthService(db, jwt, mail);

        await auth.RegisterAsync(new RegisterDto("reset@gym.fr", "OldPass123!", "Alice", "Martin", "Gym Lyon"));
        await auth.ForgotPasswordAsync("reset@gym.fr");

        Assert.Single(mail.SentResetEmails);
        var token = mail.SentResetEmails[0].Token;

        await auth.ResetPasswordAsync(token, "NewPass456!");

        var login = await auth.LoginAsync(new LoginDto("reset@gym.fr", "NewPass456!"));
        Assert.Equal("reset@gym.fr", login.User.Email);
    }

    [Fact]
    public async Task Gyms_ShouldEnforceMultiTenantIsolation()
    {
        await using var db = CreateDbContext();
        var gyms = new GymsService(db);

        var gymA = await gyms.CreateAsync("tenant-A", new CreateGymDto("Gym A", "10 rue de Paris", "0102030405"));
        await gyms.CreateAsync("tenant-B", new CreateGymDto("Gym B", "20 rue de Lyon", null));

        var listA = await gyms.FindAllAsync("tenant-A");
        Assert.Single(listA);
        Assert.Equal("Gym A", listA[0].Name);

        // Tenant B cannot access Tenant A's gym
        var notFound = await Assert.ThrowsAsync<ApiException>(() => gyms.FindOneAsync("tenant-B", gymA.Id));
        Assert.Equal(404, notFound.StatusCode);
    }

    [Fact]
    public async Task Bookings_ShouldEnforceCapacityAndPreventDuplicates()
    {
        await using var db = CreateDbContext();
        var jwt = CreateJwtService();
        var mail = new FakeMailService();
        var auth = new AuthService(db, jwt, mail);
        var classes = new ClassesService(db);
        var bookings = new BookingsService(db);

        var admin = await auth.RegisterAsync(new RegisterDto("owner@gym.fr", "Pass123!", "Owner", null, "Gym Pro"));
        var member = await auth.InviteMemberAsync(admin.User.TenantId, new InviteMemberDto("m1@gym.fr", "Pass123!", "M1", null, "MEMBER"));

        var cls = await classes.CreateAsync(admin.User.TenantId, new CreateClassDto(
            "CrossFit", "Séance intense", DateTime.UtcNow.AddDays(1), Capacity: 1
        ));

        // First booking succeeds
        var b1 = await bookings.CreateAsync(admin.User.TenantId, new CreateBookingDto(cls.Id, admin.User.Id, null));
        Assert.Equal("CONFIRMED", b1.Status);

        // Second booking fails because class capacity (1) is reached
        var fullErr = await Assert.ThrowsAsync<ApiException>(() =>
            bookings.CreateAsync(admin.User.TenantId, new CreateBookingDto(cls.Id, member.Id, null)));
        Assert.Equal(400, fullErr.StatusCode);
    }

    [Fact]
    public async Task Payments_LocalOrangeMoneyXof_ShouldActivateMembership()
    {
        await using var db = CreateDbContext();
        var jwt = CreateJwtService();
        var mail = new FakeMailService();
        var auth = new AuthService(db, jwt, mail);
        var config = new ConfigurationBuilder().Build();
        var payments = new PaymentsService(db, config);

        var admin = await auth.RegisterAsync(new RegisterDto("gerant@bamakogym.ml", "Pass123!", "Moussa", "Traoré", "Bamako Fitness"));
        var member = await auth.InviteMemberAsync(admin.User.TenantId, new InviteMemberDto("aminata@bamakogym.ml", "Pass123!", "Aminata", "Diallo", "MEMBER"));

        await payments.RecordLocalPaymentAsync(admin.User.TenantId, new RecordLocalPaymentDto(
            UserId: member.Id,
            Plan: "PREMIUM",
            Provider: "ORANGE_MONEY",
            PhoneNumber: "+22370112233",
            TransactionRef: "OM-ML-2026-001",
            DurationMonths: 3
        ));

        var membership = await db.Memberships.FirstOrDefaultAsync(m => m.UserId == member.Id);
        Assert.NotNull(membership);
        Assert.Equal("PREMIUM", membership.Plan);
        Assert.True(membership.IsActive);
        Assert.True(membership.EndDate > DateTime.UtcNow.AddMonths(2));
    }
}
