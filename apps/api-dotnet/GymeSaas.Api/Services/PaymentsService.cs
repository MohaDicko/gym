using GymeSaas.Api.Common;
using GymeSaas.Api.Data;
using GymeSaas.Api.Domain.Entities;
using GymeSaas.Api.Dtos;
using Microsoft.EntityFrameworkCore;
using Stripe;
using Stripe.Checkout;

namespace GymeSaas.Api.Services;

public class PaymentsService
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _configuration;
    private readonly ILogger<PaymentsService> _logger;
    private readonly StripeClient _stripeClient;

    // Tarifs mensuels en Franc CFA (XOF — devise sans décimales UEMOA / Mali & Sahel)
    private static readonly Dictionary<string, long> PlanPricesXof = new(StringComparer.OrdinalIgnoreCase)
    {
        ["BASIC"] = 15000,   // 15 000 FCFA / mois
        ["PREMIUM"] = 30000, // 30 000 FCFA / mois
        ["VIP"] = 50000,     // 50 000 FCFA / mois
    };

    public PaymentsService(AppDbContext db, IConfiguration configuration, ILogger<PaymentsService> logger)
    {
        _db = db;
        _configuration = configuration;
        _logger = logger;
        var secretKey = configuration["STRIPE_SECRET_KEY"] ?? "sk_test_placeholder";
        _stripeClient = new StripeClient(secretKey);
    }

    private string GetAllowedFrontendUrl()
    {
        var configured = _configuration["FRONTEND_URL"] ?? "http://localhost:3000";
        return configured.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)[0].TrimEnd('/');
    }

    public async Task<List<Payment>> GetTenantPaymentsAsync(string tenantId, int limit = 100) =>
        await _db.Payments
            .AsNoTracking()
            .Where(p => p.TenantId == tenantId)
            .Include(p => p.User)
            .OrderByDescending(p => p.CreatedAt)
            .Take(Math.Clamp(limit, 1, 500))
            .ToListAsync();

    public async Task<object> CreateCheckoutSessionAsync(string userId, string plan)
    {
        var amount = PlanPricesXof.TryGetValue(plan, out var price) ? price : PlanPricesXof["BASIC"];
        var frontendUrl = GetAllowedFrontendUrl();

        try
        {
            var options = new SessionCreateOptions
            {
                PaymentMethodTypes = new List<string> { "card" },
                LineItems = new List<SessionLineItemOptions>
                {
                    new()
                    {
                        PriceData = new SessionLineItemPriceDataOptions
                        {
                            Currency = "xof",
                            ProductData = new SessionLineItemPriceDataProductDataOptions
                            {
                                Name = $"Abonnement {plan}",
                                Description = $"Accès à la salle de sport en tant que membre {plan} (FCFA)",
                            },
                            UnitAmount = amount,
                            Recurring = new SessionLineItemPriceDataRecurringOptions
                            {
                                Interval = "month",
                            },
                        },
                        Quantity = 1,
                    },
                },
                Mode = "subscription",
                SuccessUrl = $"{frontendUrl}/success?session_id={{CHECKOUT_SESSION_ID}}",
                CancelUrl = $"{frontendUrl}/cancel",
                Metadata = new Dictionary<string, string>
                {
                    ["userId"] = userId,
                    ["plan"] = plan,
                    ["currency"] = "XOF",
                },
            };

            var service = new SessionService(_stripeClient);
            var session = await service.CreateAsync(options);
            return new { url = session.Url, currency = "XOF", amount };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Stripe checkout session failed for user {UserId}", userId);
            throw ApiException.Internal("Impossible d'initialiser le paiement en ligne pour le moment.");
        }
    }

    /// <summary>
    /// Enregistre un paiement local Mali / Sahel (Orange Money, Moov Money, Wave, Sama Money ou Espèces),
    /// persiste l'historique financier dans Payment et active/prolonge l'abonnement.
    /// </summary>
    public async Task<object> RecordLocalPaymentAsync(string tenantId, string recordedByUserId, RecordLocalPaymentDto dto)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == dto.UserId && u.TenantId == tenantId)
            ?? throw ApiException.NotFound("Membre introuvable dans cette salle");

        var unitPrice = PlanPricesXof.TryGetValue(dto.Plan, out var price) ? price : PlanPricesXof["BASIC"];
        var totalAmount = unitPrice * dto.DurationMonths;
        var now = DateTime.UtcNow;

        var existing = await _db.Memberships
            .Where(m => m.UserId == user.Id)
            .OrderByDescending(m => m.EndDate)
            .FirstOrDefaultAsync();

        Membership membership;
        if (existing is not null)
        {
            var wasActive = existing.IsActive && existing.Status == "ACTIVE" && existing.EndDate > now;
            var baseDate = wasActive ? existing.EndDate : now;

            existing.Plan = dto.Plan.ToUpperInvariant();
            existing.StartDate = wasActive ? existing.StartDate : now;
            existing.EndDate = baseDate.AddMonths(dto.DurationMonths);
            existing.IsActive = true;
            existing.Status = "ACTIVE";
            existing.FrozenUntil = null;
            membership = existing;
        }
        else
        {
            membership = new Membership
            {
                Id = Guid.NewGuid().ToString(),
                UserId = user.Id,
                Plan = dto.Plan.ToUpperInvariant(),
                Status = "ACTIVE",
                IsActive = true,
                StartDate = now,
                EndDate = now.AddMonths(dto.DurationMonths),
                CreatedAt = now,
            };
            _db.Memberships.Add(membership);
        }

        var txRef = string.IsNullOrWhiteSpace(dto.TransactionRef)
            ? $"ML-{Guid.NewGuid().ToString("N")[..10].ToUpperInvariant()}"
            : dto.TransactionRef.Trim();

        var payment = new Payment
        {
            Id = Guid.NewGuid().ToString(),
            TenantId = tenantId,
            UserId = user.Id,
            MembershipId = membership.Id,
            RecordedByUserId = recordedByUserId,
            AmountXof = totalAmount,
            Currency = "XOF",
            Provider = dto.Provider,
            PhoneNumber = dto.PhoneNumber,
            TransactionRef = txRef,
            DurationMonths = dto.DurationMonths,
            Status = "PAID",
            CreatedAt = now,
        };

        _db.Payments.Add(payment);
        await _db.SaveChangesAsync();

        return new
        {
            paymentId = payment.Id,
            status = payment.Status,
            currency = payment.Currency,
            amount = payment.AmountXof,
            provider = payment.Provider,
            phoneNumber = payment.PhoneNumber,
            transactionRef = payment.TransactionRef,
            membership,
        };
    }

    public async Task<object> CreateCustomerPortalSessionAsync(string userId)
    {
        var frontendUrl = GetAllowedFrontendUrl();
        try
        {
            var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user is null || string.IsNullOrWhiteSpace(user.StripeCustomerId))
            {
                return new { url = $"{frontendUrl}/dashboard/memberships?portal=demo" };
            }

            var service = new Stripe.BillingPortal.SessionService(_stripeClient);
            var session = await service.CreateAsync(new Stripe.BillingPortal.SessionCreateOptions
            {
                Customer = user.StripeCustomerId,
                ReturnUrl = $"{frontendUrl}/dashboard/memberships",
            });

            return new { url = session.Url };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Stripe portal session failed for user {UserId}", userId);
            throw ApiException.Internal("Impossible d'ouvrir le portail de facturation.");
        }
    }

    public async Task HandleWebhookAsync(string rawBody, string? signature)
    {
        var webhookSecret = _configuration["STRIPE_WEBHOOK_SECRET"];
        var env = _configuration["ASPNETCORE_ENVIRONMENT"] ?? "Production";

        if (string.IsNullOrWhiteSpace(webhookSecret))
        {
            if (string.Equals(env, "Production", StringComparison.OrdinalIgnoreCase))
            {
                throw ApiException.BadRequest("Webhook Stripe non configuré côté serveur.");
            }
        }

        Event stripeEvent;
        try
        {
            stripeEvent = !string.IsNullOrWhiteSpace(webhookSecret)
                ? EventUtility.ConstructEvent(rawBody, signature, webhookSecret)
                : EventUtility.ParseEvent(rawBody);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Invalid Stripe webhook signature");
            throw ApiException.BadRequest("Signature webhook invalide");
        }

        if (stripeEvent.Type == EventTypes.CheckoutSessionCompleted)
        {
            var session = stripeEvent.Data.Object as Session;
            if (session?.Metadata is not null &&
                session.Metadata.TryGetValue("userId", out var userId) &&
                session.Metadata.TryGetValue("plan", out var plan))
            {
                var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId);
                if (user is null) return;

                if (!string.IsNullOrWhiteSpace(session.CustomerId))
                {
                    user.StripeCustomerId = session.CustomerId;
                }

                var now = DateTime.UtcNow;
                var endDate = now.AddMonths(1);
                var existing = await _db.Memberships
                    .Where(m => m.UserId == userId)
                    .OrderByDescending(m => m.EndDate)
                    .FirstOrDefaultAsync();

                Membership membership;
                if (existing is not null)
                {
                    existing.Plan = plan;
                    existing.IsActive = true;
                    existing.Status = "ACTIVE";
                    existing.StartDate = now;
                    existing.EndDate = endDate;
                    membership = existing;
                }
                else
                {
                    membership = new Membership
                    {
                        Id = Guid.NewGuid().ToString(),
                        UserId = userId,
                        Plan = plan,
                        Status = "ACTIVE",
                        IsActive = true,
                        StartDate = now,
                        EndDate = endDate,
                        CreatedAt = now,
                    };
                    _db.Memberships.Add(membership);
                }

                var amount = PlanPricesXof.TryGetValue(plan, out var price) ? price : PlanPricesXof["BASIC"];
                _db.Payments.Add(new Payment
                {
                    Id = Guid.NewGuid().ToString(),
                    TenantId = user.TenantId,
                    UserId = user.Id,
                    MembershipId = membership.Id,
                    AmountXof = amount,
                    Currency = "XOF",
                    Provider = "STRIPE",
                    TransactionRef = $"STR-{session.Id}",
                    DurationMonths = 1,
                    Status = "PAID",
                    CreatedAt = now,
                });

                await _db.SaveChangesAsync();
            }
        }
        else if (stripeEvent.Type == EventTypes.CustomerSubscriptionDeleted ||
                 stripeEvent.Type == EventTypes.CustomerSubscriptionPaused)
        {
            var subscription = stripeEvent.Data.Object as Subscription;
            if (subscription?.CustomerId is not null)
            {
                var user = await _db.Users.FirstOrDefaultAsync(u => u.StripeCustomerId == subscription.CustomerId);
                if (user is not null)
                {
                    var membership = await _db.Memberships
                        .Where(m => m.UserId == user.Id)
                        .OrderByDescending(m => m.EndDate)
                        .FirstOrDefaultAsync();

                    if (membership is not null)
                    {
                        membership.IsActive = false;
                        membership.Status = "CANCELLED";
                        await _db.SaveChangesAsync();
                    }
                }
            }
        }
        else if (stripeEvent.Type == EventTypes.CustomerSubscriptionUpdated)
        {
            var subscription = stripeEvent.Data.Object as Subscription;
            if (subscription?.CustomerId is not null && subscription.Status == "active")
            {
                var user = await _db.Users.FirstOrDefaultAsync(u => u.StripeCustomerId == subscription.CustomerId);
                if (user is not null)
                {
                    var membership = await _db.Memberships
                        .Where(m => m.UserId == user.Id)
                        .OrderByDescending(m => m.EndDate)
                        .FirstOrDefaultAsync();

                    if (membership is not null)
                    {
                        var periodEnd = subscription.Items?.Data?.FirstOrDefault()?.CurrentPeriodEnd
                            ?? DateTime.UtcNow.AddDays(30);
                        membership.IsActive = true;
                        membership.Status = "ACTIVE";
                        membership.EndDate = DateTime.SpecifyKind(periodEnd.ToUniversalTime(), DateTimeKind.Utc);
                        await _db.SaveChangesAsync();
                    }
                }
            }
        }
    }
}
