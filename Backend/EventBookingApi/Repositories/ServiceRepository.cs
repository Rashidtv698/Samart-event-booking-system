using Microsoft.EntityFrameworkCore;
using EventBookingApi.Data;
using EventBookingApi.Models;
using EventBookingApi.DTOs;

namespace EventBookingApi.Repositories
{
    public class ServiceRepository : IServiceRepository
    {
        private readonly ApplicationDbContext _context;

        public ServiceRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Service?> GetByIdAsync(int id)
        {
            return await _context.Services
                .Include(s => s.Provider)
                .Include(s => s.Reviews)
                .FirstOrDefaultAsync(s => s.ServiceId == id);
        }

        public async Task<IEnumerable<Service>> GetAllAsync()
        {
            return await _context.Services
                .Include(s => s.Provider)
                .Include(s => s.Reviews)
                .Where(s => s.IsActive)
                .ToListAsync();
        }

        public async Task<IEnumerable<Service>> GetByProviderAsync(int providerId)
        {
            return await _context.Services
                .Include(s => s.Provider)
                .Include(s => s.Reviews)
                .Where(s => s.ProviderId == providerId)
                .ToListAsync();
        }

        public async Task<IEnumerable<Service>> GetFilteredAsync(ServiceFilterDto filter)
        {
            var query = _context.Services
                .Include(s => s.Provider)
                .Include(s => s.Reviews)
                .Where(s => s.IsActive)
                .AsQueryable();

            if (!string.IsNullOrEmpty(filter.Category))
            {
                query = query.Where(s => s.Category == filter.Category);
            }

            if (!string.IsNullOrEmpty(filter.Location))
            {
                query = query.Where(s => s.Location.Contains(filter.Location));
            }

            if (filter.MinPrice.HasValue)
            {
                query = query.Where(s => s.Price >= filter.MinPrice.Value);
            }

            if (filter.MaxPrice.HasValue)
            {
                query = query.Where(s => s.Price <= filter.MaxPrice.Value);
            }

            if (filter.MinRating.HasValue)
            {
                query = query.Where(s => s.AvgRating >= filter.MinRating.Value);
            }

            if (!string.IsNullOrEmpty(filter.Search))
            {
                query = query.Where(s => 
                    s.Title.Contains(filter.Search) || 
                    s.Description.Contains(filter.Search));
            }

            // Pagination
            query = query.Skip((filter.Page - 1) * filter.PageSize)
                        .Take(filter.PageSize);

            return await query.ToListAsync();
        }
         public async Task<IEnumerable<Service>> GetByProviderIdAsync(int providerId, ServiceFilterDto filter)
    {
        var query = _context.Services
            .Include(s => s.Provider)
            .Include(s => s.Reviews)
            .Where(s => s.ProviderId == providerId)
            .AsQueryable();
        
         if (!string.IsNullOrEmpty(filter.Category))
            {
                query = query.Where(s => s.Category == filter.Category);
            }

            if (!string.IsNullOrEmpty(filter.Location))
            {
                query = query.Where(s => s.Location.Contains(filter.Location));
            }

            if (filter.MinPrice.HasValue)
            {
                query = query.Where(s => s.Price >= filter.MinPrice.Value);
            }

            if (filter.MaxPrice.HasValue)
            {
                query = query.Where(s => s.Price <= filter.MaxPrice.Value);
            }

            if (filter.MinRating.HasValue)
            {
                query = query.Where(s => s.AvgRating >= filter.MinRating.Value);
            }

            if (!string.IsNullOrEmpty(filter.Search))
            {
                query = query.Where(s => 
                    s.Title.Contains(filter.Search) || 
                    s.Description.Contains(filter.Search));
            }

            // Pagination
            query = query.Skip((filter.Page - 1) * filter.PageSize)
                        .Take(filter.PageSize);

            return await query.ToListAsync();
    }

        public async Task<Service> CreateAsync(Service service)
        {
            _context.Services.Add(service);
            await _context.SaveChangesAsync();
            return service;
        }

        public async Task<Service?> UpdateAsync(int id, UpdateServiceDto updateDto)
        {
            var service = await GetByIdAsync(id);
            if (service == null) return null;

            if (!string.IsNullOrEmpty(updateDto.Title))
                service.Title = updateDto.Title;

            if (!string.IsNullOrEmpty(updateDto.Description))
                service.Description = updateDto.Description;

            if (!string.IsNullOrEmpty(updateDto.Category))
                service.Category = updateDto.Category;

            if (updateDto.Price.HasValue)
                service.Price = updateDto.Price.Value;

            if (!string.IsNullOrEmpty(updateDto.Location))
                service.Location = updateDto.Location;

            if (updateDto.Images != null)
                service.Images = updateDto.Images;

            if (updateDto.IsActive.HasValue)
                service.IsActive = updateDto.IsActive.Value;

            await _context.SaveChangesAsync();
            return service;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var service = await GetByIdAsync(id);
            if (service == null) return false;

            _context.Services.Remove(service);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> ServiceExistsAsync(int id)
        {
            return await _context.Services.AnyAsync(s => s.ServiceId == id);
        }
    }
}