using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading.RateLimiting;
using GymeSaas.Api.Common;
using GymeSaas.Api.Data;
using GymeSaas.Api.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

// ── Port configuration ───────────────────────────────────────────────────────
var port = builder.Configuration["PORT"] ?? "3001";
if (string.IsNullOrWhiteSpace(Environment.GetEnvironmentVariable("ASPNETCORE_URLS")))
{
    builder.WebHost.UseUrls($"http://0.0.0.0:{port}");
}

// ── Database (PostgreSQL via Npgsql) ─────────────────────────────────────────
var rawDbUrl = builder.Configuration["DATABASE_URL"]
    ?? builder.Configuration.GetConnectionString("DefaultConnection")
    ?? string.Empty;
var connectionString = DatabaseUrlHelper.BuildConnectionString(rawDbUrl);

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(connectionString));

// ── Services ─────────────────────────────────────────────────────────────────
builder.Services.AddHttpClient("Resend");
builder.Services.AddSingleton<IJwtTokenService, JwtTokenService>();
builder.Services.AddScoped<IMailService, MailService>();
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<GymsService>();
builder.Services.AddScoped<ClassesService>();
builder.Services.AddScoped<BookingsService>();
builder.Services.AddScoped<MembershipsService>();
builder.Services.AddScoped<PaymentsService>();
builder.Services.AddScoped<CheckInsService>();
builder.Services.AddScoped<SuperAdminService>();

// ── Authentication (Fail-fast JWT_SECRET in Production + HttpOnly Cookie) ────
var jwtSecret = JwtTokenService.ResolveJwtSecret(builder.Configuration, requireStrongInProduction: true);
var signingKey = JwtTokenService.BuildSigningKey(jwtSecret);

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = JwtTokenService.Issuer,
            ValidateAudience = true,
            ValidAudience = JwtTokenService.Audience,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = signingKey,
            ValidateLifetime = true,
            RoleClaimType = "role",
            NameClaimType = "sub",
            ClockSkew = TimeSpan.FromMinutes(1),
        };
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                if (string.IsNullOrEmpty(context.Token) &&
                    context.Request.Cookies.TryGetValue("token", out var cookieToken))
                {
                    context.Token = cookieToken;
                }
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization();

// ── IP-Partitioned Rate Limiting (prevents global DoS) ───────────────────────
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

    options.AddPolicy("auth-login", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                Window = TimeSpan.FromMinutes(1),
                PermitLimit = 10,
                QueueLimit = 0,
            }));

    options.AddPolicy("auth-strict", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                Window = TimeSpan.FromMinutes(1),
                PermitLimit = 5,
                QueueLimit = 0,
            }));
});

// ── CORS ─────────────────────────────────────────────────────────────────────
var frontendOrigin = builder.Configuration["FRONTEND_URL"] ?? "http://localhost:3000";
builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy.WithOrigins(frontendOrigin.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
              .AllowCredentials()
              .WithMethods("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS")
              .WithHeaders("Content-Type", "Authorization", "x-tenant-id");
    });
});

// ── Reverse Proxy support for OVH VPS (Caddy / Nginx) ────────────────────────
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.ForwardLimit = 1;
});

// ── Compression Brotli/Gzip (3G/4G Mali & Sahel) ─────────────────────────────
builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
});

// ── Controllers, JSON camelCase & unified validation error format ────────────
builder.Services
    .AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
        options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
    })
    .ConfigureApiBehaviorOptions(options =>
    {
        options.InvalidModelStateResponseFactory = context =>
        {
            var errors = context.ModelState.Values
                .SelectMany(v => v.Errors)
                .Select(e => e.ErrorMessage)
                .Where(m => !string.IsNullOrWhiteSpace(m))
                .ToList();

            var message = errors.Count > 0 ? string.Join("; ", errors) : "Données invalides";
            return new BadRequestObjectResult(new { statusCode = 400, message, errors });
        };
    });

// ── Swagger / OpenAPI (Development or explicit ENABLE_SWAGGER=true only) ─────
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "GymeFit — API (.NET 9)",
        Version = "1.0",
        Description = "API REST multi-tenant ASP.NET Core 9 pour la gestion de salles de sport (Mali & Sahel).",
    });

    options.AddSecurityDefinition("JWT", new OpenApiSecurityScheme
    {
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Entrez votre token JWT",
    });

    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "JWT" }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

// ── Auto-apply EF Core migrations on startup when AUTO_MIGRATE=true ──────────
if (string.Equals(builder.Configuration["AUTO_MIGRATE"], "true", StringComparison.OrdinalIgnoreCase))
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();

    const int maxRetries = 5;
    for (var attempt = 1; attempt <= maxRetries; attempt++)
    {
        try
        {
            logger.LogInformation("Applying EF Core migrations (attempt {Attempt}/{Max})...", attempt, maxRetries);
            await db.Database.MigrateAsync();
            logger.LogInformation("EF Core migrations applied successfully.");
            break;
        }
        catch (Exception ex) when (attempt < maxRetries)
        {
            logger.LogWarning(ex, "Database not ready yet, retrying in 3s...");
            await Task.Delay(TimeSpan.FromSeconds(3));
        }
    }

    // Bootstrap optionnel du compte SUPER_ADMIN via variables d'environnement (.env)
    var superAdminEmail = builder.Configuration["SUPER_ADMIN_EMAIL"];
    var superAdminPassword = builder.Configuration["SUPER_ADMIN_PASSWORD"];
    if (!string.IsNullOrWhiteSpace(superAdminEmail) && !string.IsNullOrWhiteSpace(superAdminPassword))
    {
        var exists = await db.Users.AnyAsync(u => u.Email == superAdminEmail);
        if (!exists)
        {
            var platformTenant = new GymeSaas.Api.Domain.Entities.Tenant
            {
                Id = Guid.NewGuid().ToString(),
                Name = "GymeFit Platform HQ",
                SaasPlan = "RESEAU",
                SaasStatus = "ACTIVE",
                MonthlyFeeXof = 0,
                CreatedAt = DateTime.UtcNow,
            };
            var superAdmin = new GymeSaas.Api.Domain.Entities.User
            {
                Id = Guid.NewGuid().ToString(),
                Email = superAdminEmail,
                Password = BCrypt.Net.BCrypt.HashPassword(superAdminPassword, 10),
                FirstName = "Super",
                LastName = "Admin",
                Role = "SUPER_ADMIN",
                TenantId = platformTenant.Id,
                CreatedAt = DateTime.UtcNow,
            };
            db.Tenants.Add(platformTenant);
            db.Users.Add(superAdmin);
            await db.SaveChangesAsync();
            logger.LogInformation("SUPER_ADMIN account bootstrapped for {Email}.", superAdminEmail);
        }
    }
}

app.UseForwardedHeaders();
app.UseResponseCompression();
app.UseMiddleware<SecurityHeadersMiddleware>();
app.UseMiddleware<ExceptionHandlingMiddleware>();

app.UseCors("FrontendPolicy");
app.UseRateLimiter();

var enableSwagger = app.Environment.IsDevelopment()
    || string.Equals(builder.Configuration["ENABLE_SWAGGER"], "true", StringComparison.OrdinalIgnoreCase);
if (enableSwagger)
{
    app.UseSwagger();
    app.UseSwaggerUI(options =>
    {
        options.RoutePrefix = "api";
        options.SwaggerEndpoint("/swagger/v1/swagger.json", "GymeFit API v1");
    });
}

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
