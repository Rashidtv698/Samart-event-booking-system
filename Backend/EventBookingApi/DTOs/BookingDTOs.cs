namespace EventBookingApi.DTOs
{
    public class CreateBookingDto
{
    public int ServiceId { get; set; }
    public string Date { get; set; } = string.Empty;       // Change to string
    public string StartTime { get; set; } = string.Empty;  // Change to string
    public string EndTime { get; set; } = string.Empty;    // Change to string
    public decimal TotalAmount { get; set; }
     public decimal HourlyRate { get; set; }

}

    public class UpdateBookingStatusDto
    {
        public string Status { get; set; } = string.Empty; // Accepted, Rejected, Completed
    }

    public class BookingDto
    {
        public int BookingId { get; set; }
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public int ServiceId { get; set; }
        public string ServiceTitle { get; set; } = string.Empty;
        public string ProviderName { get; set; } = string.Empty;
        public DateOnly Date { get; set; }
        public TimeOnly StartTime { get; set; }
        public TimeOnly EndTime { get; set; }
        public string Status { get; set; } = string.Empty;
         public decimal HourlyRate { get; set; }
         public decimal TotalAmount { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}