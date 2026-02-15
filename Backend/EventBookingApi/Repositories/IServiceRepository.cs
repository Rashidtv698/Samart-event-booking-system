using EventBookingApi.Models;
using EventBookingApi.DTOs;

namespace EventBookingApi.Repositories
{
    public interface IServiceRepository
    {
        Task<Service?> GetByIdAsync(int id);
        Task<IEnumerable<Service>> GetAllAsync();
        Task<IEnumerable<Service>> GetByProviderAsync(int providerId);
        Task<IEnumerable<Service>> GetFilteredAsync(ServiceFilterDto filter);
        Task<IEnumerable<Service>> GetByProviderIdAsync(int providerId, ServiceFilterDto filter);
        Task<Service> CreateAsync(Service service);
        Task<Service?> UpdateAsync(int id, UpdateServiceDto updateDto);
        Task<bool> DeleteAsync(int id);
        Task<bool> ServiceExistsAsync(int id);
    }
}