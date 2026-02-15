using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EventBookingApi.Models
{
    public class Booking
    {
        [Key]
        public int BookingId { get; set; }
        
        [Required]
        public int UserId { get; set; }
        
        [ForeignKey("UserId")]
        public User User { get; set; } = null!;
        
        [Required]
        public int ServiceId { get; set; }
        
        [ForeignKey("ServiceId")]
        public Service Service { get; set; } = null!;
        
        [Required]
        public DateOnly Date { get; set; }
        
        [Required]
        public TimeOnly StartTime { get; set; }
        
        [Required]
        public TimeOnly EndTime { get; set; }
        
        [Required]
        public string Status { get; set; } = "Pending"; // Pending, Accepted, Rejected, Completed
        
        [Column(TypeName = "decimal(18,2)")]
         public decimal HourlyRate { get; set; }
         public decimal TotalAmount { get; set; }
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        // Navigation properties
        public ICollection<Message> Messages { get; set; } = new List<Message>();
    }
}