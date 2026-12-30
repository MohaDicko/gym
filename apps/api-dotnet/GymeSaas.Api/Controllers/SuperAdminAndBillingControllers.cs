using GymeSaas.Api.Common;
using GymeSaas.Api.Dtos;
using GymeSaas.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GymeSaas.Api.Controllers;

/// <summary>
/// Espace Super Admin : suivi des paiements SaaS de toutes les salles clientes (Tenants).
/// Strictement réservé au rôle SUPER_ADMIN.
/// </summary>
[ApiController]
[Route("super-admin")]
[Authorize(Roles = "SUPER_ADMIN")]
public class SuperAdminController : ControllerBase
{
    private readonly SuperAdminService _superAdminService;

    public SuperAdminController(SuperAdminService superAdminService) => _superAdminService = superAdminService;

    [HttpGet("overview")]
    public async Task<IActionResult> GetOverview() =>
        Ok(await _superAdminService.GetOverviewAsync());

    [HttpGet("payments")]
    public async Task<IActionResult> GetAllPayments([FromQuery] int limit = 100) =>
        Ok(await _superAdminService.GetAllPaymentsAsync(limit));

    [HttpPost("tenants/{tenantId}/payments")]
    public async Task<IActionResult> RecordTenantPayment(string tenantId, [FromBody] RecordTenantSaasPaymentDto dto)
    {
        var payment = await _superAdminService.RecordTenantPaymentAsync(tenantId, User.GetUserId(), dto);
        return StatusCode(StatusCodes.Status201Created, payment);
    }

    [HttpPost("payments/{paymentId}/approve")]
    public async Task<IActionResult> ApprovePayment(string paymentId) =>
        Ok(await _superAdminService.ApproveDeclaredPaymentAsync(paymentId, User.GetUserId()));

    [HttpPost("payments/{paymentId}/reject")]
    public async Task<IActionResult> RejectPayment(string paymentId) =>
        Ok(await _superAdminService.RejectDeclaredPaymentAsync(paymentId));

    [HttpPut("tenants/{tenantId}/status")]
    public async Task<IActionResult> UpdateTenantStatus(string tenantId, [FromBody] UpdateTenantSaasStatusDto dto) =>
        Ok(await _superAdminService.UpdateTenantStatusAsync(tenantId, dto));
}

/// <summary>
/// Portail Abonnement SaaS pour l'Admin / Gérant d'une salle cliente :
/// consulte son statut (à jour, essai, en retard, suspendu) et déclare ses paiements.
/// </summary>
[ApiController]
[Route("billing")]
[Authorize(Roles = "ADMIN,MANAGER,SUPER_ADMIN")]
public class TenantBillingController : ControllerBase
{
    private readonly SuperAdminService _superAdminService;

    public TenantBillingController(SuperAdminService superAdminService) => _superAdminService = superAdminService;

    [HttpGet("status")]
    public async Task<IActionResult> GetMyBillingStatus() =>
        Ok(await _superAdminService.GetTenantBillingPortalAsync(User.GetTenantId()));

    [HttpPost("declare-payment")]
    public async Task<IActionResult> DeclarePayment([FromBody] DeclareTenantPaymentDto dto)
    {
        var payment = await _superAdminService.DeclareTenantPaymentAsync(User.GetTenantId(), User.GetUserId(), dto);
        return StatusCode(StatusCodes.Status201Created, payment);
    }
}
