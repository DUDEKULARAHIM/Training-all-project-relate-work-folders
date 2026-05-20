using System.Security.Claims;
using MediCore.Api.DTOs.AppointmentDtos;
using MediCore.Api.Services.AppointmentServices;
using MediCore.Domain.Enum;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace MediCore.Api.Controllers
{
    [Authorize(Roles = nameof(RoleOption.Doctor))]
    [Route("api/v1/[controller]")]
    [ApiController]
    public class ScheduleController : ControllerBase
    {
        private readonly IAppointmentService _service;

        public ScheduleController(IAppointmentService service)
        {
            _service = service;
        }

        /// <summary>
        /// Doctor creates one or more schedule slots for themselves.
        /// DoctorId is resolved server-side from the JWT NameIdentifier.
        /// </summary>
        [HttpPost("Create")]
        [ProducesResponseType(typeof(CreateScheduleResponseDto), StatusCodes.Status201Created)]
        [ProducesResponseType(typeof(string), StatusCodes.Status400BadRequest)]
        [ProducesResponseType(typeof(string), StatusCodes.Status404NotFound)]
        public async Task<IActionResult> CreateSchedules([FromBody] CreateScheduleRequestDto dto)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrWhiteSpace(userIdClaim) || !int.TryParse(userIdClaim, out var doctorId))
            {
                return Unauthorized("Invalid user identifier.");
            }

            try
            {
                var result = await _service.CreateSchedulesAsync(doctorId, dto);
                return StatusCode(StatusCodes.Status201Created, result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { error = ex.Message });
            }
        }
    }
}
