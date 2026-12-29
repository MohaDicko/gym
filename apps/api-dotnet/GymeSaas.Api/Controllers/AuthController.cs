using GymeSaas.Api.Common;
using GymeSaas.Api.Dtos;
using GymeSaas.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace GymeSaas.Api.Controllers;

[ApiController]
[Route("auth")]
public class AuthController : ControllerBase
{
    private readonly AuthService _authService;
    private readonly IWebHostEnvironment _env;

    public AuthController(AuthService authService, IWebHostEnvironment env)
    {
        _authService = authService;
        _env = env;
    }

    private void SetAuthCookie(string token)
    {
        Response.Cookies.Append("token", token, new CookieOptions
        {
            HttpOnly = true,
            Secure = !_env.IsDevelopment(),
            SameSite = SameSiteMode.Lax,
            Expires = DateTimeOffset.UtcNow.AddDays(7),
            Path = "/",
        });
    }

    [HttpPost("login")]
    [EnableRateLimiting("auth-login")]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        var result = await _authService.LoginAsync(dto);
        SetAuthCookie(result.AccessToken);
        return Ok(result);
    }

    [HttpPost("register")]
    [EnableRateLimiting("auth-strict")]
    public async Task<IActionResult> Register([FromBody] RegisterDto dto)
    {
        var result = await _authService.RegisterAsync(dto);
        SetAuthCookie(result.AccessToken);
        return StatusCode(StatusCodes.Status201Created, result);
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> Me()
    {
        var user = await _authService.GetMeAsync(User.GetUserId());
        return Ok(user);
    }

    [HttpGet("users")]
    [Authorize(Roles = "ADMIN,MANAGER")]
    public async Task<IActionResult> Users()
    {
        var users = await _authService.GetTenantUsersAsync(User.GetTenantId());
        return Ok(users);
    }

    [HttpPost("profile")]
    [Authorize]
    public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileDto dto)
    {
        var updated = await _authService.UpdateProfileAsync(User.GetUserId(), dto);
        return Ok(updated);
    }

    [HttpPost("change-password")]
    [Authorize]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto dto)
    {
        await _authService.ChangePasswordAsync(User.GetUserId(), dto);
        return Ok(new { success = true });
    }

    [HttpPost("logout")]
    public IActionResult Logout()
    {
        Response.Cookies.Delete("token", new CookieOptions
        {
            HttpOnly = true,
            Secure = !_env.IsDevelopment(),
            SameSite = SameSiteMode.Lax,
            Path = "/",
        });
        return Ok(new { message = "Déconnecté avec succès" });
    }

    [HttpPost("invite-member")]
    [Authorize(Roles = "ADMIN,MANAGER")]
    public async Task<IActionResult> InviteMember([FromBody] InviteMemberDto dto)
    {
        var member = await _authService.InviteMemberAsync(User.GetTenantId(), dto);
        return StatusCode(StatusCodes.Status201Created, member);
    }

    [HttpPost("forgot-password")]
    [EnableRateLimiting("auth-strict")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordDto dto)
    {
        await _authService.ForgotPasswordAsync(dto.Email);
        return Ok(new { message = "Si cet email existe, un lien de réinitialisation a été envoyé." });
    }

    [HttpPost("reset-password")]
    [EnableRateLimiting("auth-strict")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordDto dto)
    {
        await _authService.ResetPasswordAsync(dto.Token, dto.NewPassword);
        return Ok(new { message = "Mot de passe réinitialisé avec succès." });
    }
}
