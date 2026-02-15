using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EventBookingApi.Models
{
    public class Availability
    {
        [Key]
        public int AvailabilityId { get; set; }
        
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
        
        public bool IsBooked { get; set; } = false;
    }
}