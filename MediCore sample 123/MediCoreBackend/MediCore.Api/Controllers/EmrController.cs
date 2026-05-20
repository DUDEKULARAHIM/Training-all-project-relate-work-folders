using System.Security.Claims;
using MediCore.Api.Services.EMR;
using MediCore.Api.Services.PatientServices;
using MediCore.Api.Utilities;
using Microsoft.AspNetCore.Mvc;
using MediCore.Api.DTOs.EmrDtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using MediCore.Domain.Enum;

namespace MediCore.Api.Controllers;

[Authorize(Roles = $"{nameof(RoleOption.Admin)},{nameof(RoleOption.Doctor)},{nameof(RoleOption.Patient)}")]
[ApiController]
[Route("api/v1/[controller]")]
public class EmrController : ControllerBase
{
    private readonly IEmrService _emrService;
    private readonly IPatientService _patientService;

    public EmrController(IEmrService emrService, IPatientService patientService)
    {
        _emrService = emrService;
        _patientService = patientService;
    }


    [HttpPost]
    [Authorize(Roles = $"{nameof(RoleOption.Admin)},{nameof(RoleOption.Doctor)}")]
    public async Task<IActionResult> CreateEmr(
        [FromBody] EmrRequestDto request)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var emrId = await _emrService.CreateEmrAsync(request);

        return Ok(new { EmrId = emrId });
    }

    [HttpGet]
    [Authorize(Roles = $"{nameof(RoleOption.Admin)},{nameof(RoleOption.Doctor)},{nameof(RoleOption.Patient)}")]
    public async Task<IActionResult> GetEmr([FromQuery] int? patientId)
    {
        try
        {
            if(patientId == null)
            {
                return BadRequest("PatientId is required");
            }
            var emrs = await _emrService.GetEmrAsync(patientId.Value);
            return Ok(emrs);
        }
        catch (Exception)
        {
            return StatusCode(500, ErrorMessages.EMRNotFound);
        }
    }

    [HttpGet("my")]
    [Authorize(Roles = nameof(RoleOption.Patient))]
    [ProducesResponseType(typeof(IEnumerable<PatientEmrDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetMyEmrs()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrWhiteSpace(userIdClaim) || !int.TryParse(userIdClaim, out var userId))
        {
            return Ok(Array.Empty<PatientEmrDto>());
        }
        return Ok(await ResolvePatientEmrsAsync(userId));
    }

    /// <summary>
    /// Returns the EMRs for the patient profile linked to the given User ID.
    /// Always 200 OK: an empty array is returned if no patient profile or no EMRs exist.
    /// </summary>
    [HttpGet("{userId:int}")]
    [Authorize(Roles = nameof(RoleOption.Patient))]
    [ProducesResponseType(typeof(IEnumerable<PatientEmrDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetEmrsByUserId(int userId)
    {
        return Ok(await ResolvePatientEmrsAsync(userId));
    }

    private async Task<IReadOnlyList<PatientEmrDto>> ResolvePatientEmrsAsync(int userId)
    {
        try
        {
            var patient = await _patientService.GetByIdAsync(userId);
            if (patient == null) return Array.Empty<PatientEmrDto>();
            return await _emrService.GetEmrsForPatientAsync(patient.PatientID);
        }
        catch
        {
            return Array.Empty<PatientEmrDto>();
        }
    }
}
