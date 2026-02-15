using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EventBookingApi.Models
{
    public class Service
    {
        [Key]
        public int ServiceId { get; set; }
        
        [Required]
        public int ProviderId { get; set; }
        
        [ForeignKey("ProviderId")]
        public User Provider { get; set; } = null!;
        
        [Required]
        [StringLength(200)]
        public string Title { get; set; } = string.Empty;
        
        public string Description { get; set; } = string.Empty;
        
        [Required]
        [StringLength(100)]
        public string Category { get; set; } = string.Empty;
        
        [Column(TypeName = "decimal(18,2)")]
        public decimal Price { get; set; }
        
        public string Location { get; set; } = string.Empty;
        
        public List<string> Images { get; set; } = new List<string>();
        
        public double AvgRating { get; set; }
        
        public bool IsActive { get; set; } = true;
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        // Navigation properties
        public ICollection<Availability> Availabilities { get; set; } = new List<Availability>();
        public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
        public ICollection<Review> Reviews { get; set; } = new List<Review>();
    }
}