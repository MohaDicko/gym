using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace GymeSaas.Api.Dtos;

// ─── Auth DTOs ───────────────────────────────────────────────────────────────

public record LoginDto(
    [Required, EmailAddress] string Email,
    [Required] string Password
);

public record RegisterDto(
    [Required, EmailAddress(ErrorMessage = "Adresse email invalide")] string Email,
    [Required, MinLength(6, ErrorMessage = "Le mot de passe doit contenir au moins 6 caractères"), MaxLength(100)] string Password,
    [MaxLength(50)] string? FirstName,
    [MaxLength(50)] string? LastName,
    [Required, MinLength(2, ErrorMessage = "Le nom du gym doit contenir au moins 2 caractères"), MaxLength(100)] string GymName,
    [MaxLength(30)] string? Phone = null
);

public record UpdateProfileDto(
    [MaxLength(50)] string? FirstName,
    [MaxLength(50)] string? LastName,
    [EmailAddress(ErrorMessage = "Adresse email invalide")] string? Email,
    [MaxLength(30)] string? Phone = null
);

public record ChangePasswordDto(
    [Required] string CurrentPass,
    [Required, MinLength(6, ErrorMessage = "Le nouveau mot de passe doit contenir au moins 6 caractères"), MaxLength(100)] string NewPass
);

public record InviteMemberDto(
    [Required, EmailAddress(ErrorMessage = "Adresse email invalide")] string Email,
    [Required, MinLength(6, ErrorMessage = "Le mot de passe doit contenir au moins 6 caractères"), MaxLength(100)] string Password,
    [MaxLength(50)] string? FirstName,
    [MaxLength(50)] string? LastName,
    [RegularExpression("^(MEMBER|MANAGER)$", ErrorMessage = "Le rôle doit être MEMBER ou MANAGER")] string? Role,
    [MaxLength(30)] string? Phone = null
);

public record ForgotPasswordDto(
    [Required, EmailAddress] string Email
);

public record ResetPasswordDto(
    [Required] string Token,
    [Required, MinLength(6, ErrorMessage = "Le mot de passe doit contenir au moins 6 caractères"), MaxLength(100)] string NewPassword
);

public record AuthUserPayload(
    string Id,
    string Email,
    string Role,
    string TenantId,
    string? FirstName,
    string? LastName
);

public record AuthResponse(
    [property: JsonPropertyName("access_token")] string AccessToken,
    AuthUserPayload User
);

// ─── Gyms DTOs ───────────────────────────────────────────────────────────────

public record CreateGymDto(
    [Required, MinLength(1), MaxLength(150)] string Name,
    [MaxLength(250)] string? Address,
    [MaxLength(50)] string? Phone,
    double? Latitude = null,
    double? Longitude = null
);

public record UpdateGymDto(
    [MaxLength(150)] string? Name,
    [MaxLength(250)] string? Address,
    [MaxLength(50)] string? Phone,
    double? Latitude = null,
    double? Longitude = null
);

// ─── Classes DTOs ────────────────────────────────────────────────────────────

public record CreateClassDto(
    [Required, MinLength(1), MaxLength(150)] string Name,
    [MaxLength(500)] string? Description,
    [Required] DateTime Schedule,
    [Range(1, 10000)] int Capacity,
    string? GymId = null
);

public record UpdateClassDto(
    [MaxLength(150)] string? Name,
    [MaxLength(500)] string? Description,
    DateTime? Schedule,
    [Range(1, 10000)] int? Capacity,
    string? GymId = null
);

// ─── Bookings DTOs ───────────────────────────────────────────────────────────

public record CreateBookingDto(
    [Required] string ClassId,
    string? UserId,
    [RegularExpression("^(CONFIRMED|CANCELLED|PENDING)$", ErrorMessage = "Statut de réservation invalide")] string? Status
);

public record UpdateBookingDto(
    [Required, RegularExpression("^(CONFIRMED|CANCELLED|PENDING)$", ErrorMessage = "Statut de réservation invalide")] string Status
);

// ─── Memberships DTOs ────────────────────────────────────────────────────────

public record CreateMembershipDto(
    [Required] string UserId,
    [RegularExpression("^(BASIC|PREMIUM|VIP)$", ErrorMessage = "Forfait invalide (BASIC, PREMIUM ou VIP)")] string? Plan,
    [Required] DateTime StartDate,
    [Required] DateTime EndDate,
    bool? IsActive
);

public record UpdateMembershipDto(
    [RegularExpression("^(BASIC|PREMIUM|VIP)$", ErrorMessage = "Forfait invalide")] string? Plan,
    DateTime? StartDate,
    DateTime? EndDate,
    bool? IsActive,
    [RegularExpression("^(ACTIVE|FROZEN|EXPIRED|CANCELLED)$", ErrorMessage = "Statut invalide")] string? Status = null,
    DateTime? FrozenUntil = null
);

// ─── Payments DTOs ───────────────────────────────────────────────────────────

public record CreateCheckoutDto(
    [Required, RegularExpression("^(BASIC|PREMIUM|VIP)$")] string Plan
);

public record RecordLocalPaymentDto(
    [Required] string UserId,
    [Required, RegularExpression("^(BASIC|PREMIUM|VIP)$", ErrorMessage = "Forfait invalide (BASIC, PREMIUM ou VIP)")] string Plan,
    [Required, RegularExpression("^(ORANGE_MONEY|MOOV_MONEY|WAVE|SAMA_MONEY|CASH)$", ErrorMessage = "Moyen de paiement invalide")] string Provider,
    [MaxLength(30)] string? PhoneNumber,
    [MaxLength(100)] string? TransactionRef,
    [Range(1, 24)] int DurationMonths = 1
);

// ─── Check-Ins (QR Code sécurisé) ────────────────────────────────────────────

public record ScanCheckInDto(
    [Required] string QrToken,
    string? GymId = null
);

// ─── Super Admin & Facturation SaaS B2B (Salles Clientes) ───────────────────

public record RecordTenantSaasPaymentDto(
    [Required, RegularExpression("^(STARTER|PRO|RESEAU)$", ErrorMessage = "Forfait SaaS invalide (STARTER, PRO ou RESEAU)")] string SaasPlan,
    [Required, RegularExpression("^(ORANGE_MONEY|WAVE|MOOV_MONEY|SAMA_MONEY|CASH|BANK_TRANSFER)$", ErrorMessage = "Moyen de paiement invalide")] string Provider,
    [MaxLength(30)] string? PhoneNumber,
    [MaxLength(100)] string? TransactionRef,
    [Range(1, 24)] int DurationMonths = 1,
    [MaxLength(300)] string? Notes = null
);

public record UpdateTenantSaasStatusDto(
    [RegularExpression("^(TRIAL|ACTIVE|OVERDUE|SUSPENDED)$", ErrorMessage = "Statut invalide")] string? SaasStatus,
    [RegularExpression("^(STARTER|PRO|RESEAU)$", ErrorMessage = "Forfait invalide")] string? SaasPlan,
    [Range(0, 10000000)] long? MonthlyFeeXof = null,
    DateTime? SubscriptionEndDate = null
);

public record DeclareTenantPaymentDto(
    [Required, RegularExpression("^(STARTER|PRO|RESEAU)$")] string SaasPlan,
    [Required, RegularExpression("^(ORANGE_MONEY|WAVE|MOOV_MONEY|SAMA_MONEY|CASH|BANK_TRANSFER)$")] string Provider,
    [MaxLength(30)] string? PhoneNumber,
    [Required, MinLength(3), MaxLength(100)] string TransactionRef,
    [Range(1, 24)] int DurationMonths = 1,
    [MaxLength(300)] string? Notes = null
);
