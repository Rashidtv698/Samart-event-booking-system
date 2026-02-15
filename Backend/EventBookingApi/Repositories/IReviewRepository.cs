using EventBookingApi.Models;
using EventBookingApi.DTOs;

namespace EventBookingApi.Repositories
{
    public interface IReviewRepository
    {
        Task<Review?> GetByIdAsync(int id);
        Task<IEnumerable<Review>> GetByServiceIdAsync(int serviceId);
        Task<IEnumerable<Review>> GetByUserIdAsync(int userId);
        Task<Review> CreateAsync(Review review);
        Task<bool> DeleteAsync(int id);
        Task<bool> HasUserReviewedServiceAsync(int userId, int serviceId);
        Task<double> GetAverageRatingAsync(int serviceId);
    }
}