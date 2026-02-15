using Microsoft.EntityFrameworkCore;
using EventBookingApi.Data;
using EventBookingApi.Models;
using EventBookingApi.DTOs;

namespace EventBookingApi.Repositories
{
    public class ReviewRepository : IReviewRepository
    {
        private readonly ApplicationDbContext _context;

        public ReviewRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Review?> GetByIdAsync(int id)
        {
            return await _context.Reviews
                .Include(r => r.User)
                .Include(r => r.Service)
                .FirstOrDefaultAsync(r => r.ReviewId == id);
        }

        public async Task<IEnumerable<Review>> GetByServiceIdAsync(int serviceId)
        {
            return await _context.Reviews
                .Include(r => r.User)
                .Where(r => r.ServiceId == serviceId)
                .OrderByDescending(r => r.CreatedAt)
                .ToListAsync();
        }

        public async Task<IEnumerable<Review>> GetByUserIdAsync(int userId)
        {
            return await _context.Reviews
                .Include(r => r.Service)
                .Where(r => r.UserId == userId)
                .OrderByDescending(r => r.CreatedAt)
                .ToListAsync();
        }

        public async Task<Review> CreateAsync(Review review)
        {
            _context.Reviews.Add(review);
            await _context.SaveChangesAsync();

            // Update service average rating
            await UpdateServiceAverageRating(review.ServiceId);

            return review;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var review = await GetByIdAsync(id);
            if (review == null) return false;

            var serviceId = review.ServiceId;
            _context.Reviews.Remove(review);
            await _context.SaveChangesAsync();

            // Update service average rating
            await UpdateServiceAverageRating(serviceId);

            return true;
        }

        public async Task<bool> HasUserReviewedServiceAsync(int userId, int serviceId)
        {
            return await _context.Reviews
                .AnyAsync(r => r.UserId == userId && r.ServiceId == serviceId);
        }

        public async Task<double> GetAverageRatingAsync(int serviceId)
        {
            var reviews = await _context.Reviews
                .Where(r => r.ServiceId == serviceId)
                .ToListAsync();

            if (!reviews.Any()) return 0;

            return reviews.Average(r => r.Rating);
        }

        private async Task UpdateServiceAverageRating(int serviceId)
        {
            var service = await _context.Services
                .Include(s => s.Reviews)
                .FirstOrDefaultAsync(s => s.ServiceId == serviceId);

            if (service != null)
            {
                service.AvgRating = service.Reviews.Any() 
                    ? service.Reviews.Average(r => r.Rating) 
                    : 0;
                await _context.SaveChangesAsync();
            }
        }
    }
}