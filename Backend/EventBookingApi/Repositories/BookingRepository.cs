using Microsoft.EntityFrameworkCore;
using EventBookingApi.Data;
using EventBookingApi.Models;
using EventBookingApi.DTOs;

namespace EventBookingApi.Repositories
{
    public class BookingRepository : IBookingRepository
    {
        private readonly ApplicationDbContext _context;

        public BookingRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Booking?> GetByIdAsync(int id)
        {
            return await _context.Bookings
                .Include(b => b.User)
                .Include(b => b.Service)
                    .ThenInclude(s => s!.Provider)
                .Include(b => b.Messages)
                .FirstOrDefaultAsync(b => b.BookingId == id);
        }

        public async Task<IEnumerable<Booking>> GetByUserIdAsync(int userId)
        {
            return await _context.Bookings
                .Include(b => b.User)
                .Include(b => b.Service)
                    .ThenInclude(s => s!.Provider)
                .Include(b => b.Messages)
                .Where(b => b.UserId == userId)
                .OrderByDescending(b => b.CreatedAt)
                .ToListAsync();
        }

        public async Task<IEnumerable<Booking>> GetByProviderIdAsync(int providerId)
        {
            return await _context.Bookings
                .Include(b => b.User)
                .Include(b => b.Service)
                    .ThenInclude(s => s!.Provider)
                .Include(b => b.Messages)
                .Where(b => b.Service!.ProviderId == providerId)
                .OrderByDescending(b => b.CreatedAt)
                .ToListAsync();
        }
        

        public async Task<IEnumerable<Booking>> GetByServiceIdAsync(int serviceId)
        {
            return await _context.Bookings
                .Include(b => b.User)
                .Include(b => b.Service)
                .Where(b => b.ServiceId == serviceId)
                .OrderByDescending(b => b.CreatedAt)
                .ToListAsync();
        }

        public async Task<Booking> CreateAsync(Booking booking)
        {
            _context.Bookings.Add(booking);
            await _context.SaveChangesAsync();
            return booking;
        }

        public async Task<Booking?> UpdateStatusAsync(int id, string status)
        {
            var booking = await GetByIdAsync(id);
            if (booking == null) return null;

            booking.Status = status;
            await _context.SaveChangesAsync();
            return booking;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var booking = await GetByIdAsync(id);
            if (booking == null) return false;

            _context.Bookings.Remove(booking);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> IsTimeSlotAvailableAsync(int serviceId, DateOnly date, TimeOnly startTime, TimeOnly endTime)
        {
            return !await _context.Bookings.AnyAsync(b =>
                b.ServiceId == serviceId &&
                b.Date == date &&
                b.Status != "Rejected" &&
                ((b.StartTime <= startTime && b.EndTime > startTime) ||
                 (b.StartTime < endTime && b.EndTime >= endTime) ||
                 (b.StartTime >= startTime && b.EndTime <= endTime)));
        }

        public async Task<bool> BookingExistsAsync(int id)
        {
            return await _context.Bookings.AnyAsync(b => b.BookingId == id);
        }
    }
}