using MediCore.Domain.Entities;

namespace MediCore.Api.Repositories;

public interface IUserRepository
{
    public interface IUserRepository
    {
        Task<User?> GetUserByEmailAsync(string email);
        Task RegisterUserAsync(User user);
    }
}
