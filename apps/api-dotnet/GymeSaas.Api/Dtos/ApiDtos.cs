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
    [Required, MinLength(2, ErrorMessage = "Le nom du gym doit contenir au moins 2 caractères"), MaxLength(100)] string GymName
);

public record UpdateProfileDto(
    [MaxLength(50)] string? FirstName,
    [MaxLength(50)] string? LastName,
    [EmailAddress(ErrorMessage = "Adresse email invalide")] string? Email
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
    [RegularExpression("^(MEMBER|MANAGER)$", ErrorMessage = "Le rôle doit être MEMBER ou MANAGER")] string? Role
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
    [MaxLength(50)] string? Phone
);

public record UpdateGymDto(
    [MaxLength(150)] string? Name,
    [MaxLength(250)] string? Address,
    [MaxLength(50)] string? Phone
);

// ─── Classes DTOs ────────────────────────────────────────────────────────────

public record CreateClassDto(
    [Required, MinLength(1), MaxLength(150)] string Name,
    [MaxLength(500)] string? Description,
    [Required] DateTime Schedule,
    [Range(1, 10000)] int Capacity
);

public record UpdateClassDto(
    [MaxLength(150)] string? Name,
    [MaxLength(500)] string? Description,
    DateTime? Schedule,
    [Range(1, 10000)] int? Capacity
);

// ─── Bookings DTOs ───────────────────────────────────────────────────────────

public record CreateBookingDto(
    [Required] string ClassId,
    [Required] string UserId,
    string? Status
);

// ─── Memberships DTOs ────────────────────────────────────────────────────────

public record CreateMembershipDto(
    [Required] string UserId,
    string? Plan,
    [Required] DateTime StartDate,
    [Required] DateTime EndDate,
    bool? IsActive
);

public record UpdateMembershipDto(
    string? Plan,
    DateTime? StartDate,
    DateTime? EndDate,
    bool? IsActive
);

// ─── Payments DTOs ───────────────────────────────────────────────────────────

public record CreateCheckoutDto(
    [Required] string Plan
);

public record RecordLocalPaymentDto(
    [Required] string UserId,
    [Required] string Plan,
    [Required, RegularExpression("^(ORANGE_MONEY|MOOV_MONEY|WAVE|SAMA_MONEY|CASH)$", ErrorMessage = "Moyen de paiement invalide (ORANGE_MONEY, MOOV_MONEY, WAVE, SAMA_MONEY ou CASH)")] string Provider,
    [MaxLength(30)] string? PhoneNumber,
    [MaxLength(100)] string? TransactionRef,
    [Range(1, 24)] int DurationMonths = 1
);
