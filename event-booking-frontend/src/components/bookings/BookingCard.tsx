import React from 'react';
import { BookingWithDetails } from '../../types';
import { MapPin, Calendar, Clock, DollarSign, User } from 'lucide-react';

interface BookingCardProps {
  booking: BookingWithDetails;
  userRole: 'User' | 'Provider' | 'Admin' | undefined;
  onUpdateStatus: (bookingId: number, status: string) => void;
  onCancel: (bookingId: number) => void;
}

const BookingCard: React.FC<BookingCardProps> = ({
  booking,
  userRole,
  onUpdateStatus,
  onCancel,
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const calculateEndTime = (startTime: string, amount: number) => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const endHours = hours + Math.floor(amount / 100); // Assuming amount is in cents
    return `${endHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6 hover:bg-gray-50 transition-colors">
      <div className="flex flex-col md:flex-row md:items-start justify-between">
        {/* Left Section - Booking Details */}
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{booking.serviceTitle}</h3>
              <div className="flex items-center mt-1 text-sm text-gray-600">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                  {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                </span>
                <span className="mx-2">•</span>
                <span className="text-gray-500">{booking.serviceCategory}</span>
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-600">${booking.totalAmount}</div>
              <div className="text-sm text-gray-500">Total</div>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div className="space-y-2">
              <div className="flex items-center text-sm text-gray-600">
                <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                <span>{formatDate(booking.date)}</span>
              </div>
              
              <div className="flex items-center text-sm text-gray-600">
                <Clock className="h-4 w-4 mr-2 text-gray-400" />
                <span>{booking.startTime} - {booking.endTime}</span>
              </div>
            </div>
            
            <div className="space-y-2">
              {userRole === 'Provider' ? (
                <div className="flex items-center text-sm text-gray-600">
                  <User className="h-4 w-4 mr-2 text-gray-400" />
                  <div>
                    <div className="font-medium">{booking.userName || 'Customer'}</div>
                    <div className="text-gray-500">{booking.userEmail || ''}</div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center text-sm text-gray-600">
                  <User className="h-4 w-4 mr-2 text-gray-400" />
                  <div>
                    <div className="font-medium">{booking.providerName || 'Provider'}</div>
                    <div className="text-gray-500">Service Provider</div>
                  </div>
                </div>
              )}
              
              <div className="flex items-center text-sm text-gray-600">
                <DollarSign className="h-4 w-4 mr-2 text-gray-400" />
                <span>${(booking.hourlyRate)} per hour</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section - Actions */}
        <div className="mt-4 md:mt-0 md:ml-6 flex flex-col space-y-2">
        
          
          {userRole === 'Provider' && booking.status === 'pending' && (
            <>
              <button
                onClick={() => onUpdateStatus(booking.bookingId, 'confirmed')}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm font-medium"
              >
                Confirm
              </button>
              <button
                onClick={() => onCancel(booking.bookingId)}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm font-medium"
              >
                Reject
              </button>
            </>
          )}
          
          {userRole === 'Provider' && booking.status === 'confirmed' && (
            <button
              onClick={() => onUpdateStatus(booking.bookingId, 'completed')}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
            >
              Mark Complete
            </button>
          )}
          
          {userRole === 'User' && booking.status === 'pending' && (
            <button
              onClick={() => onCancel(booking.bookingId)}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm font-medium"
            >
              Cancel Booking
            </button>
          )}
          
          <div className="text-xs text-gray-500 pt-2">
            Booked on {new Date(booking.createdAt).toLocaleDateString()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingCard;