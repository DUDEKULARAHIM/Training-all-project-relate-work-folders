using System.Security.Claims;
using MediCore.Api.DTOs.LabTestDto;
using MediCore.Api.Repositories.LabTestRepository;
using MediCore.Api.Services.LabTestServices;
using MediCore.Api.Services.PatientServices;
using MediCore.Domain.Enum;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace MediCore.Api.Controllers
{
    [Route("api/v1/[controller]")]
    [ApiController]
    public class LabTestController : ControllerBase
    {
        private readonly ILabTestService _labTestService;
        private readonly IPatientService _patientService;
        public LabTestController(ILabTestService labTestService, IPatientService patientService)
        {
            _labTestService = labTestService;
            _patientService = patientService;
        }
        [Authorize(Roles = nameof(RoleOption.Doctor))]
        [HttpPost("lab/tests/")]       
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> CreateLabTest(LabTestRequestDto labTest)
        {
            try
            {   
                var doctorId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if(string.IsNullOrEmpty(doctorId))
                {
                    return BadRequest(new { Message = "Doctor ID is missing." });
                }
                int id = int.Parse(doctorId);
                var labTestID = await _labTestService.AddLabTestAsync(labTest,id);
                return Created($"/api/v1/lab/tests/{labTestID}", new { LabTestID = labTestID, Message = "Lab test created successfully." });
            }
            catch(KeyNotFoundException ex)
            {
                return NotFound(new { Message = ex.Message });
            }
            catch(Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }
        [Authorize(Roles = nameof(RoleOption.Patient))]
        [HttpGet("my")]
        [ProducesResponseType(typeof(IEnumerable<PatientLabTestDto>), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetMyLabTests()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrWhiteSpace(userIdClaim) || !int.TryParse(userIdClaim, out var userId))
            {
                return Ok(Array.Empty<PatientLabTestDto>());
            }
            try
            {
                var patient = await _patientService.GetByIdAsync(userId);
                if (patient == null) return Ok(Array.Empty<PatientLabTestDto>());
                var result = await _labTestService.GetLabTestsForPatientAsync(patient.PatientID);
                return Ok(result);
            }
            catch
            {
                return Ok(Array.Empty<PatientLabTestDto>());
            }
        }

        [Authorize(Roles = nameof(RoleOption.Lab_Technician))]
        [HttpGet("lab/testStatus")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> ListPendingTests()
        {
            var labTests = await _labTestService.GetPendingLabTestsAsync();
            if (labTests == null || !labTests.Any())
            {
                return NotFound(new { Message = "No lab tests found with the specified status" });
            }
            return Ok(labTests);
        }
    }
}
