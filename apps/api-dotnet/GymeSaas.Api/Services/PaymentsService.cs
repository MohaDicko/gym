using GymeSaas.Api.Common;
using GymeSaas.Api.Data;
using GymeSaas.Api.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Stripe;
using Stripe.Checkout;

namespace GymeSaas.Api.Services;

public class PaymentsService
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _configuration;
    private readonly StripeClient _stripeClient;

    // Tarifs mensuels par défaut en Franc CFA (XOF — devise sans décimales UEMOA / Mali & Sahel)
    private static readonly Dictionary<string, long> PlanPricesXof = new(StringComparer.OrdinalIgnoreCase)
    {
        ["BASIC"] = 15000,   // 15 000 FCFA / mois
        ["PREMIUM"] = 30000, // 30 000 FCFA / mois
        ["VIP"] = 50000,     // 50 000 FCFA / mois
    };

    public PaymentsService(AppDbContext db, IConfiguration configuration)
    {
        _db = db;
        _configuration = configuration;
        var secretKey = configuration["STRIPE_SECRET_KEY"] ?? "sk_test_placeholder";
        _stripeClient = new StripeClient(secretKey);
    }

    public async Task<object> CreateCheckoutSessionAsync(string userId, string plan, string frontendUrl)
    {
        var amount = PlanPricesXof.TryGetValue(plan, out var price) ? price : PlanPricesXof["BASIC"];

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
                SuccessUrl = $"{frontendUrl.TrimEnd('/')}/success?session_id={{CHECKOUT_SESSION_ID}}",
                CancelUrl = $"{frontendUrl.TrimEnd('/')}/cancel",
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
            throw ApiException.Internal(ex.Message);
        }
    }

    /// <summary>
    /// Enregistre un paiement local Mali / Sahel (Orange Money, Moov Money, Wave, Sama Money ou Espèces)
    /// et active ou prolonge immédiatement l'abonnement du membre dans le tenant.
    /// </summary>
    public async Task<object> RecordLocalPaymentAsync(string tenantId, Dtos.RecordLocalPaymentDto dto)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == dto.UserId && u.TenantId == tenantId)
            ?? throw ApiException.NotFound("Membre introuvable dans cette salle");

        var unitPrice = PlanPricesXof.TryGetValue(dto.Plan, out var price) ? price : PlanPricesXof["BASIC"];
        var totalAmount = unitPrice * dto.DurationMonths;

        var now = DateTime.UtcNow;
        var existing = await _db.Memberships.FirstOrDefaultAsync(m => m.UserId == user.Id);
        Membership membership;

        if (existing is not null)
        {
            var baseDate = existing.IsActive && existing.EndDate > now ? existing.EndDate : now;
            existing.Plan = dto.Plan.ToUpperInvariant();
            existing.IsActive = true;
            existing.StartDate = existing.IsActive ? existing.StartDate : now;
            existing.EndDate = baseDate.AddMonths(dto.DurationMonths);
            membership = existing;
        }
        else
        {
            membership = new Membership
            {
                Id = Guid.NewGuid().ToString(),
                UserId = user.Id,
                Plan = dto.Plan.ToUpperInvariant(),
                IsActive = true,
                StartDate = now,
                EndDate = now.AddMonths(dto.DurationMonths),
                CreatedAt = now,
            };
            _db.Memberships.Add(membership);
        }

        await _db.SaveChangesAsync();

        return new
        {
            status = "PAID",
            currency = "XOF",
            amount = totalAmount,
            provider = dto.Provider,
            phoneNumber = dto.PhoneNumber,
            transactionRef = dto.TransactionRef ?? $"ML-{Guid.NewGuid().ToString("N")[..8].ToUpperInvariant()}",
            membership,
        };
    }

    public async Task<object> CreateCustomerPortalSessionAsync(string userId, string frontendUrl)
    {
        try
        {
            var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user is null || string.IsNullOrWhiteSpace(user.StripeCustomerId))
            {
                return new { url = $"{frontendUrl.TrimEnd('/')}/dashboard/memberships?portal=demo" };
            }

            var service = new Stripe.BillingPortal.SessionService(_stripeClient);
            var session = await service.CreateAsync(new Stripe.BillingPortal.SessionCreateOptions
            {
                Customer = user.StripeCustomerId,
                ReturnUrl = $"{frontendUrl.TrimEnd('/')}/dashboard/memberships",
            });

            return new { url = session.Url };
        }
        catch (Exception ex)
        {
            throw ApiException.Internal(ex.Message);
        }
    }

    public async Task HandleWebhookAsync(string rawBody, string? signature)
    {
        var webhookSecret = _configuration["STRIPE_WEBHOOK_SECRET"];
        Event stripeEvent;

        try
        {
            stripeEvent = !string.IsNullOrWhiteSpace(webhookSecret)
                ? EventUtility.ConstructEvent(rawBody, signature, webhookSecret)
                : EventUtility.ParseEvent(rawBody);
        }
        catch (Exception ex)
        {
            throw ApiException.BadRequest($"Webhook Error: {ex.Message}");
        }

        if (stripeEvent.Type == EventTypes.CheckoutSessionCompleted)
        {
            var session = stripeEvent.Data.Object as Session;
            if (session?.Metadata is not null &&
                session.Metadata.TryGetValue("userId", out var userId) &&
                session.Metadata.TryGetValue("plan", out var plan))
            {
                if (!string.IsNullOrWhiteSpace(session.CustomerId))
                {
                    var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId);
                    if (user is not null)
                    {
                        user.StripeCustomerId = session.CustomerId;
                    }
                }

                var now = DateTime.UtcNow;
                var endDate = now.AddMonths(1);
                var existing = await _db.Memberships.FirstOrDefaultAsync(m => m.UserId == userId);
                if (existing is not null)
                {
                    existing.Plan = plan;
                    existing.IsActive = true;
                    existing.StartDate = now;
                    existing.EndDate = endDate;
                }
                else
                {
                    _db.Memberships.Add(new Membership
                    {
                        Id = Guid.NewGuid().ToString(),
                        UserId = userId,
                        Plan = plan,
                        IsActive = true,
                        StartDate = now,
                        EndDate = endDate,
                        CreatedAt = now,
                    });
                }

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
                    var membership = await _db.Memberships.FirstOrDefaultAsync(m => m.UserId == user.Id);
                    if (membership is not null)
                    {
                        membership.IsActive = false;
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
                    var membership = await _db.Memberships.FirstOrDefaultAsync(m => m.UserId == user.Id);
                    if (membership is not null)
                    {
                        var periodEnd = subscription.Items?.Data?.FirstOrDefault()?.CurrentPeriodEnd
                            ?? DateTime.UtcNow.AddDays(30);
                        membership.IsActive = true;
                        membership.EndDate = DateTime.SpecifyKind(periodEnd.ToUniversalTime(), DateTimeKind.Utc);
                        await _db.SaveChangesAsync();
                    }
                }
            }
        }
    }
}
