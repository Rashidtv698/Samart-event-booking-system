using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EventBookingApi.Models
{
    public class Message
    {
        [Key]
        public int MessageId { get; set; }
        
        [Required]
        public int BookingId { get; set; }
        
        [ForeignKey("BookingId")]
        public Booking Booking { get; set; } = null!;
        
        [Required]
        public int SenderId { get; set; }
        
        [ForeignKey("SenderId")]
        public User Sender { get; set; } = null!;
        
        [Required]
        public string MessageText { get; set; } = string.Empty;
        
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;
    }
}