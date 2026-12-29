using GymeSaas.Api.Common;
using GymeSaas.Api.Dtos;
using GymeSaas.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GymeSaas.Api.Controllers;

[ApiController]
[Route("payments")]
public class PaymentsController : ControllerBase
{
    private readonly PaymentsService _paymentsService;

    public PaymentsController(PaymentsService paymentsService) => _paymentsService = paymentsService;

    [HttpPost("create-checkout-session")]
    [Authorize]
    public async Task<IActionResult> CreateCheckoutSession([FromBody] CreateCheckoutDto dto)
    {
        var frontendUrl = Request.Headers.Origin.FirstOrDefault() ?? "http://localhost:3000";
        var result = await _paymentsService.CreateCheckoutSessionAsync(User.GetUserId(), dto.Plan, frontendUrl);
        return Ok(result);
    }

    [HttpPost("create-portal-session")]
    [Authorize]
    public async Task<IActionResult> CreatePortalSession()
    {
        var frontendUrl = Request.Headers.Origin.FirstOrDefault() ?? "http://localhost:3000";
        var result = await _paymentsService.CreateCustomerPortalSessionAsync(User.GetUserId(), frontendUrl);
        return Ok(result);
    }

    [HttpPost("local-payment")]
    [Authorize(Roles = "ADMIN,MANAGER")]
    public async Task<IActionResult> RecordLocalPayment([FromBody] RecordLocalPaymentDto dto)
    {
        var result = await _paymentsService.RecordLocalPaymentAsync(User.GetTenantId(), dto);
        return StatusCode(StatusCodes.Status201Created, result);
    }

    [HttpPost("webhook")]
    [AllowAnonymous]
    public async Task<IActionResult> HandleWebhook()
    {
        using var reader = new StreamReader(Request.Body);
        var rawBody = await reader.ReadToEndAsync();
        var signature = Request.Headers["Stripe-Signature"].FirstOrDefault();

        await _paymentsService.HandleWebhookAsync(rawBody, signature);
        return Ok(new { received = true });
    }
}

[ApiController]
[Route("health")]
public class HealthController : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    public IActionResult Check() => Ok(new { status = "ok", runtime = ".NET 9", timestamp = DateTime.UtcNow });
}
