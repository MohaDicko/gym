using GymeSaas.Api.Common;
using GymeSaas.Api.Dtos;
using GymeSaas.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GymeSaas.Api.Controllers;

[ApiController]
[Route("gyms")]
[Authorize]
public class GymsController : ControllerBase
{
    private readonly GymsService _gymsService;

    public GymsController(GymsService gymsService) => _gymsService = gymsService;

    [HttpGet]
    public async Task<IActionResult> FindAll() =>
        Ok(await _gymsService.FindAllAsync(User.GetTenantId()));

    [HttpGet("{id}")]
    public async Task<IActionResult> FindOne(string id) =>
        Ok(await _gymsService.FindOneAsync(User.GetTenantId(), id));

    [HttpPost]
    [Authorize(Roles = "ADMIN,MANAGER")]
    public async Task<IActionResult> Create([FromBody] CreateGymDto dto)
    {
        var created = await _gymsService.CreateAsync(User.GetTenantId(), dto);
        return StatusCode(StatusCodes.Status201Created, created);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "ADMIN,MANAGER")]
    public async Task<IActionResult> Update(string id, [FromBody] UpdateGymDto dto) =>
        Ok(await _gymsService.UpdateAsync(User.GetTenantId(), id, dto));

    [HttpDelete("{id}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Remove(string id) =>
        Ok(await _gymsService.RemoveAsync(User.GetTenantId(), id));
}

[ApiController]
[Route("classes")]
[Authorize]
public class ClassesController : ControllerBase
{
    private readonly ClassesService _classesService;

    public ClassesController(ClassesService classesService) => _classesService = classesService;

    [HttpGet]
    public async Task<IActionResult> FindAll() =>
        Ok(await _classesService.FindAllAsync(User.GetTenantId()));

    [HttpGet("{id}")]
    public async Task<IActionResult> FindOne(string id) =>
        Ok(await _classesService.FindOneAsync(User.GetTenantId(), id));

    [HttpPost]
    [Authorize(Roles = "ADMIN,MANAGER")]
    public async Task<IActionResult> Create([FromBody] CreateClassDto dto)
    {
        var created = await _classesService.CreateAsync(User.GetTenantId(), dto);
        return StatusCode(StatusCodes.Status201Created, created);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "ADMIN,MANAGER")]
    public async Task<IActionResult> Update(string id, [FromBody] UpdateClassDto dto) =>
        Ok(await _classesService.UpdateAsync(User.GetTenantId(), id, dto));

    [HttpDelete("{id}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Remove(string id) =>
        Ok(await _classesService.RemoveAsync(User.GetTenantId(), id));
}

[ApiController]
[Route("bookings")]
[Authorize]
public class BookingsController : ControllerBase
{
    private readonly BookingsService _bookingsService;

    public BookingsController(BookingsService bookingsService) => _bookingsService = bookingsService;

    [HttpGet]
    public async Task<IActionResult> FindAll()
    {
        var role = User.GetRole();
        if (role is "ADMIN" or "MANAGER")
        {
            return Ok(await _bookingsService.FindAllAsync(User.GetTenantId()));
        }
        return Ok(await _bookingsService.FindByUserAsync(User.GetTenantId(), User.GetUserId()));
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> FindOne(string id)
    {
        var booking = await _bookingsService.FindOneAsync(User.GetTenantId(), id);
        if (User.GetRole() is not ("ADMIN" or "MANAGER") && booking.UserId != User.GetUserId())
        {
            throw ApiException.Forbidden("Accès refusé à cette réservation");
        }
        return Ok(booking);
    }

    [HttpGet("user/{userId}")]
    public async Task<IActionResult> FindByUser(string userId)
    {
        if (User.GetRole() is not ("ADMIN" or "MANAGER") && userId != User.GetUserId())
        {
            throw ApiException.Forbidden("Vous ne pouvez consulter que vos propres réservations");
        }
        return Ok(await _bookingsService.FindByUserAsync(User.GetTenantId(), userId));
    }

    [HttpGet("class/{classId}")]
    [Authorize(Roles = "ADMIN,MANAGER")]
    public async Task<IActionResult> FindByClass(string classId) =>
        Ok(await _bookingsService.FindByClassAsync(User.GetTenantId(), classId));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateBookingDto dto)
    {
        var created = await _bookingsService.CreateAsync(User.GetTenantId(), User.GetUserId(), User.GetRole(), dto);
        return StatusCode(StatusCodes.Status201Created, created);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateStatus(string id, [FromBody] UpdateBookingDto dto) =>
        Ok(await _bookingsService.UpdateStatusAsync(User.GetTenantId(), User.GetUserId(), User.GetRole(), id, dto));

    [HttpDelete("{id}")]
    public async Task<IActionResult> Remove(string id) =>
        Ok(await _bookingsService.RemoveAsync(User.GetTenantId(), User.GetUserId(), User.GetRole(), id));
}

[ApiController]
[Route("memberships")]
[Authorize]
public class MembershipsController : ControllerBase
{
    private readonly MembershipsService _membershipsService;

    public MembershipsController(MembershipsService membershipsService) => _membershipsService = membershipsService;

    [HttpGet]
    [Authorize(Roles = "ADMIN,MANAGER")]
    public async Task<IActionResult> FindAll() =>
        Ok(await _membershipsService.FindAllAsync(User.GetTenantId()));

    [HttpGet("{id}")]
    public async Task<IActionResult> FindOne(string id)
    {
        var membership = await _membershipsService.FindOneAsync(User.GetTenantId(), id);
        if (User.GetRole() is not ("ADMIN" or "MANAGER") && membership.UserId != User.GetUserId())
        {
            throw ApiException.Forbidden("Accès refusé à cet abonnement");
        }
        return Ok(membership);
    }

    [HttpGet("user/{userId}")]
    public async Task<IActionResult> FindByUser(string userId)
    {
        if (User.GetRole() is not ("ADMIN" or "MANAGER") && userId != User.GetUserId())
        {
            throw ApiException.Forbidden("Vous ne pouvez consulter que vos propres abonnements");
        }
        return Ok(await _membershipsService.FindByUserAsync(User.GetTenantId(), userId));
    }

    [HttpPost]
    [Authorize(Roles = "ADMIN,MANAGER")]
    public async Task<IActionResult> Create([FromBody] CreateMembershipDto dto)
    {
        var created = await _membershipsService.CreateAsync(User.GetTenantId(), dto);
        return StatusCode(StatusCodes.Status201Created, created);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "ADMIN,MANAGER")]
    public async Task<IActionResult> Update(string id, [FromBody] UpdateMembershipDto dto) =>
        Ok(await _membershipsService.UpdateAsync(User.GetTenantId(), id, dto));

    [HttpDelete("{id}")]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Remove(string id) =>
        Ok(await _membershipsService.RemoveAsync(User.GetTenantId(), id));
}
