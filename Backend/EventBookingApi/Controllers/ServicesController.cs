using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using AutoMapper;
using EventBookingApi.DTOs;
using EventBookingApi.Models;
using EventBookingApi.Repositories;
using System.Security.Claims;

namespace EventBookingApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ServicesController : ControllerBase
    {
        private readonly IServiceRepository _serviceRepository;
        private readonly IMapper _mapper;

        public ServicesController(IServiceRepository serviceRepository, IMapper mapper)
        {
            _serviceRepository = serviceRepository;
            _mapper = mapper;
        }

        [HttpGet]
        [Authorize]
        public async Task<IActionResult> GetServices([FromQuery] ServiceFilterDto filter)
        {
            try
            {
                var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
                var userRole = User.FindFirst(ClaimTypes.Role)!.Value;
                
                Console.WriteLine($"GetServices - UserId: {userId}, Role: {userRole}");
                
                IEnumerable<Service> services;
                
                if (userRole == "Provider")
                {
                    // Providers only see their own services
                    Console.WriteLine($"Provider mode: Filtering services for provider {userId}");
                    services = await _serviceRepository.GetByProviderIdAsync(userId, filter);
                }
                else
                {
                    // Users and Admins see all services (users see only active)
                    Console.WriteLine($"{userRole} mode: Getting all services");
                    services = await _serviceRepository.GetFilteredAsync(filter);
                    
                    // For regular users, show only active services
                    if (userRole == "User")
                    {
                        services = services.Where(s => s.IsActive);
                    }
                }
                
                var serviceDtos = _mapper.Map<IEnumerable<ServiceDto>>(services);
                Console.WriteLine($"Returning {serviceDtos.Count()} services");
                
                return Ok(serviceDtos);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error in GetServices: {ex.Message}");
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        // GET: api/Services/my (For providers to explicitly get their own services)
        [HttpGet("my")]
        [Authorize(Roles = "Provider")]
        public async Task<IActionResult> GetMyServices([FromQuery] ServiceFilterDto filter)
        {
            var providerId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
            var services = await _serviceRepository.GetByProviderIdAsync(providerId, filter);
            var serviceDtos = _mapper.Map<IEnumerable<ServiceDto>>(services);
            return Ok(serviceDtos);
        }

        // GET: api/Services/provider/{providerId} (Public endpoint to view provider's services)
        [HttpGet("provider/{providerId}")]
        public async Task<IActionResult> GetServicesByProvider(int providerId, [FromQuery] ServiceFilterDto filter)
        {
            var services = await _serviceRepository.GetByProviderIdAsync(providerId, filter);
            
            // Only show active services to non-owners
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || int.Parse(userIdClaim.Value) != providerId)
            {
                services = services.Where(s => s.IsActive);
            }
            
            var serviceDtos = _mapper.Map<IEnumerable<ServiceDto>>(services);
            return Ok(serviceDtos);
        }
        
        [HttpGet("{id}")]
        public async Task<IActionResult> GetService(int id)
        {
            var service = await _serviceRepository.GetByIdAsync(id);
            if (service == null) return NotFound();

            // Check if user can view inactive service
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            var userRoleClaim = User.FindFirst(ClaimTypes.Role);
            
            if (!service.IsActive && 
                (userIdClaim == null || int.Parse(userIdClaim.Value) != service.ProviderId) &&
                userRoleClaim?.Value != "Admin")
            {
                return NotFound(); // Hide inactive services from non-owners
            }

            var serviceDto = _mapper.Map<ServiceDto>(service);
            return Ok(serviceDto);
        }

        [HttpPost]
        [Authorize(Roles = "Provider")]
        public async Task<IActionResult> CreateService(CreateServiceDto createServiceDto)
        {
            var providerId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
            
            var service = _mapper.Map<Service>(createServiceDto);
            service.ProviderId = providerId;
            service.CreatedAt = DateTime.UtcNow;
            service.AvgRating = 0;

            var createdService = await _serviceRepository.CreateAsync(service);
            var serviceDto = _mapper.Map<ServiceDto>(createdService);

            return CreatedAtAction(nameof(GetService), new { id = serviceDto.ServiceId }, serviceDto);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Provider")]
        public async Task<IActionResult> UpdateService(int id, UpdateServiceDto updateServiceDto)
        {
            var service = await _serviceRepository.GetByIdAsync(id);
            if (service == null) return NotFound();

            // Check if the current user is the provider of this service
            var providerId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
            if (service.ProviderId != providerId) return Forbid();

            var updatedService = await _serviceRepository.UpdateAsync(id, updateServiceDto);
            if (updatedService == null) return NotFound();

            var serviceDto = _mapper.Map<ServiceDto>(updatedService);
            return Ok(serviceDto);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Provider")]
        public async Task<IActionResult> DeleteService(int id)
        {
            var service = await _serviceRepository.GetByIdAsync(id);
            if (service == null) return NotFound();

            // Check if the current user is the provider of this service
            var providerId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
            if (service.ProviderId != providerId) return Forbid();

            var result = await _serviceRepository.DeleteAsync(id);
            if (!result) return NotFound();

            return NoContent();
        }
    }
}