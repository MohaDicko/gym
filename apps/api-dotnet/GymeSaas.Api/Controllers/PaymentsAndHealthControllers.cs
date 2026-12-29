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

    [HttpGet]
    [Authorize(Roles = "ADMIN,MANAGER")]
    public async Task<IActionResult> List([FromQuery] int limit = 100) =>
        Ok(await _paymentsService.GetTenantPaymentsAsync(User.GetTenantId(), limit));

    [HttpPost("create-checkout-session")]
    [Authorize]
    public async Task<IActionResult> CreateCheckoutSession([FromBody] CreateCheckoutDto dto)
    {
        var result = await _paymentsService.CreateCheckoutSessionAsync(User.GetUserId(), dto.Plan);
        return Ok(result);
    }

    [HttpPost("create-portal-session")]
    [Authorize]
    public async Task<IActionResult> CreatePortalSession()
    {
        var result = await _paymentsService.CreateCustomerPortalSessionAsync(User.GetUserId());
        return Ok(result);
    }

    [HttpPost("local-payment")]
    [Authorize(Roles = "ADMIN,MANAGER")]
    public async Task<IActionResult> RecordLocalPayment([FromBody] RecordLocalPaymentDto dto)
    {
        var result = await _paymentsService.RecordLocalPaymentAsync(User.GetTenantId(), User.GetUserId(), dto);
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
[Route("checkins")]
[Authorize]
public class CheckInsController : ControllerBase
{
    private readonly CheckInsService _checkInsService;

    public CheckInsController(CheckInsService checkInsService) => _checkInsService = checkInsService;

    [HttpGet("qr-token")]
    public async Task<IActionResult> GetQrToken() =>
        Ok(await _checkInsService.GetQrTokenAsync(User.GetUserId()));

    [HttpPost("scan")]
    [Authorize(Roles = "ADMIN,MANAGER")]
    public async Task<IActionResult> Scan([FromBody] ScanCheckInDto dto) =>
        Ok(await _checkInsService.ScanQrAsync(User.GetTenantId(), User.GetUserId(), dto));

    [HttpGet]
    [Authorize(Roles = "ADMIN,MANAGER")]
    public async Task<IActionResult> Recent([FromQuery] int limit = 50) =>
        Ok(await _checkInsService.GetRecentAsync(User.GetTenantId(), limit));
}

[ApiController]
[Route("health")]
public class HealthController : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    public IActionResult Check() => Ok(new { status = "ok", runtime = ".NET 9", timestamp = DateTime.UtcNow });
}
