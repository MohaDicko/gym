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
        var cls = new GymClass
        {
            Id = Guid.NewGuid().ToString(),
            Name = dto.Name,
            Description = dto.Description,
            Schedule = DateTime.SpecifyKind(dto.Schedule.ToUniversalTime(), DateTimeKind.Utc),
            Capacity = dto.Capacity,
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

    public async Task<Booking> CreateAsync(string tenantId, CreateBookingDto dto)
    {
        var cls = await _db.Classes
            .Include(c => c.Bookings)
            .FirstOrDefaultAsync(c => c.Id == dto.ClassId && c.TenantId == tenantId)
            ?? throw ApiException.NotFound($"Class with id {dto.ClassId} not found");

        if (cls.Bookings.Count >= cls.Capacity)
        {
            throw ApiException.BadRequest("This class is full, no more bookings available");
        }

        var existing = await _db.Bookings.AnyAsync(b =>
            b.ClassId == dto.ClassId &&
            b.UserId == dto.UserId &&
            b.User != null && b.User.TenantId == tenantId);

        if (existing)
        {
            throw ApiException.BadRequest("User already booked this class");
        }

        var booking = new Booking
        {
            Id = Guid.NewGuid().ToString(),
            ClassId = dto.ClassId,
            UserId = dto.UserId,
            Status = string.IsNullOrWhiteSpace(dto.Status) ? "CONFIRMED" : dto.Status,
            CreatedAt = DateTime.UtcNow,
        };

        _db.Bookings.Add(booking);
        await _db.SaveChangesAsync();

        return await FindOneAsync(tenantId, booking.Id);
    }

    public async Task<Booking> RemoveAsync(string tenantId, string id)
    {
        var booking = await FindOneAsync(tenantId, id);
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
            .ToListAsync();

    public async Task<Membership> CreateAsync(string tenantId, CreateMembershipDto dto)
    {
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
