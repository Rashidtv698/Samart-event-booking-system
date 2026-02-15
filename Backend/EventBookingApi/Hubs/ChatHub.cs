using Microsoft.AspNetCore.SignalR;
using EventBookingApi.Repositories;
using EventBookingApi.Models;
using EventBookingApi.DTOs;

namespace EventBookingApi.Hubs
{
    public class ChatHub : Hub
    {
        private readonly IMessageRepository _messageRepository;
        private readonly IBookingRepository _bookingRepository;

        public ChatHub(IMessageRepository messageRepository, IBookingRepository bookingRepository)
        {
            _messageRepository = messageRepository;
            _bookingRepository = bookingRepository;
        }

        public async Task JoinBookingChat(int bookingId)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, $"booking_{bookingId}");
        }

        public async Task SendMessage(int bookingId, int senderId, string messageText)
        {
            var message = new Message
            {
                BookingId = bookingId,
                SenderId = senderId,
                MessageText = messageText,
                Timestamp = DateTime.UtcNow
            };

            var savedMessage = await _messageRepository.CreateAsync(message);
            
            // Notify all clients in the booking group
            await Clients.Group($"booking_{bookingId}").SendAsync("ReceiveMessage", new
            {
                MessageId = savedMessage.MessageId,
                BookingId = savedMessage.BookingId,
                SenderId = savedMessage.SenderId,
                MessageText = savedMessage.MessageText,
                Timestamp = savedMessage.Timestamp
            });
        }

        public async Task LeaveBookingChat(int bookingId)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"booking_{bookingId}");
        }
    }
}