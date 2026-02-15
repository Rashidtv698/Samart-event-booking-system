import React from 'react';
import { BookingStats } from '../../types';
import { DollarSign, Calendar, CheckCircle, Clock, XCircle } from 'lucide-react';

interface BookingStatsCardProps {
  stats: BookingStats;
}

const BookingStatsCard: React.FC<BookingStatsCardProps> = ({ stats }) => {
  const statCards = [
    {
      title: 'Total Bookings',
      value: stats.total,
      icon: Calendar,
      color: 'bg-blue-100 text-blue-600',
      borderColor: 'border-blue-200',
    },
    {
      title: 'Upcoming',
      value: stats.upcomingBookings,
      icon: Clock,
      color: 'bg-yellow-100 text-yellow-600',
      borderColor: 'border-yellow-200',
    },
    {
      title: 'Confirmed',
      value: stats.confirmed,
      icon: CheckCircle,
      color: 'bg-green-100 text-green-600',
      borderColor: 'border-green-200',
    },
    {
      title: 'Pending',
      value: stats.pending,
      icon: Clock,
      color: 'bg-orange-100 text-orange-600',
      borderColor: 'border-orange-200',
    },
    {
      title: 'Cancelled',
      value: stats.cancelled,
      icon: XCircle,
      color: 'bg-red-100 text-red-600',
      borderColor: 'border-red-200',
    },
    {
      title: 'Total Revenue',
      value: `$${stats.totalRevenue.toFixed(2)}`,
      icon: DollarSign,
      color: 'bg-purple-100 text-purple-600',
      borderColor: 'border-purple-200',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {statCards.map((stat, index) => (
        <div
          key={index}
          className={`bg-white rounded-lg border ${stat.borderColor} p-4 shadow-sm`}
        >
          <div className="flex items-center">
            <div className={`p-2 rounded-lg ${stat.color} mr-3`}>
              <stat.icon className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
              <div className="text-sm text-gray-600">{stat.title}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default BookingStatsCard;