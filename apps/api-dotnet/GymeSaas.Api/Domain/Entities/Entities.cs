using System.Text.Json.Serialization;

namespace GymeSaas.Api.Domain.Entities;

public class Tenant
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string Name { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [JsonIgnore]
    public ICollection<User> Users { get; set; } = new List<User>();
    [JsonIgnore]
    public ICollection<Gym> Gyms { get; set; } = new List<Gym>();
    [JsonIgnore]
    public ICollection<GymClass> Classes { get; set; } = new List<GymClass>();
}

public class User
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string Email { get; set; } = string.Empty;

    [JsonIgnore]
    public string Password { get; set; } = string.Empty;

    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public string? Phone { get; set; }
    public string Role { get; set; } = "MEMBER";
    public string TenantId { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public string? StripeCustomerId { get; set; }

    [JsonIgnore]
    public Tenant? Tenant { get; set; }
    [JsonIgnore]
    public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
    [JsonIgnore]
    public ICollection<Membership> Memberships { get; set; } = new List<Membership>();
}

public class Gym
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string Name { get; set; } = string.Empty;
    public string? Address { get; set; }
    public string? Phone { get; set; }
    public double? Latitude { get; set; }
    public double? Longitude { get; set; }
    public string TenantId { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    [JsonIgnore]
    public Tenant? Tenant { get; set; }
}

public class Membership
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string UserId { get; set; } = string.Empty;
    public string Plan { get; set; } = "BASIC";
    public string Status { get; set; } = "ACTIVE"; // ACTIVE | FROZEN | EXPIRED | CANCELLED
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public DateTime? FrozenUntil { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public User? User { get; set; }
}

public class GymClass
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime Schedule { get; set; }
    public int Capacity { get; set; }
    public string TenantId { get; set; } = string.Empty;
    public string? GymId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [JsonIgnore]
    public Tenant? Tenant { get; set; }
    public Gym? Gym { get; set; }
    public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
}

public class Booking
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string ClassId { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public string Status { get; set; } = "CONFIRMED";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [JsonPropertyName("class")]
    public GymClass? Class { get; set; }
    public User? User { get; set; }
}

public class Payment
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string TenantId { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public string? MembershipId { get; set; }
    public string? RecordedByUserId { get; set; }
    public long AmountXof { get; set; }
    public string Currency { get; set; } = "XOF";
    public string Provider { get; set; } = "CASH"; // ORANGE_MONEY | MOOV_MONEY | WAVE | SAMA_MONEY | CASH | STRIPE
    public string? PhoneNumber { get; set; }
    public string TransactionRef { get; set; } = string.Empty;
    public int DurationMonths { get; set; } = 1;
    public string Status { get; set; } = "PAID";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public User? User { get; set; }
}

public class CheckIn
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string TenantId { get; set; } = string.Empty;
    public string? GymId { get; set; }
    public string UserId { get; set; } = string.Empty;
    public string? CheckedInByUserId { get; set; }
    public string Status { get; set; } = "GRANTED"; // GRANTED | DENIED
    public string? Reason { get; set; }
    public DateTime ScannedAt { get; set; } = DateTime.UtcNow;

    public User? User { get; set; }
}
