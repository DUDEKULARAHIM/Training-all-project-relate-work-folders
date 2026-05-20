
using Microsoft.AspNetCore.Mvc;
using MediCore.Api.DTOs.UserDtos;
using MediCore.Api.Services.UserServices;
using MediCore.Api.Services;

namespace MediCore.Api.Controllers
{
    // All routes in this controller are prefixed with api/v1/user.
    // [controller] is replaced by the class name without the "Controller" suffix.
    [Route("api/v1/[controller]")]

    // Enables automatic model binding inference, validation, and standardized error responses.
    // Because of this, [FromBody] is not needed on action parameters — ASP.NET infers it automatically.
    [ApiController]
    public class UserController : ControllerBase
    {
        private readonly IUserService _userService;

        // IUserService is injected by the DI container.
        // Using the interface instead of the concrete class keeps the controller
        // loosely coupled and easy to unit test with a mock service.
        public UserController(IUserService userService)
        {
            _userService = userService;
        }

        // POST api/v1/user/register
        // Registers a new user with the default role of Patient.
        //
        // ProducesResponseType attributes document the possible HTTP responses
        // for Swagger/OpenAPI — they have no effect on runtime behavior.
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        [HttpPost("register")]
        public async Task<IActionResult> Register(UserRegisterDto dto)
        {
            try
            {
                await _userService.UserRegisterAsync(dto);

                // 200 OK — registration succeeded, return a success message.
                return Ok(new { message = "User registered successfully." });
            }
            catch (ArgumentException ex)
            {
                // Thrown by the service when input format is invalid (email, password, phone).
                // Mapped to 400 Bad Request — the client sent bad data and should fix it.
                return BadRequest(new { error = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                // Thrown by the service when the email is already registered.
                // Mapped to 409 Conflict — the resource already exists.
                return Conflict(new { error = ex.Message });
            }
        }
    }
}


