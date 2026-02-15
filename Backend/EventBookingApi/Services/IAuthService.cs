using EventBookingApi.DTOs;
using EventBookingApi.Models;

namespace EventBookingApi.Services
{
    public interface IAuthService
    {
        Task<User> RegisterAsync(RegisterDto registerDto);
        Task<string> LoginAsync(LoginDto loginDto);
        Task<bool> UserExistsAsync(string email);
    }
}