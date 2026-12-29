using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using GymeSaas.Api.Domain.Entities;
using Microsoft.IdentityModel.Tokens;

namespace GymeSaas.Api.Services;

public interface IJwtTokenService
{
    string GenerateAccessToken(User user);
    string GeneratePasswordResetToken(User user);
    string GenerateCheckInQrToken(User user);
    ClaimsPrincipal? ValidateToken(string token);
    string ComputePasswordFingerprint(string passwordHash);
}

public class JwtTokenService : IJwtTokenService
{
    public const string Issuer = "gyme-saas-api";
    public const string Audience = "gyme-saas-clients";

    private readonly SymmetricSecurityKey _signingKey;

    public JwtTokenService(IConfiguration configuration)
    {
        var secret = ResolveJwtSecret(configuration, requireStrongInProduction: false);
        _signingKey = BuildSigningKey(secret);
    }

    public static string ResolveJwtSecret(IConfiguration configuration, bool requireStrongInProduction)
    {
        var secret = configuration["JWT_SECRET"] ?? configuration["Jwt:Secret"];
        var env = configuration["ASPNETCORE_ENVIRONMENT"] ?? "Production";

        if (requireStrongInProduction && string.Equals(env, "Production", StringComparison.OrdinalIgnoreCase))
        {
            if (string.IsNullOrWhiteSpace(secret) || secret.Length < 32 || secret.Contains("CHANGE_ME", StringComparison.OrdinalIgnoreCase))
            {
                throw new InvalidOperationException(
                    "FATAL SECURITY ERROR: JWT_SECRET must be set to a strong secret (>= 32 chars) in Production.");
            }
        }

        return string.IsNullOrWhiteSpace(secret)
            ? "dev_only_fallback_secret_key_gyme_saas_32bytes"
            : secret;
    }

    public static SymmetricSecurityKey BuildSigningKey(string secret)
    {
        var bytes = Encoding.UTF8.GetBytes(secret);
        if (bytes.Length < 32)
        {
            bytes = SHA256.HashData(bytes);
        }
        return new SymmetricSecurityKey(bytes);
    }

    public string ComputePasswordFingerprint(string passwordHash)
    {
        var hash = SHA256.HashData(Encoding.UTF8.GetBytes(passwordHash));
        return Convert.ToHexString(hash)[..16];
    }

    public string GenerateAccessToken(User user)
    {
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id),
            new(JwtRegisteredClaimNames.Email, user.Email),
            new(ClaimTypes.Role, user.Role),
            new("role", user.Role),
            new("tenantId", user.TenantId),
        };

        var creds = new SigningCredentials(_signingKey, SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(
            issuer: Issuer,
            audience: Audience,
            claims: claims,
            expires: DateTime.UtcNow.AddDays(7),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    public string GeneratePasswordResetToken(User user)
    {
        // Includes a fingerprint of the current password hash so the token becomes invalid immediately after password change (single-use)
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id),
            new(JwtRegisteredClaimNames.Email, user.Email),
            new("type", "reset"),
            new("pfp", ComputePasswordFingerprint(user.Password)),
        };

        var creds = new SigningCredentials(_signingKey, SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(
            issuer: Issuer,
            audience: Audience,
            claims: claims,
            expires: DateTime.UtcNow.AddHours(1),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    public string GenerateCheckInQrToken(User user)
    {
        // Short-lived signed QR token (15 min) — cannot be forged or reused indefinitely via screenshot
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id),
            new("tenantId", user.TenantId),
            new("type", "qr-checkin"),
        };

        var creds = new SigningCredentials(_signingKey, SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(
            issuer: Issuer,
            audience: Audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(15),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    public ClaimsPrincipal? ValidateToken(string token)
    {
        var handler = new JwtSecurityTokenHandler { MapInboundClaims = false };
        try
        {
            return handler.ValidateToken(token, new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidIssuer = Issuer,
                ValidateAudience = true,
                ValidAudience = Audience,
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = _signingKey,
                ValidateLifetime = true,
                ClockSkew = TimeSpan.FromMinutes(1),
            }, out _);
        }
        catch
        {
            return null;
        }
    }
}
