using EventBookingApi.Models;

namespace EventBookingApi.Repositories
{
    public interface IMessageRepository
    {
        Task<Message?> GetByIdAsync(int id);
        Task<IEnumerable<Message>> GetByBookingIdAsync(int bookingId);
        Task<IEnumerable<Message>> GetByUserIdAsync(int userId);
        Task<Message> CreateAsync(Message message);
        Task<bool> DeleteAsync(int id);
    }
}