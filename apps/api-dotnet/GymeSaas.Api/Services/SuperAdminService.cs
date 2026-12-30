using GymeSaas.Api.Common;
using GymeSaas.Api.Data;
using GymeSaas.Api.Domain.Entities;
using GymeSaas.Api.Dtos;
using Microsoft.EntityFrameworkCore;

namespace GymeSaas.Api.Services;

public record TenantBillingSummary(
    string TenantId,
    string TenantName,
    string? City,
    string? ContactPhone,
    string? OwnerEmail,
    string SaasPlan,
    string SaasStatus,
    string EffectiveStatus, // TRIAL | ACTIVE | OVERDUE | SUSPENDED
    long MonthlyFeeXof,
    DateTime? SubscriptionEndDate,
    DateTime? LastPaymentAt,
    int DaysRemaining,
    int DaysOverdue,
    bool IsOverdue,
    bool IsExpiringSoon,
    int GymsCount,
    int UsersCount,
    int PendingPaymentsCount,
    DateTime CreatedAt
);

public record TenantBillingPortalResponse(
    TenantBillingSummary Subscription,
    List<TenantSubscriptionPayment> Payments
);

public record SuperAdminOverviewResponse(
    int TotalTenants,
    int ActiveTenants,
    int TrialTenants,
    int OverdueTenants,
    int SuspendedTenants,
    long MonthlyRecurringRevenueXof,
    long CollectedThisMonthXof,
    long OverdueAmountXof,
    int PendingDeclarationsCount,
    List<TenantBillingSummary> Tenants,
    List<TenantSubscriptionPayment> PendingPayments
);

public class SuperAdminService
{
    private readonly AppDbContext _db;

    public static readonly Dictionary<string, long> SaasPlanPricesXof = new(StringComparer.OrdinalIgnoreCase)
    {
        ["STARTER"] = 15000,
        ["PRO"] = 30000,
        ["RESEAU"] = 50000,
    };

    public SuperAdminService(AppDbContext db) => _db = db;

    public static TenantBillingSummary ComputeSummary(
        Tenant tenant,
        string? ownerEmail,
        int gymsCount,
        int usersCount,
        int pendingPaymentsCount,
        DateTime now)
    {
        var endDate = tenant.SubscriptionEndDate ?? tenant.TrialEndsAt ?? tenant.CreatedAt.AddDays(14);
        var diffDays = (int)Math.Floor((endDate - now).TotalDays);

        string effectiveStatus;
        if (tenant.SaasStatus == "SUSPENDED")
        {
            effectiveStatus = "SUSPENDED";
        }
        else if (endDate < now)
        {
            effectiveStatus = "OVERDUE";
        }
        else
        {
            effectiveStatus = tenant.SaasStatus;
        }

        var isOverdue = effectiveStatus is "OVERDUE" or "SUSPENDED";
        var daysRemaining = diffDays > 0 ? diffDays : 0;
        var daysOverdue = endDate < now ? Math.Max(1, (int)Math.Ceiling((now - endDate).TotalDays)) : 0;
        var isExpiringSoon = !isOverdue && daysRemaining <= 5;

        return new TenantBillingSummary(
            tenant.Id,
            tenant.Name,
            tenant.City,
            tenant.ContactPhone,
            ownerEmail,
            tenant.SaasPlan,
            tenant.SaasStatus,
            effectiveStatus,
            tenant.MonthlyFeeXof,
            endDate,
            tenant.LastPaymentAt,
            daysRemaining,
            daysOverdue,
            isOverdue,
            isExpiringSoon,
            gymsCount,
            usersCount,
            pendingPaymentsCount,
            tenant.CreatedAt
        );
    }

    /// <summary>
    /// Vue globale Super Admin : KPIs SaaS en FCFA, toutes les salles clientes et paiements en attente de validation.
    /// </summary>
    public async Task<SuperAdminOverviewResponse> GetOverviewAsync()
    {
        var now = DateTime.UtcNow;
        var monthStart = new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc);

        var tenants = await _db.Tenants
            .AsNoTracking()
            .Include(t => t.Users)
            .Include(t => t.Gyms)
            .Include(t => t.SubscriptionPayments)
            .OrderByDescending(t => t.CreatedAt)
            .ToListAsync();

        // Exclure le tenant interne éventuel du Super Admin s'il ne contient que des SUPER_ADMIN
        var clientTenants = tenants
            .Where(t => t.Users.Count == 0 || t.Users.Any(u => u.Role != "SUPER_ADMIN"))
            .ToList();

        var summaries = clientTenants.Select(t =>
        {
            var owner = t.Users.FirstOrDefault(u => u.Role == "ADMIN") ?? t.Users.FirstOrDefault();
            var pendingCount = t.SubscriptionPayments.Count(p => p.Status == "PENDING_REVIEW");
            return ComputeSummary(t, owner?.Email, t.Gyms.Count, t.Users.Count, pendingCount, now);
        })
        // Mettre les salles EN RETARD et SUSPENDUES en tête pour action immédiate
        .OrderByDescending(s => s.EffectiveStatus == "OVERDUE")
        .ThenByDescending(s => s.EffectiveStatus == "SUSPENDED")
        .ThenByDescending(s => s.PendingPaymentsCount)
        .ThenBy(s => s.DaysRemaining)
        .ToList();

        var collectedThisMonth = await _db.TenantSubscriptionPayments
            .AsNoTracking()
            .Where(p => p.Status == "PAID" && p.CreatedAt >= monthStart)
            .SumAsync(p => (long?)p.AmountXof) ?? 0;

        var pendingPayments = await _db.TenantSubscriptionPayments
            .AsNoTracking()
            .Where(p => p.Status == "PENDING_REVIEW")
            .Include(p => p.Tenant)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();

        var active = summaries.Count(s => s.EffectiveStatus == "ACTIVE");
        var trial = summaries.Count(s => s.EffectiveStatus == "TRIAL");
        var overdue = summaries.Count(s => s.EffectiveStatus == "OVERDUE");
        var suspended = summaries.Count(s => s.EffectiveStatus == "SUSPENDED");
        var mrr = summaries.Where(s => s.EffectiveStatus == "ACTIVE").Sum(s => s.MonthlyFeeXof);
        var overdueAmount = summaries.Where(s => s.EffectiveStatus == "OVERDUE").Sum(s => s.MonthlyFeeXof);

        return new SuperAdminOverviewResponse(
            TotalTenants: summaries.Count,
            ActiveTenants: active,
            TrialTenants: trial,
            OverdueTenants: overdue,
            SuspendedTenants: suspended,
            MonthlyRecurringRevenueXof: mrr,
            CollectedThisMonthXof: collectedThisMonth,
            OverdueAmountXof: overdueAmount,
            PendingDeclarationsCount: pendingPayments.Count,
            Tenants: summaries,
            PendingPayments: pendingPayments
        );
    }

    /// <summary>
    /// Enregistre directement un paiement SaaS reçu d'une salle cliente (par le Super Admin).
    /// </summary>
    public async Task<TenantSubscriptionPayment> RecordTenantPaymentAsync(
        string tenantId,
        string superAdminUserId,
        RecordTenantSaasPaymentDto dto)
    {
        var tenant = await _db.Tenants.FirstOrDefaultAsync(t => t.Id == tenantId)
            ?? throw ApiException.NotFound("Salle cliente introuvable");

        var now = DateTime.UtcNow;
        var plan = dto.SaasPlan.ToUpperInvariant();
        var unitFee = SaasPlanPricesXof.TryGetValue(plan, out var p) ? p : tenant.MonthlyFeeXof;
        var totalAmount = unitFee * dto.DurationMonths;

        var currentEnd = tenant.SubscriptionEndDate ?? now;
        var baseDate = currentEnd > now ? currentEnd : now;

        tenant.SaasPlan = plan;
        tenant.MonthlyFeeXof = unitFee;
        tenant.SaasStatus = "ACTIVE";
        tenant.SubscriptionEndDate = baseDate.AddMonths(dto.DurationMonths);
        tenant.LastPaymentAt = now;

        var txRef = string.IsNullOrWhiteSpace(dto.TransactionRef)
            ? $"SAAS-{Guid.NewGuid().ToString("N")[..10].ToUpperInvariant()}"
            : dto.TransactionRef.Trim();

        var payment = new TenantSubscriptionPayment
        {
            Id = Guid.NewGuid().ToString(),
            TenantId = tenant.Id,
            RecordedByUserId = superAdminUserId,
            SaasPlan = plan,
            AmountXof = totalAmount,
            Currency = "XOF",
            Provider = dto.Provider,
            PhoneNumber = dto.PhoneNumber,
            TransactionRef = txRef,
            DurationMonths = dto.DurationMonths,
            Status = "PAID",
            Notes = dto.Notes,
            CreatedAt = now,
        };

        _db.TenantSubscriptionPayments.Add(payment);
        await _db.SaveChangesAsync();
        return payment;
    }

    /// <summary>
    /// Valide une déclaration de paiement soumise par le gérant d'une salle (passe PENDING_REVIEW -> PAID et prolonge l'abonnement).
    /// </summary>
    public async Task<TenantSubscriptionPayment> ApproveDeclaredPaymentAsync(string paymentId, string superAdminUserId)
    {
        var payment = await _db.TenantSubscriptionPayments
            .Include(p => p.Tenant)
            .FirstOrDefaultAsync(p => p.Id == paymentId)
            ?? throw ApiException.NotFound("Paiement introuvable");

        if (payment.Status == "PAID")
        {
            return payment;
        }

        var now = DateTime.UtcNow;
        payment.Status = "PAID";
        payment.RecordedByUserId = superAdminUserId;

        if (payment.Tenant is not null)
        {
            var currentEnd = payment.Tenant.SubscriptionEndDate ?? now;
            var baseDate = currentEnd > now ? currentEnd : now;
            payment.Tenant.SaasPlan = payment.SaasPlan;
            payment.Tenant.MonthlyFeeXof = SaasPlanPricesXof.TryGetValue(payment.SaasPlan, out var fee)
                ? fee
                : payment.Tenant.MonthlyFeeXof;
            payment.Tenant.SaasStatus = "ACTIVE";
            payment.Tenant.SubscriptionEndDate = baseDate.AddMonths(payment.DurationMonths);
            payment.Tenant.LastPaymentAt = now;
        }

        await _db.SaveChangesAsync();
        return payment;
    }

    public async Task<TenantSubscriptionPayment> RejectDeclaredPaymentAsync(string paymentId)
    {
        var payment = await _db.TenantSubscriptionPayments.FirstOrDefaultAsync(p => p.Id == paymentId)
            ?? throw ApiException.NotFound("Paiement introuvable");

        payment.Status = "REJECTED";
        await _db.SaveChangesAsync();
        return payment;
    }

    public async Task<Tenant> UpdateTenantStatusAsync(string tenantId, UpdateTenantSaasStatusDto dto)
    {
        var tenant = await _db.Tenants.FirstOrDefaultAsync(t => t.Id == tenantId)
            ?? throw ApiException.NotFound("Salle cliente introuvable");

        if (!string.IsNullOrWhiteSpace(dto.SaasStatus)) tenant.SaasStatus = dto.SaasStatus.ToUpperInvariant();
        if (!string.IsNullOrWhiteSpace(dto.SaasPlan))
        {
            tenant.SaasPlan = dto.SaasPlan.ToUpperInvariant();
            if (!dto.MonthlyFeeXof.HasValue && SaasPlanPricesXof.TryGetValue(tenant.SaasPlan, out var fee))
            {
                tenant.MonthlyFeeXof = fee;
            }
        }
        if (dto.MonthlyFeeXof.HasValue) tenant.MonthlyFeeXof = dto.MonthlyFeeXof.Value;
        if (dto.SubscriptionEndDate.HasValue)
        {
            tenant.SubscriptionEndDate = DateTime.SpecifyKind(dto.SubscriptionEndDate.Value.ToUniversalTime(), DateTimeKind.Utc);
        }

        await _db.SaveChangesAsync();
        return tenant;
    }

    public async Task<List<TenantSubscriptionPayment>> GetAllPaymentsAsync(int limit = 100) =>
        await _db.TenantSubscriptionPayments
            .AsNoTracking()
            .Include(p => p.Tenant)
            .OrderByDescending(p => p.CreatedAt)
            .Take(Math.Clamp(limit, 1, 500))
            .ToListAsync();

    // ─── Portail Abonnement Gérant de Salle (/billing) ───────────────────────

    public async Task<TenantBillingPortalResponse> GetTenantBillingPortalAsync(string tenantId)
    {
        var now = DateTime.UtcNow;
        var tenant = await _db.Tenants
            .AsNoTracking()
            .Include(t => t.Users)
            .Include(t => t.Gyms)
            .Include(t => t.SubscriptionPayments)
            .FirstOrDefaultAsync(t => t.Id == tenantId)
            ?? throw ApiException.NotFound("Organisation introuvable");

        var owner = tenant.Users.FirstOrDefault(u => u.Role == "ADMIN") ?? tenant.Users.FirstOrDefault();
        var pendingCount = tenant.SubscriptionPayments.Count(p => p.Status == "PENDING_REVIEW");
        var summary = ComputeSummary(tenant, owner?.Email, tenant.Gyms.Count, tenant.Users.Count, pendingCount, now);

        var payments = tenant.SubscriptionPayments
            .OrderByDescending(p => p.CreatedAt)
            .ToList();

        return new TenantBillingPortalResponse(summary, payments);
    }

    public async Task<TenantSubscriptionPayment> DeclareTenantPaymentAsync(
        string tenantId,
        string userId,
        DeclareTenantPaymentDto dto)
    {
        var tenant = await _db.Tenants.FirstOrDefaultAsync(t => t.Id == tenantId)
            ?? throw ApiException.NotFound("Organisation introuvable");

        var plan = dto.SaasPlan.ToUpperInvariant();
        var unitFee = SaasPlanPricesXof.TryGetValue(plan, out var p) ? p : tenant.MonthlyFeeXof;
        var totalAmount = unitFee * dto.DurationMonths;

        var refClean = dto.TransactionRef.Trim();
        var refExists = await _db.TenantSubscriptionPayments.AnyAsync(x => x.TransactionRef == refClean);
        if (refExists)
        {
            throw ApiException.Conflict("Cette référence de transaction a déjà été enregistrée.");
        }

        var payment = new TenantSubscriptionPayment
        {
            Id = Guid.NewGuid().ToString(),
            TenantId = tenant.Id,
            RecordedByUserId = userId,
            SaasPlan = plan,
            AmountXof = totalAmount,
            Currency = "XOF",
            Provider = dto.Provider,
            PhoneNumber = dto.PhoneNumber,
            TransactionRef = refClean,
            DurationMonths = dto.DurationMonths,
            Status = "PENDING_REVIEW",
            Notes = dto.Notes,
            CreatedAt = DateTime.UtcNow,
        };

        _db.TenantSubscriptionPayments.Add(payment);
        await _db.SaveChangesAsync();
        return payment;
    }
}
