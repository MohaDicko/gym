using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace GymeSaas.Api.Services;

public interface IMailService
{
    Task SendWelcomeEmailAsync(string email, string? firstName);
    Task SendPasswordResetEmailAsync(string email, string resetToken);
}

public class MailService : IMailService
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IConfiguration _configuration;
    private readonly ILogger<MailService> _logger;

    public MailService(
        IHttpClientFactory httpClientFactory,
        IConfiguration configuration,
        ILogger<MailService> logger)
    {
        _httpClientFactory = httpClientFactory;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task SendWelcomeEmailAsync(string email, string? firstName)
    {
        var name = string.IsNullOrWhiteSpace(firstName) ? "Nouveau Membre" : firstName;
        var frontendUrl = _configuration["FRONTEND_URL"] ?? "http://localhost:3000";
        var loginUrl = $"{frontendUrl.TrimEnd('/')}/login";

        var html = $"""
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
              <h2>Bienvenue sur Gyme SAAS, {System.Net.WebUtility.HtmlEncode(name)} ! 🏋️</h2>
              <p>Votre compte a été créé avec succès. Vous pouvez désormais vous connecter pour accéder à votre espace.</p>
              <p style="margin-top: 24px;">
                <a href="{loginUrl}" style="background: #2563eb; color: #fff; padding: 12px 20px; border-radius: 6px; text-decoration: none;">
                  Se connecter
                </a>
              </p>
            </div>
            """;

        await SendViaResendAsync(
            from: "Gyme SAAS <onboarding@resend.dev>",
            to: email,
            subject: "Bienvenue sur Gyme SAAS ! 🏋️",
            html: html
        );
    }

    public async Task SendPasswordResetEmailAsync(string email, string resetToken)
    {
        var frontendUrl = _configuration["FRONTEND_URL"] ?? "http://localhost:3000";
        var resetUrl = $"{frontendUrl.TrimEnd('/')}/reset-password?token={Uri.EscapeDataString(resetToken)}";

        var html = $"""
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
              <h2>Réinitialisation de votre mot de passe 🔒</h2>
              <p>Cliquez sur le bouton ci-dessous pour choisir un nouveau mot de passe (valide 1 heure) :</p>
              <p style="margin-top: 24px;">
                <a href="{resetUrl}" style="background: #2563eb; color: #fff; padding: 12px 20px; border-radius: 6px; text-decoration: none;">
                  Réinitialiser mon mot de passe
                </a>
              </p>
              <p style="color: #666; font-size: 12px; margin-top: 24px;">Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.</p>
            </div>
            """;

        await SendViaResendAsync(
            from: "Gyme SAAS <security@resend.dev>",
            to: email,
            subject: "Réinitialisation de votre mot de passe 🔒",
            html: html
        );
    }

    private async Task SendViaResendAsync(string from, string to, string subject, string html)
    {
        var apiKey = _configuration["RESEND_API_KEY"];
        if (string.IsNullOrWhiteSpace(apiKey) || apiKey.StartsWith("re_test_placeholder"))
        {
            _logger.LogInformation("RESEND_API_KEY non configuré — email vers {Email} ({Subject}) ignoré.", to, subject);
            return;
        }

        try
        {
            var client = _httpClientFactory.CreateClient("Resend");
            using var request = new HttpRequestMessage(HttpMethod.Post, "https://api.resend.com/emails");
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);

            var payload = JsonSerializer.Serialize(new { from, to = new[] { to }, subject, html });
            request.Content = new StringContent(payload, Encoding.UTF8, "application/json");

            var response = await client.SendAsync(request);
            if (!response.IsSuccessStatusCode)
            {
                var body = await response.Content.ReadAsStringAsync();
                _logger.LogWarning("Resend API returned {StatusCode}: {Body}", response.StatusCode, body);
            }
            else
            {
                _logger.LogInformation("Email '{Subject}' sent to {Email}", subject, to);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send email to {Email}", to);
        }
    }
}
