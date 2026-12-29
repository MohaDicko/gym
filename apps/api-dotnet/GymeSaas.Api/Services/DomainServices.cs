using GymeSaas.Api.Common;
using GymeSaas.Api.Data;
using GymeSaas.Api.Domain.Entities;
using GymeSaas.Api.Dtos;
using Microsoft.EntityFrameworkCore;

namespace GymeSaas.Api.Services;

public class GymsService
{
    private readonly AppDbContext _db;

    public GymsService(AppDbContext db) => _db = db;

    public async Task<List<Gym>> FindAllAsync(string tenantId) =>
        await _db.Gyms.AsNoTracking().Where(g => g.TenantId == tenantId).ToListAsync();

    public async Task<Gym> FindOneAsync(string tenantId, string id)
    {
        var gym = await _db.Gyms.FirstOrDefaultAsync(g => g.Id == id && g.TenantId == tenantId);
        return gym ?? throw ApiException.NotFound($"Gym #{id} introuvable");
    }

    public async Task<Gym> CreateAsync(string tenantId, CreateGymDto dto)
    {
        var now = DateTime.UtcNow;
        var gym = new Gym
        {
            Id = Guid.NewGuid().ToString(),
            Name = dto.Name,
            Address = dto.Address,
            Phone = dto.Phone,
            Latitude = dto.Latitude,
            Longitude = dto.Longitude,
            TenantId = tenantId,
            CreatedAt = now,
            UpdatedAt = now,
        };

        _db.Gyms.Add(gym);
        await _db.SaveChangesAsync();
        return gym;
    }

    public async Task<Gym> UpdateAsync(string tenantId, string id, UpdateGymDto dto)
    {
        var gym = await FindOneAsync(tenantId, id);
        if (dto.Name is not null) gym.Name = dto.Name;
        if (dto.Address is not null) gym.Address = dto.Address;
        if (dto.Phone is not null) gym.Phone = dto.Phone;
        if (dto.Latitude.HasValue) gym.Latitude = dto.Latitude;
        if (dto.Longitude.HasValue) gym.Longitude = dto.Longitude;
        gym.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return gym;
    }

    public async Task<Gym> RemoveAsync(string tenantId, string id)
    {
        var gym = await FindOneAsync(tenantId, id);
        _db.Gyms.Remove(gym);
        await _db.SaveChangesAsync();
        return gym;
    }
}

public class ClassesService
{
    private readonly AppDbContext _db;

    public ClassesService(AppDbContext db) => _db = db;

    public async Task<List<GymClass>> FindAllAsync(string tenantId) =>
        await _db.Classes
            .AsNoTracking()
            .Where(c => c.TenantId == tenantId)
            .Include(c => c.Bookings)
            .OrderBy(c => c.Schedule)
            .ToListAsync();

    public async Task<GymClass> FindOneAsync(string tenantId, string id)
    {
        var cls = await _db.Classes
            .Include(c => c.Bookings)
            .FirstOrDefaultAsync(c => c.Id == id && c.TenantId == tenantId);
        return cls ?? throw ApiException.NotFound($"Class with id {id} not found");
    }

    public async Task<GymClass> CreateAsync(string tenantId, CreateClassDto dto)
    {
        if (!string.IsNullOrWhiteSpace(dto.GymId))
        {
            var gymOk = await _db.Gyms.AnyAsync(g => g.Id == dto.GymId && g.TenantId == tenantId);
            if (!gymOk) throw ApiException.NotFound("Salle introuvable dans ce tenant");
        }

        var cls = new GymClass
        {
            Id = Guid.NewGuid().ToString(),
            Name = dto.Name,
            Description = dto.Description,
            Schedule = DateTime.SpecifyKind(dto.Schedule.ToUniversalTime(), DateTimeKind.Utc),
            Capacity = dto.Capacity,
            GymId = dto.GymId,
            TenantId = tenantId,
            CreatedAt = DateTime.UtcNow,
        };

        _db.Classes.Add(cls);
        await _db.SaveChangesAsync();
        return cls;
    }

    public async Task<GymClass> UpdateAsync(string tenantId, string id, UpdateClassDto dto)
    {
        var cls = await FindOneAsync(tenantId, id);
        if (dto.Name is not null) cls.Name = dto.Name;
        if (dto.Description is not null) cls.Description = dto.Description;
        if (dto.Schedule.HasValue) cls.Schedule = DateTime.SpecifyKind(dto.Schedule.Value.ToUniversalTime(), DateTimeKind.Utc);
        if (dto.Capacity.HasValue) cls.Capacity = dto.Capacity.Value;
        if (dto.GymId is not null) cls.GymId = dto.GymId;

        await _db.SaveChangesAsync();
        return cls;
    }

    public async Task<GymClass> RemoveAsync(string tenantId, string id)
    {
        var cls = await FindOneAsync(tenantId, id);
        _db.Classes.Remove(cls);
        await _db.SaveChangesAsync();
        return cls;
    }
}

public class BookingsService
{
    private readonly AppDbContext _db;

    public BookingsService(AppDbContext db) => _db = db;

    public async Task<List<Booking>> FindAllAsync(string tenantId) =>
        await _db.Bookings
            .AsNoTracking()
            .Where(b => b.User != null && b.User.TenantId == tenantId)
            .Include(b => b.Class)
            .Include(b => b.User)
            .OrderByDescending(b => b.CreatedAt)
            .ToListAsync();

    public async Task<Booking> FindOneAsync(string tenantId, string id)
    {
        var booking = await _db.Bookings
            .Include(b => b.Class)
            .Include(b => b.User)
            .FirstOrDefaultAsync(b => b.Id == id && b.User != null && b.User.TenantId == tenantId);
        return booking ?? throw ApiException.NotFound($"Booking with id {id} not found");
    }

    public async Task<List<Booking>> FindByUserAsync(string tenantId, string userId) =>
        await _db.Bookings
            .AsNoTracking()
            .Where(b => b.UserId == userId && b.User != null && b.User.TenantId == tenantId)
            .Include(b => b.Class)
            .OrderByDescending(b => b.CreatedAt)
            .ToListAsync();

    public async Task<List<Booking>> FindByClassAsync(string tenantId, string classId) =>
        await _db.Bookings
            .AsNoTracking()
            .Where(b => b.ClassId == classId && b.Class != null && b.Class.TenantId == tenantId)
            .Include(b => b.User)
            .OrderByDescending(b => b.CreatedAt)
            .ToListAsync();

    public async Task<Booking> CreateAsync(string tenantId, string actorUserId, string actorRole, CreateBookingDto dto)
    {
        var isPrivileged = actorRole is "ADMIN" or "MANAGER";
        var targetUserId = isPrivileged && !string.IsNullOrWhiteSpace(dto.UserId)
            ? dto.UserId
            : actorUserId;

        // Enforce strict tenant membership of target user (prevents cross-tenant injection)
        var userInTenant = await _db.Users.AnyAsync(u => u.Id == targetUserId && u.TenantId == tenantId);
        if (!userInTenant)
        {
            throw ApiException.NotFound("Utilisateur introuvable dans ce tenant");
        }

        var cls = await _db.Classes
            .Include(c => c.Bookings)
            .FirstOrDefaultAsync(c => c.Id == dto.ClassId && c.TenantId == tenantId)
            ?? throw ApiException.NotFound($"Class with id {dto.ClassId} not found");

        var activeBookingsCount = cls.Bookings.Count(b => b.Status != "CANCELLED");
        if (activeBookingsCount >= cls.Capacity)
        {
            throw ApiException.BadRequest("This class is full, no more bookings available");
        }

        var existing = await _db.Bookings.AnyAsync(b =>
            b.ClassId == dto.ClassId &&
            b.UserId == targetUserId);

        if (existing)
        {
            throw ApiException.BadRequest("User already booked this class");
        }

        var booking = new Booking
        {
            Id = Guid.NewGuid().ToString(),
            ClassId = dto.ClassId,
            UserId = targetUserId,
            Status = string.IsNullOrWhiteSpace(dto.Status) ? "CONFIRMED" : dto.Status,
            CreatedAt = DateTime.UtcNow,
        };

        _db.Bookings.Add(booking);
        await _db.SaveChangesAsync();

        return await FindOneAsync(tenantId, booking.Id);
    }

    public async Task<Booking> UpdateStatusAsync(string tenantId, string actorUserId, string actorRole, string id, UpdateBookingDto dto)
    {
        var booking = await FindOneAsync(tenantId, id);
        var isPrivileged = actorRole is "ADMIN" or "MANAGER";
        if (!isPrivileged && booking.UserId != actorUserId)
        {
            throw ApiException.Forbidden("Vous ne pouvez modifier que vos propres réservations");
        }

        booking.Status = dto.Status;
        await _db.SaveChangesAsync();
        return booking;
    }

    public async Task<Booking> RemoveAsync(string tenantId, string actorUserId, string actorRole, string id)
    {
        var booking = await FindOneAsync(tenantId, id);
        var isPrivileged = actorRole is "ADMIN" or "MANAGER";
        if (!isPrivileged && booking.UserId != actorUserId)
        {
            throw ApiException.Forbidden("Vous ne pouvez supprimer que vos propres réservations");
        }

        _db.Bookings.Remove(booking);
        await _db.SaveChangesAsync();
        return booking;
    }
}

public class MembershipsService
{
    private readonly AppDbContext _db;

    public MembershipsService(AppDbContext db) => _db = db;

    public async Task<List<Membership>> FindAllAsync(string tenantId) =>
        await _db.Memberships
            .AsNoTracking()
            .Where(m => m.User != null && m.User.TenantId == tenantId)
            .Include(m => m.User)
            .OrderByDescending(m => m.EndDate)
            .ToListAsync();

    public async Task<Membership> FindOneAsync(string tenantId, string id)
    {
        var membership = await _db.Memberships
            .Include(m => m.User)
            .FirstOrDefaultAsync(m => m.Id == id && m.User != null && m.User.TenantId == tenantId);
        return membership ?? throw ApiException.NotFound($"Membership with id {id} not found");
    }

    public async Task<List<Membership>> FindByUserAsync(string tenantId, string userId) =>
        await _db.Memberships
            .AsNoTracking()
            .Where(m => m.UserId == userId && m.User != null && m.User.TenantId == tenantId)
            .Include(m => m.User)
            .OrderByDescending(m => m.EndDate)
            .ToListAsync();

    public async Task<Membership> CreateAsync(string tenantId, CreateMembershipDto dto)
    {
        if (dto.EndDate <= dto.StartDate)
        {
            throw ApiException.BadRequest("La date de fin doit être postérieure à la date de début");
        }

        var userExists = await _db.Users.AnyAsync(u => u.Id == dto.UserId && u.TenantId == tenantId);
        if (!userExists)
        {
            throw ApiException.NotFound("User not found in this tenant");
        }

        var membership = new Membership
        {
            Id = Guid.NewGuid().ToString(),
            UserId = dto.UserId,
            Plan = string.IsNullOrWhiteSpace(dto.Plan) ? "BASIC" : dto.Plan,
            Status = (dto.IsActive ?? true) ? "ACTIVE" : "CANCELLED",
            StartDate = DateTime.SpecifyKind(dto.StartDate.ToUniversalTime(), DateTimeKind.Utc),
            EndDate = DateTime.SpecifyKind(dto.EndDate.ToUniversalTime(), DateTimeKind.Utc),
            IsActive = dto.IsActive ?? true,
            CreatedAt = DateTime.UtcNow,
        };

        _db.Memberships.Add(membership);
        await _db.SaveChangesAsync();

        return await FindOneAsync(tenantId, membership.Id);
    }

    public async Task<Membership> UpdateAsync(string tenantId, string id, UpdateMembershipDto dto)
    {
        var membership = await FindOneAsync(tenantId, id);
        if (dto.Plan is not null) membership.Plan = dto.Plan;
        if (dto.StartDate.HasValue) membership.StartDate = DateTime.SpecifyKind(dto.StartDate.Value.ToUniversalTime(), DateTimeKind.Utc);
        if (dto.EndDate.HasValue) membership.EndDate = DateTime.SpecifyKind(dto.EndDate.Value.ToUniversalTime(), DateTimeKind.Utc);
        if (dto.IsActive.HasValue) membership.IsActive = dto.IsActive.Value;
        if (dto.Status is not null) membership.Status = dto.Status;
        if (dto.FrozenUntil.HasValue) membership.FrozenUntil = DateTime.SpecifyKind(dto.FrozenUntil.Value.ToUniversalTime(), DateTimeKind.Utc);

        if (membership.EndDate <= membership.StartDate)
        {
            throw ApiException.BadRequest("La date de fin doit être postérieure à la date de début");
        }

        await _db.SaveChangesAsync();
        return membership;
    }

    public async Task<Membership> RemoveAsync(string tenantId, string id)
    {
        var membership = await FindOneAsync(tenantId, id);
        _db.Memberships.Remove(membership);
        await _db.SaveChangesAsync();
        return membership;
    }
}

public record QrTokenResult(string QrToken, int ExpiresInSeconds);
public record ScanCheckInResult(bool Granted, string Status, string Reason, string CheckInId, DateTime? MembershipEndDate);

public class CheckInsService
{
    private readonly AppDbContext _db;
    private readonly IJwtTokenService _jwt;

    public CheckInsService(AppDbContext db, IJwtTokenService jwt)
    {
        _db = db;
        _jwt = jwt;
    }

    public async Task<QrTokenResult> GetQrTokenAsync(string userId)
    {
        var user = await _db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId)
            ?? throw ApiException.NotFound("Utilisateur introuvable");

        var token = _jwt.GenerateCheckInQrToken(user);
        return new QrTokenResult(token, 900);
    }

    public async Task<ScanCheckInResult> ScanQrAsync(string tenantId, string staffUserId, ScanCheckInDto dto)
    {
        var principal = _jwt.ValidateToken(dto.QrToken)
            ?? throw ApiException.BadRequest("QR Code invalide ou expiré");

        if (principal.FindFirst("type")?.Value != "qr-checkin")
        {
            throw ApiException.BadRequest("QR Code non valide pour le pointage");
        }

        var tokenTenantId = principal.FindFirst("tenantId")?.Value;
        var memberUserId = principal.FindFirst("sub")?.Value;
        if (tokenTenantId != tenantId || string.IsNullOrWhiteSpace(memberUserId))
        {
            throw ApiException.Forbidden("Ce QR Code n'appartient pas à votre salle");
        }

        var now = DateTime.UtcNow;
        var activeMembership = await _db.Memberships
            .AsNoTracking()
            .Where(m => m.UserId == memberUserId)
            .OrderByDescending(m => m.EndDate)
            .FirstOrDefaultAsync();

        var granted = activeMembership is not null
            && activeMembership.IsActive
            && activeMembership.Status == "ACTIVE"
            && activeMembership.EndDate >= now;

        var reason = granted
            ? "Accès autorisé"
            : activeMembership is null
                ? "Aucun abonnement actif"
                : activeMembership.Status == "FROZEN"
                    ? "Abonnement suspendu"
                    : "Abonnement expiré";

        var checkIn = new CheckIn
        {
            Id = Guid.NewGuid().ToString(),
            TenantId = tenantId,
            GymId = dto.GymId,
            UserId = memberUserId,
            CheckedInByUserId = staffUserId,
            Status = granted ? "GRANTED" : "DENIED",
            Reason = reason,
            ScannedAt = now,
        };

        _db.CheckIns.Add(checkIn);
        await _db.SaveChangesAsync();

        return new ScanCheckInResult(
            granted,
            checkIn.Status,
            reason,
            checkIn.Id,
            activeMembership?.EndDate
        );
    }

    public async Task<List<CheckIn>> GetRecentAsync(string tenantId, int limit = 50) =>
        await _db.CheckIns
            .AsNoTracking()
            .Where(c => c.TenantId == tenantId)
            .Include(c => c.User)
            .OrderByDescending(c => c.ScannedAt)
            .Take(Math.Clamp(limit, 1, 200))
            .ToListAsync();
}
