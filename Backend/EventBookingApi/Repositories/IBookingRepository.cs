using EventBookingApi.Models;
using EventBookingApi.DTOs;

namespace EventBookingApi.Repositories
{
    public interface IBookingRepository
    {
        Task<Booking?> GetByIdAsync(int id);
        Task<IEnumerable<Booking>> GetByUserIdAsync(int userId);
        Task<IEnumerable<Booking>> GetByProviderIdAsync(int providerId);
        Task<IEnumerable<Booking>> GetByServiceIdAsync(int serviceId);
        Task<Booking> CreateAsync(Booking booking);
        Task<Booking?> UpdateStatusAsync(int id, string status);
        Task<bool> DeleteAsync(int id);
        Task<bool> IsTimeSlotAvailableAsync(int serviceId, DateOnly date, TimeOnly startTime, TimeOnly endTime);
        Task<bool> BookingExistsAsync(int id);
    }
}