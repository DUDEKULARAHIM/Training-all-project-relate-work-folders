using System.Security.Claims;
using MediCore.Api.DTOs;
using MediCore.Api.Services;
using MediCore.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MediCore.Api.Controllers;

[Authorize(Roles = $"{nameof(RoleOption.Admin)},{nameof(RoleOption.Patient)},{nameof(RoleOption.Doctor)}")]
[ApiController]
[Route("api/[controller]")]
public class PatientDocumentController : ControllerBase
{
    private readonly IPatientDocumentService _patientDocumentService;

    public PatientDocumentController(IPatientDocumentService patientDocumentService)
    {
        _patientDocumentService = patientDocumentService;
    }

    private string GetPatientIdFromToken()
        => User.FindFirstValue(ClaimTypes.NameIdentifier) ?? string.Empty;

    [HttpPost]
    public async Task<IActionResult> UploadDocument(RequestPatientDocumentDto dto)
    {
        await _patientDocumentService.UploadDocumentAsync(GetPatientIdFromToken(), dto);
        return StatusCode(201, new { success = true, message = "Patient Document created successfully" });
    }

    [Authorize(Roles = nameof(RoleOption.Admin))]
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var documents = await _patientDocumentService.GetAllDocumentAsync();
        return Ok(new { success = true, message = "Successfully Document data fetched.", data = documents });
    }

    [HttpGet("{documentId}")]
    public async Task<IActionResult> GetOne(string documentId)
    {
        var document = await _patientDocumentService.GetDocumentByIdAsync(documentId);
        return Ok(new { success = true, message = "Successfully Document data fetched.", data = document });
    }

    [HttpDelete("{documentId}")]
    public async Task<IActionResult> Delete(string documentId)
    {
        await _patientDocumentService.DeleteDocumentAsync(documentId);
        return StatusCode(202, new { success = true, message = "Successfully document deleted." });
    }

    [HttpGet("GetDocumentByPatientId/{patientId}")]
    public async Task<IActionResult> GetDocumentForPatient(string patientId)
    {
        var result = await _patientDocumentService.GetDocumentByPatientIdAsync(patientId);
        return Ok(new { success = true, message = "Successfully retrieved", data = result });
    }
}
