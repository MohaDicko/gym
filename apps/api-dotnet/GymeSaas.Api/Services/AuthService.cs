using GymeSaas.Api.Common;
using GymeSaas.Api.Data;
using GymeSaas.Api.Domain.Entities;
using GymeSaas.Api.Dtos;
using Microsoft.EntityFrameworkCore;

namespace GymeSaas.Api.Services;

public class AuthService
{
    private readonly AppDbContext _db;
    private readonly IJwtTokenService _jwt;
    private readonly IMailService _mail;
    private readonly IServiceScopeFactory? _scopeFactory;

    public AuthService(AppDbContext db, IJwtTokenService jwt, IMailService mail, IServiceScopeFactory? scopeFactory = null)
    {
        _db = db;
        _jwt = jwt;
        _mail = mail;
        _scopeFactory = scopeFactory;
    }

    public async Task<AuthResponse> LoginAsync(LoginDto dto)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == dto.Email);
        if (user is null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.Password))
        {
            throw ApiException.Unauthorized("Identifiants invalides");
        }

        return BuildAuthResponse(user);
    }

    public async Task<AuthResponse> RegisterAsync(RegisterDto dto)
    {
        var exists = await _db.Users.AnyAsync(u => u.Email == dto.Email);
        if (exists)
        {
            throw ApiException.Conflict("Cet email est déjà utilisé");
        }

        var now = DateTime.UtcNow;
        var tenant = new Tenant
        {
            Id = Guid.NewGuid().ToString(),
            Name = dto.GymName,
            ContactPhone = dto.Phone,
            SaasPlan = "PRO",
            SaasStatus = "TRIAL",
            MonthlyFeeXof = 30000,
            TrialEndsAt = now.AddDays(14),
            SubscriptionEndDate = now.AddDays(14),
            CreatedAt = now,
        };

        var user = new User
        {
            Id = Guid.NewGuid().ToString(),
            Email = dto.Email,
            Password = BCrypt.Net.BCrypt.HashPassword(dto.Password, 10),
            FirstName = dto.FirstName,
            LastName = dto.LastName,
            Phone = dto.Phone,
            Role = "ADMIN",
            TenantId = tenant.Id,
            CreatedAt = DateTime.UtcNow,
        };

        _db.Tenants.Add(tenant);
        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        return BuildAuthResponse(user);
    }

    public async Task<AuthUserPayload?> GetMeAsync(string userId)
    {
        return await _db.Users
            .AsNoTracking()
            .Where(u => u.Id == userId)
            .Select(u => new AuthUserPayload(u.Id, u.Email, u.Role, u.TenantId, u.FirstName, u.LastName))
            .FirstOrDefaultAsync();
    }

    public async Task<List<object>> GetTenantUsersAsync(string tenantId)
    {
        return await _db.Users
            .AsNoTracking()
            .Where(u => u.TenantId == tenantId)
            .OrderByDescending(u => u.CreatedAt)
            .Select(u => (object)new
            {
                id = u.Id,
                email = u.Email,
                role = u.Role,
                firstName = u.FirstName,
                lastName = u.LastName,
                phone = u.Phone,
                createdAt = u.CreatedAt,
            })
            .ToListAsync();
    }

    public async Task<User> UpdateProfileAsync(string userId, UpdateProfileDto dto)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId)
            ?? throw ApiException.NotFound("Utilisateur introuvable");

        if (dto.FirstName is not null) user.FirstName = dto.FirstName;
        if (dto.LastName is not null) user.LastName = dto.LastName;
        if (dto.Phone is not null) user.Phone = dto.Phone;
        if (dto.Email is not null && dto.Email != user.Email)
        {
            var emailTaken = await _db.Users.AnyAsync(u => u.Email == dto.Email && u.Id != userId);
            if (emailTaken) throw ApiException.Conflict("Cet email est déjà utilisé");
            user.Email = dto.Email;
        }

        await _db.SaveChangesAsync();
        return user;
    }

    public async Task ChangePasswordAsync(string userId, ChangePasswordDto dto)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId)
            ?? throw ApiException.Unauthorized("Utilisateur introuvable");

        if (!BCrypt.Net.BCrypt.Verify(dto.CurrentPass, user.Password))
        {
            throw ApiException.Unauthorized("Mot de passe actuel incorrect");
        }

        user.Password = BCrypt.Net.BCrypt.HashPassword(dto.NewPass, 10);
        await _db.SaveChangesAsync();
    }

    public async Task<User> InviteMemberAsync(string tenantId, InviteMemberDto dto)
    {
        var exists = await _db.Users.AnyAsync(u => u.Email == dto.Email);
        if (exists)
        {
            throw ApiException.Conflict("Cet email est déjà utilisé");
        }

        var user = new User
        {
            Id = Guid.NewGuid().ToString(),
            Email = dto.Email,
            Password = BCrypt.Net.BCrypt.HashPassword(dto.Password, 10),
            FirstName = dto.FirstName,
            LastName = dto.LastName,
            Phone = dto.Phone,
            Role = string.IsNullOrWhiteSpace(dto.Role) ? "MEMBER" : dto.Role,
            TenantId = tenantId,
            CreatedAt = DateTime.UtcNow,
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        // Safe background email using an isolated DI scope (never captures disposed scoped services)
        if (_scopeFactory is not null)
        {
            var emailToSend = user.Email;
            var nameToSend = user.FirstName;
            _ = Task.Run(async () =>
            {
                using var scope = _scopeFactory.CreateScope();
                var scopedMail = scope.ServiceProvider.GetRequiredService<IMailService>();
                await scopedMail.SendWelcomeEmailAsync(emailToSend, nameToSend);
            });
        }
        else
        {
            await _mail.SendWelcomeEmailAsync(user.Email, user.FirstName);
        }

        return user;
    }

    public async Task ForgotPasswordAsync(string email)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (user is null) return;

        var resetToken = _jwt.GeneratePasswordResetToken(user);
        await _mail.SendPasswordResetEmailAsync(user.Email, resetToken);
    }

    public async Task ResetPasswordAsync(string token, string newPassword)
    {
        var principal = _jwt.ValidateToken(token)
            ?? throw ApiException.BadRequest("Token invalide ou expiré");

        if (principal.FindFirst("type")?.Value != "reset")
        {
            throw ApiException.BadRequest("Token invalide");
        }

        var userId = principal.FindFirst("sub")?.Value
            ?? throw ApiException.BadRequest("Token invalide");
        var tokenFingerprint = principal.FindFirst("pfp")?.Value;

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId)
            ?? throw ApiException.NotFound("Utilisateur introuvable");

        // Enforce single-use reset token: fingerprint must still match current password hash
        var currentFingerprint = _jwt.ComputePasswordFingerprint(user.Password);
        if (string.IsNullOrEmpty(tokenFingerprint) || tokenFingerprint != currentFingerprint)
        {
            throw ApiException.BadRequest("Ce lien de réinitialisation a déjà été utilisé ou est expiré");
        }

        user.Password = BCrypt.Net.BCrypt.HashPassword(newPassword, 10);
        await _db.SaveChangesAsync();
    }

    private AuthResponse BuildAuthResponse(User user)
    {
        var token = _jwt.GenerateAccessToken(user);
        return new AuthResponse(
            token,
            new AuthUserPayload(user.Id, user.Email, user.Role, user.TenantId, user.FirstName, user.LastName)
        );
    }
}
