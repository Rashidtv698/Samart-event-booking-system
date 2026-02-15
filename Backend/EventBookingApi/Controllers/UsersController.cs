using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using AutoMapper;
using EventBookingApi.DTOs;
using EventBookingApi.Models;
using EventBookingApi.Repositories;
using System.Security.Claims;

namespace EventBookingAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class UsersController : ControllerBase
    {
        private readonly IUserRepository _userRepository;
        private readonly IMapper _mapper;

        public UsersController(IUserRepository userRepository, IMapper mapper)
        {
            _userRepository = userRepository;
            _mapper = mapper;
        }

        // Add this endpoint - GET /api/users/profile
        [HttpGet("profile")]
        public async Task<IActionResult> GetProfile()
        {
            try
            {
                // Get current user ID from token
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
                if (userIdClaim == null)
                    return Unauthorized("User ID not found in token");

                var userId = int.Parse(userIdClaim.Value);
                
                // Fetch user from repository
                var user = await _userRepository.GetByIdAsync(userId);
                if (user == null)
                    return NotFound($"User with ID {userId} not found");
                
                // Map to UserDto
                var userDto = _mapper.Map<UserDto>(user);
                return Ok(userDto);
            }
            catch (Exception ex)
            {
                // Log the exception
                Console.WriteLine($"Error in GetProfile: {ex.Message}");
                return StatusCode(500, "An error occurred while fetching profile");
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetUser(int id)
        {
            var currentUserId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);
            if (id != currentUserId && !User.IsInRole("Admin")) return Forbid();

            var user = await _userRepository.GetByIdAsync(id);
            if (user == null) return NotFound();

            var userDto = _mapper.Map<UserDto>(user);
            return Ok(userDto);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateUser(int id, UpdateProfileDto updateProfileDto)
        {
            var currentUserId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);
            if (id != currentUserId && !User.IsInRole("Admin")) return Forbid();

            var user = await _userRepository.GetByIdAsync(id);
            if (user == null) return NotFound();

            // Update only the provided fields
            if (!string.IsNullOrEmpty(updateProfileDto.Name))
                user.Name = updateProfileDto.Name;

            if (!string.IsNullOrEmpty(updateProfileDto.Phone))
                user.Phone = updateProfileDto.Phone;

            if (!string.IsNullOrEmpty(updateProfileDto.Address))
                user.Address = updateProfileDto.Address;

            if (!string.IsNullOrEmpty(updateProfileDto.ProfilePhoto))
                user.ProfilePhoto = updateProfileDto.ProfilePhoto;

            var updatedUser = await _userRepository.UpdateAsync(user);
            var userDto = _mapper.Map<UserDto>(updatedUser);

            return Ok(userDto);
        }
        
        // Also add this endpoint - PUT /api/users/profile (for updating own profile)
        [HttpPut("profile")]
        public async Task<IActionResult> UpdateProfile(UpdateProfileDto updateProfileDto)
        {
            try
            {
                // Get current user ID from token
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
                if (userIdClaim == null)
                    return Unauthorized("User ID not found in token");

                var userId = int.Parse(userIdClaim.Value);
                
                // Fetch user from repository
                var user = await _userRepository.GetByIdAsync(userId);
                if (user == null)
                    return NotFound($"User with ID {userId} not found");

                // Update only the provided fields
                if (!string.IsNullOrEmpty(updateProfileDto.Name))
                    user.Name = updateProfileDto.Name;

                if (!string.IsNullOrEmpty(updateProfileDto.Phone))
                    user.Phone = updateProfileDto.Phone;

                if (!string.IsNullOrEmpty(updateProfileDto.Address))
                    user.Address = updateProfileDto.Address;

                if (!string.IsNullOrEmpty(updateProfileDto.ProfilePhoto))
                    user.ProfilePhoto = updateProfileDto.ProfilePhoto;

                var updatedUser = await _userRepository.UpdateAsync(user);
                var userDto = _mapper.Map<UserDto>(updatedUser);

                return Ok(userDto);
            }
            catch (Exception ex)
            {
                // Log the exception
                Console.WriteLine($"Error in UpdateProfile: {ex.Message}");
                return StatusCode(500, "An error occurred while updating profile");
            }
        }

        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _userRepository.GetAllAsync();
            var userDtos = _mapper.Map<IEnumerable<UserDto>>(users);
            return Ok(userDtos);
        }
    }
}