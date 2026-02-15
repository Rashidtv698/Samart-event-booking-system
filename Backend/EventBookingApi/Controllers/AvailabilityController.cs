using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using AutoMapper;
using EventBookingApi.DTOs;
using EventBookingApi.Models;
using EventBookingApi.Repositories;

namespace EventBookingApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AvailabilityController : ControllerBase
    {
        private readonly IServiceRepository _serviceRepository;
        private readonly IBookingRepository _bookingRepository;
        private readonly IMapper _mapper;

        public AvailabilityController(
            IServiceRepository serviceRepository, 
            IBookingRepository bookingRepository,
            IMapper mapper)
        {
            _serviceRepository = serviceRepository;
            _bookingRepository = bookingRepository;
            _mapper = mapper;
        }

        [HttpGet("service/{serviceId}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetServiceAvailability(int serviceId)
        {
            var service = await _serviceRepository.GetByIdAsync(serviceId);
            if (service == null) return NotFound("Service not found");

            // Get all bookings for this service
            var bookings = await _bookingRepository.GetByServiceIdAsync(serviceId);
            
            // Return available time slots (you can implement your own logic here)
            var availableSlots = new List<object>
            {
                new { Date = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(1)), StartTime = "09:00", EndTime = "17:00", IsAvailable = true },
                new { Date = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(2)), StartTime = "09:00", EndTime = "17:00", IsAvailable = true },
                new { Date = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(3)), StartTime = "09:00", EndTime = "17:00", IsAvailable = true }
            };

            return Ok(availableSlots);
        }

        [HttpPost("service/{serviceId}/check")]
        [AllowAnonymous]
        public async Task<IActionResult> CheckAvailability(int serviceId, [FromBody] CheckAvailabilityDto checkDto)
        {
            var isAvailable = await _bookingRepository.IsTimeSlotAvailableAsync(
                serviceId, 
                checkDto.Date, 
                checkDto.StartTime, 
                checkDto.EndTime
            );

            return Ok(new { IsAvailable = isAvailable });
        }
    }

    public class CheckAvailabilityDto
    {
        public DateOnly Date { get; set; }
        public TimeOnly StartTime { get; set; }
        public TimeOnly EndTime { get; set; }
    }
}