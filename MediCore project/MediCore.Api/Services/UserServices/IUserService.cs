using MediCore.Api.DTOs.UserDtos;
namespace MediCore.Api.Services;

public interface IUserService
{
    Task UserRegisterAsync(UserRegisterDto dto);
    Task<List<UserResponseDto>> GetAllUsersAsync();
    Task UpdateUserAsync(int id, UpdateUserDto updateUserDto);
    
    Task<UserResponseDto?> GetUserByIdAsync(int userId);
}
