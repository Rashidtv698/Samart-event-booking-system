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
    public class BookingsController : ControllerBase
    {
        private readonly IBookingRepository _bookingRepository;
        private readonly IServiceRepository _serviceRepository;
        private readonly IMapper _mapper;

        public BookingsController(IBookingRepository bookingRepository, IServiceRepository serviceRepository, IMapper mapper)
        {
            _bookingRepository = bookingRepository;
            _serviceRepository = serviceRepository;
            _mapper = mapper;
        }

        [HttpPost]
        public async Task<IActionResult> CreateBooking([FromBody] CreateBookingDto createBookingDto)
        {
            try
            {
                Console.WriteLine("=== CREATE BOOKING START ===");
                Console.WriteLine($"Raw DTO: ServiceId={createBookingDto.ServiceId}, Date='{createBookingDto.Date}', " +
                                 $"StartTime='{createBookingDto.StartTime}', EndTime='{createBookingDto.EndTime}', " +
                                 $"HourlyRate={createBookingDto.HourlyRate}, TotalAmount={createBookingDto.TotalAmount}");
                
                // 1. Validate inputs
                if (string.IsNullOrWhiteSpace(createBookingDto.Date))
                {
                    Console.WriteLine("❌ Date is null or empty");
                    return BadRequest("Date is required");
                }
                
                if (string.IsNullOrWhiteSpace(createBookingDto.StartTime))
                {
                    Console.WriteLine("❌ StartTime is null or empty");
                    return BadRequest("Start time is required");
                }
                
                if (string.IsNullOrWhiteSpace(createBookingDto.EndTime))
                {
                    Console.WriteLine("❌ EndTime is null or empty");
                    return BadRequest("End time is required");
                }
                
                if (createBookingDto.TotalAmount <= 0)
                {
                    Console.WriteLine("❌ TotalAmount must be greater than 0");
                    return BadRequest("Total amount must be greater than 0");
                }
                
                // 2. Parse dates/times
                DateOnly date;
                TimeOnly startTime;
                TimeOnly endTime;
                
                try
                {
                    date = DateOnly.Parse(createBookingDto.Date.Trim());
                    startTime = TimeOnly.Parse(createBookingDto.StartTime.Trim());
                    endTime = TimeOnly.Parse(createBookingDto.EndTime.Trim());
                }
                catch (FormatException ex)
                {
                    Console.WriteLine($"❌ Parse error: {ex.Message}");
                    return BadRequest($"Invalid date/time format: {ex.Message}. Date: YYYY-MM-DD, Time: HH:mm:ss");
                }
                
                Console.WriteLine($"✅ Parsed: Date={date}, StartTime={startTime}, EndTime={endTime}");
                
                // 3. Get user ID
                var userId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);
                Console.WriteLine($"UserId: {userId}");
                
                // 4. Check if service exists
                Console.WriteLine($"Looking for service with ID: {createBookingDto.ServiceId}");
                var service = await _serviceRepository.GetByIdAsync(createBookingDto.ServiceId);
                
                if (service == null)
                {
                    Console.WriteLine($"❌ Service {createBookingDto.ServiceId} not found");
                    return NotFound($"Service {createBookingDto.ServiceId} not found");
                }
                
                Console.WriteLine($"✅ Service found: {service.Title}, Price: {service.Price}");
                
                // 5. Validate hourly rate matches service price (optional but recommended)
                if (Math.Abs(createBookingDto.HourlyRate - service.Price) > 0.01m)
                {
                    Console.WriteLine($"⚠️ Hourly rate mismatch: DTO={createBookingDto.HourlyRate}, Service={service.Price}");
                    // You can choose to use service price for consistency
                    // createBookingDto.HourlyRate = service.Price;
                }
                
                // 6. Calculate duration and validate total amount
                var duration = CalculateDuration(startTime, endTime);
                var expectedTotal = createBookingDto.HourlyRate * duration;
                
                if (Math.Abs(createBookingDto.TotalAmount - expectedTotal) > 0.01m)
                {
                    Console.WriteLine($"⚠️ Total amount mismatch: DTO={createBookingDto.TotalAmount}, Expected={expectedTotal}");
                    // You can choose to recalculate or reject
                    // createBookingDto.TotalAmount = expectedTotal;
                }
                
                // 7. Check time slot availability
                Console.WriteLine("Checking time slot availability...");
                var isAvailable = await _bookingRepository.IsTimeSlotAvailableAsync(
                    createBookingDto.ServiceId, 
                    date,
                    startTime,
                    endTime);
                
                if (!isAvailable)
                {
                    Console.WriteLine("❌ Time slot not available");
                    return BadRequest("Time slot is not available");
                }
                
                Console.WriteLine("✅ Time slot available");
                
                // 8. Create booking
                var booking = new Booking
                {
                    ServiceId = createBookingDto.ServiceId,
                    Date = date,
                    StartTime = startTime,
                    EndTime = endTime,
                    UserId = userId,
                    HourlyRate = createBookingDto.HourlyRate,
                    TotalAmount = createBookingDto.TotalAmount,
                    Status = "pending",
                    CreatedAt = DateTime.UtcNow
                };
                
                Console.WriteLine($"Booking created with: HourlyRate={booking.HourlyRate}, TotalAmount={booking.TotalAmount}");
                
                // 9. Save to database
                Console.WriteLine("Saving to database...");
                var createdBooking = await _bookingRepository.CreateAsync(booking);
                Console.WriteLine($"✅ Booking saved with ID: {createdBooking.BookingId}");
                
                // 10. Create response DTO
                var bookingDto = _mapper.Map<BookingDto>(createdBooking);
                bookingDto.UserName = createdBooking.User?.Name ?? string.Empty;
                bookingDto.ServiceTitle = service.Title;
                bookingDto.ProviderName = service.Provider?.Name ?? string.Empty;
                
                Console.WriteLine("=== CREATE BOOKING SUCCESS ===");
                return CreatedAtAction(nameof(GetBooking), new { id = bookingDto.BookingId }, bookingDto);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ ERROR IN CREATE BOOKING:");
                Console.WriteLine($"Message: {ex.Message}");
                Console.WriteLine($"StackTrace: {ex.StackTrace}");
                
                return BadRequest($"Error creating booking: {ex.Message}");
            }
        }
        
        // Helper method to calculate duration
        private decimal CalculateDuration(TimeOnly startTime, TimeOnly endTime)
        {
            var duration = (endTime - startTime).TotalHours;
            return (decimal)duration;
        }

        [HttpGet("user/{userId}")]
        public async Task<IActionResult> GetUserBookings(int userId)
        {
            var currentUserId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);
            if (userId != currentUserId && !User.IsInRole("Admin")) return Forbid();

            var bookings = await _bookingRepository.GetByUserIdAsync(userId);
            var bookingDtos = _mapper.Map<IEnumerable<BookingDto>>(bookings);
            return Ok(bookingDtos);
        }
        
        [HttpGet("provider/{providerId}")]
        [Authorize(Roles = "Provider,Admin")]
        public async Task<IActionResult> GetProviderBookings(int providerId)
        {
            var currentUserId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);
            if (providerId != currentUserId && !User.IsInRole("Admin")) return Forbid();

            var bookings = await _bookingRepository.GetByProviderIdAsync(providerId);
            var bookingDtos = _mapper.Map<IEnumerable<BookingDto>>(bookings);
            return Ok(bookingDtos);
        }
        
        [HttpGet("stats")]
        [Authorize(Roles = "Provider,Admin")]
        public async Task<IActionResult> GetStats([FromQuery] int? providerId = null)
        {
            try
            {
                Console.WriteLine($"=== GET STATS ===");
                Console.WriteLine($"ProviderId from query: {providerId}");
                
                var currentUserId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);
                Console.WriteLine($"CurrentUserId from token: {currentUserId}");
                
                // If providerId is specified, check authorization
                if (providerId.HasValue)
                {
                    if (providerId.Value != currentUserId && !User.IsInRole("Admin"))
                    {
                        Console.WriteLine($"❌ Forbidden: providerId({providerId}) != currentUserId({currentUserId}) and not Admin");
                        return Forbid();
                    }
                }
                else
                {
                    // If no providerId specified, use current user's ID (must be provider)
                    if (!User.IsInRole("Provider") && !User.IsInRole("Admin"))
                    {
                        Console.WriteLine($"❌ Forbidden: User is not provider or admin");
                        return Forbid();
                    }
                    providerId = currentUserId;
                }
                
                Console.WriteLine($"✅ Getting stats for provider: {providerId}");
                
                // Get bookings for this provider
                var bookings = await _bookingRepository.GetByProviderIdAsync(providerId.Value);
                
                // Calculate stats - FIXED: Use TotalAmount, not HourlyRate
                var stats = new
                {
                    Total = bookings.Count(),
                    Pending = bookings.Count(b => b.Status == "pending"),
                    Confirmed = bookings.Count(b => b.Status == "confirmed"),
                    Completed = bookings.Count(b => b.Status == "completed"),
                    Cancelled = bookings.Count(b => b.Status == "cancelled"),
                    TotalRevenue = bookings
                        .Where(b => b.Status == "completed")
                        .Sum(b => b.TotalAmount), // Use TotalAmount for revenue
                    UpcomingBookings = bookings
                        .Count(b => b.Status == "confirmed" && b.Date >= DateOnly.FromDateTime(DateTime.UtcNow))
                };
                
                Console.WriteLine($"✅ Stats calculated: {stats}");
                return Ok(stats);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Error in GetStats: {ex.Message}");
                Console.WriteLine(ex.StackTrace);
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetBooking(int id)
        {
            var booking = await _bookingRepository.GetByIdAsync(id);
            if (booking == null) return NotFound();

            // Check if user has access to this booking
            var currentUserId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);
            if (booking.UserId != currentUserId && booking.Service!.ProviderId != currentUserId && !User.IsInRole("Admin"))
                return Forbid();

            var bookingDto = _mapper.Map<BookingDto>(booking);
            return Ok(bookingDto);
        }

        [HttpPut("{id}/status")]
        [Authorize(Roles = "Provider,Admin,User")]
        public async Task<IActionResult> UpdateBookingStatus(int id, UpdateBookingStatusDto updateDto)
        {
            var booking = await _bookingRepository.GetByIdAsync(id);
            if (booking == null) return NotFound();

            var currentUserId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);
            
            // Allow users to cancel their own bookings
            if (updateDto.Status == "cancelled" && booking.UserId == currentUserId)
            {
                // User can cancel their own booking
                var updatedBooking = await _bookingRepository.UpdateStatusAsync(id, updateDto.Status);
                if (updatedBooking == null) return NotFound();
                var bookingDto = _mapper.Map<BookingDto>(updatedBooking);
                return Ok(bookingDto);
            }
            
            // For other status updates, only provider/admin can do it
            if (booking.Service!.ProviderId != currentUserId && !User.IsInRole("Admin")) 
                return Forbid();

            var updatedBooking2 = await _bookingRepository.UpdateStatusAsync(id, updateDto.Status);
            if (updatedBooking2 == null) return NotFound();
            var bookingDto2 = _mapper.Map<BookingDto>(updatedBooking2);
            return Ok(bookingDto2);
        }
    }
}