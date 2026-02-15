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
    public class ReviewsController : ControllerBase
    {
        private readonly IReviewRepository _reviewRepository;
        private readonly IBookingRepository _bookingRepository;
        private readonly IMapper _mapper;

        public ReviewsController(IReviewRepository reviewRepository, IBookingRepository bookingRepository, IMapper mapper)
        {
            _reviewRepository = reviewRepository;
            _bookingRepository = bookingRepository;
            _mapper = mapper;
        }

        [HttpPost]
public async Task<IActionResult> CreateReview(CreateReviewDto createReviewDto)
{
    var userId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);

    // Check if user has already reviewed this service
    var hasReviewed = await _reviewRepository.HasUserReviewedServiceAsync(userId, createReviewDto.ServiceId);
    if (hasReviewed) return BadRequest("You have already reviewed this service");

    // Check if user has a completed booking for this service
    var userBookings = await _bookingRepository.GetByUserIdAsync(userId);
    var hasCompletedBooking = userBookings.Any(b => 
        b.ServiceId == createReviewDto.ServiceId && 
        b.Status.Equals("Completed", StringComparison.OrdinalIgnoreCase)); // Case-insensitive comparison

    if (!hasCompletedBooking) return BadRequest("You can only review services you have completed bookings for");

    var review = _mapper.Map<Review>(createReviewDto);
    review.UserId = userId;
    review.CreatedAt = DateTime.UtcNow;

    var createdReview = await _reviewRepository.CreateAsync(review);
    var reviewDto = _mapper.Map<ReviewDto>(createdReview);

    return CreatedAtAction(nameof(GetReview), new { id = reviewDto.ReviewId }, reviewDto);
}

        [HttpGet("service/{serviceId}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetServiceReviews(int serviceId)
        {
            var reviews = await _reviewRepository.GetByServiceIdAsync(serviceId);
            var reviewDtos = _mapper.Map<IEnumerable<ReviewDto>>(reviews);
            return Ok(reviewDtos);
        }

        [HttpGet("{id}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetReview(int id)
        {
            var review = await _reviewRepository.GetByIdAsync(id);
            if (review == null) return NotFound();

            var reviewDto = _mapper.Map<ReviewDto>(review);
            return Ok(reviewDto);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteReview(int id)
        {
            var review = await _reviewRepository.GetByIdAsync(id);
            if (review == null) return NotFound();

            // Check if current user is the author of the review or an admin
            var currentUserId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);
            if (review.UserId != currentUserId && !User.IsInRole("Admin")) return Forbid();

            var result = await _reviewRepository.DeleteAsync(id);
            if (!result) return NotFound();

            return NoContent();
        }
    }
}