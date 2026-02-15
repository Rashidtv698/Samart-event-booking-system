import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { bookingsAPI, servicesAPI } from '../services/api';
import { Booking, BookingWithDetails, BookingStats, Service, BookingFiltersType } from '../types';
import { toast } from 'react-toastify';
import BookingCard from '../components/bookings/BookingCard';
import BookingFiltersComponent from '../components/bookings/BookingFilters';
import BookingStatsCard from '../components/bookings/BookingStatsCard';
import CreateBookingModal from '../components/bookings/CreateBookingModal';
import { Calendar, Plus, Filter, TrendingUp, Clock, CheckCircle, XCircle, RefreshCw } from 'lucide-react';

const BookingsPage: React.FC = () => {
  const { user, isLoading: authLoading } = useAuth();
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<BookingWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<BookingStats | null>(null);
  const [filters, setFilters] = useState<BookingFiltersType>({ status: 'all' });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = React.useCallback(async () => {
    if (!user) {
      console.error('Cannot fetch bookings: No user found');
      return;
    }

    try {
      setLoading(true);
      let bookingsResponse;
      if (user?.role === 'Provider') {
        const providerId = user.id || user.userId;
        bookingsResponse = await bookingsAPI.getProviderBookings(providerId);
      } else {
        bookingsResponse = await bookingsAPI.getUserBookings(user.userId);
      }
      
      // Transform bookings to include details
      const bookingsWithDetails = await Promise.all(
        bookingsResponse.data.map(async (booking: Booking) => {
          try {
            // Fetch service details for each booking
            const serviceResponse = await servicesAPI.getById(booking.serviceId);
            const service = serviceResponse.data;
            
            return {
              ...booking,
              serviceTitle: service.title,
              serviceCategory: service.category,
              providerName: service.providerName,
              serviceImages: service.images,
            } as BookingWithDetails;
          } catch (error) {
            console.error('Error fetching service details:', error);
            return {
              ...booking,
              serviceTitle: 'Unknown Service',
              serviceCategory: 'Unknown',
              providerName: 'Unknown Provider'
            } as BookingWithDetails;
          }
        })
      );
      
      setBookings(bookingsWithDetails);
      setFilteredBookings(bookingsWithDetails);
      
      // Fetch stats for providers
      if (user?.role === 'Provider') {
        const statsResponse = await bookingsAPI.getStats(user.userId);
        setStats(statsResponse.data);
      }
      
      // Fetch services for filters
      const servicesResponse = await servicesAPI.getAll();
      setServices(servicesResponse.data);
      
    } catch (error: any) {
      console.error('Error fetching bookings:', error);
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, [user]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setTimeout(() => setRefreshing(false), 500);
  };

  useEffect(() => {
    if (user && !authLoading) {
      fetchData();
    }
  }, [user, authLoading, fetchData]);

  const handleFilterChange = (newFilters: BookingFiltersType) => {
    setFilters(newFilters);
    
    let filtered = [...bookings];
    
    // Apply status filter
    if (newFilters.status && newFilters.status !== 'all') {
      filtered = filtered.filter(booking => booking.status === newFilters.status);
    }
    
    // Apply date range filter
    if (newFilters.dateFrom) {
      filtered = filtered.filter(booking => 
        new Date(booking.date) >= new Date(newFilters.dateFrom!)
      );
    }
    
    if (newFilters.dateTo) {
      filtered = filtered.filter(booking => 
        new Date(booking.date) <= new Date(newFilters.dateTo!)
      );
    }
    
    // Apply service filter
    if (newFilters.serviceId) {
      filtered = filtered.filter(booking => 
        booking.serviceId === newFilters.serviceId
      );
    }
    
    // Apply search filter
    if (newFilters.searchTerm) {
      const searchTerm = newFilters.searchTerm.toLowerCase();
      filtered = filtered.filter(booking =>
        booking.serviceTitle.toLowerCase().includes(searchTerm) ||
        booking.providerName.toLowerCase().includes(searchTerm) ||
        (booking.userName && booking.userName.toLowerCase().includes(searchTerm))
      );
    }
    
    setFilteredBookings(filtered);
  };

  const handleStatusUpdate = async (bookingId: number, newStatus: string) => {
    try {
      await bookingsAPI.updateStatus(bookingId, newStatus);
      
      setBookings(prev => prev.map(booking =>
        booking.bookingId === bookingId ? { ...booking, status: newStatus as any } : booking
      ));
      
      setFilteredBookings(prev => prev.map(booking =>
        booking.bookingId === bookingId ? { ...booking, status: newStatus as any } : booking
      ));
      
      toast.success(`Booking ${newStatus} successfully`);
      
      // Refresh stats for providers
      if (user?.role === 'Provider') {
        const statsResponse = await bookingsAPI.getStats(user.userId);
        setStats(statsResponse.data);
      }
    } catch (error: any) {
      toast.error(`Failed to update booking: ${error.message}`);
    }
  };

  const handleCancelBooking = async (bookingId: number) => {
    console.log(`❌ Attempting to cancel booking ${bookingId}`);
    
    try {
      console.log(`📤 Calling API: PUT /api/Bookings/${bookingId}/status with status: cancelled`);
      
      const response = await bookingsAPI.cancel(bookingId);
      
      console.log(`✅ API Response:`, response);
      
      setBookings(prev => prev.map(booking =>
        booking.bookingId === bookingId ? { ...booking, status: 'cancelled' } : booking
      ));
      
      setFilteredBookings(prev => prev.map(booking =>
        booking.bookingId === bookingId ? { ...booking, status: 'cancelled' } : booking
      ));
      
      toast.success('Booking cancelled successfully');
      
      // Refresh stats for providers
      if (user?.role === 'Provider') {
        const statsResponse = await bookingsAPI.getStats(user.userId);
        setStats(statsResponse.data);
      }
    } catch (error: any) {
      console.error(`❌ Failed to cancel booking:`, {
        error: error.message,
        response: error.response?.data,
        status: error.response?.status,
        url: error.config?.url,
        method: error.config?.method
      });
      toast.error(`Failed to cancel booking: ${error.message}`);
    }
  };

  const handleBookingCreated = () => {
    fetchData(); // Refresh data
    setShowCreateModal(false);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50/30 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center">
            <div className="animate-spin rounded-full h-14 w-14 border-4 border-blue-600 border-t-transparent"></div>
          </div>
          <p className="mt-6 text-gray-600 text-lg font-medium">Loading your bookings...</p>
          <p className="mt-2 text-gray-500 text-sm">Getting everything ready for you</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50/30 to-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <div className="flex items-center space-x-3 mb-3">
                <div className="p-2 bg-white/20 rounded-xl">
                  <Calendar className="h-8 w-8 text-white" />
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-white">
                  {user?.role === 'Provider' ? 'Manage Bookings' : 'My Bookings'}
                </h1>
              </div>
              <p className="text-blue-100 text-lg max-w-2xl">
                {user?.role === 'Provider' 
                  ? 'Track customer appointments and manage your schedule efficiently'
                  : 'View and manage all your event service appointments in one place'}
              </p>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors disabled:opacity-50"
                title="Refresh bookings"
              >
                <RefreshCw className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
              
              {user?.role === 'User' && (
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="inline-flex items-center px-6 py-3 bg-white text-blue-600 rounded-xl font-semibold hover:bg-blue-50 hover:shadow-lg transition-all shadow-md"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  New Booking
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 -mt-4">
        {/* Stats for providers */}
        {user?.role === 'Provider' && stats && (
          <div className="mb-8 animate-fade-in">
            <div className="bg-gradient-to-r from-white to-blue-50 rounded-2xl shadow-lg p-6 border border-blue-100">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Booking Overview</h2>
                  <p className="text-gray-600">Real-time insights and statistics</p>
                </div>
                <TrendingUp className="h-6 w-6 text-blue-600" />
              </div>
              <BookingStatsCard stats={stats} />
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="mb-8 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center mb-6">
              <Filter className="h-5 w-5 text-blue-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">Filter & Search</h3>
            </div>
            <BookingFiltersComponent
              filters={filters}
              onFilterChange={handleFilterChange}
              services={services}
              userRole={user?.role}
            />
          </div>
        </div>

        {/* Quick Status Filters */}
        <div className="mb-6 flex flex-wrap gap-3">
          <button
            onClick={() => handleFilterChange({ ...filters, status: 'all' })}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filters.status === 'all' || !filters.status ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >
            All ({bookings.length})
          </button>
          <button
            onClick={() => handleFilterChange({ ...filters, status: 'pending' })}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filters.status === 'pending' ? 'bg-yellow-100 text-yellow-700 border border-yellow-300' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >
            <Clock className="inline h-4 w-4 mr-1" />
            Pending ({bookings.filter(b => b.status === 'pending').length})
          </button>
          <button
            onClick={() => handleFilterChange({ ...filters, status: 'confirmed' })}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filters.status === 'confirmed' ? 'bg-green-100 text-green-700 border border-green-300' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >
            <CheckCircle className="inline h-4 w-4 mr-1" />
            Confirmed ({bookings.filter(b => b.status === 'confirmed').length})
          </button>
          <button
            onClick={() => handleFilterChange({ ...filters, status: 'cancelled' })}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filters.status === 'cancelled' ? 'bg-red-100 text-red-700 border border-red-300' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >
            <XCircle className="inline h-4 w-4 mr-1" />
            Cancelled ({bookings.filter(b => b.status === 'cancelled').length})
          </button>
        </div>

        {/* Bookings List */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
          <div className="px-6 py-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  {user?.role === 'Provider' ? 'All Bookings' : 'My Appointments'}
                </h3>
                <p className="text-gray-600 mt-1">
                  {filteredBookings.length} booking{filteredBookings.length !== 1 ? 's' : ''} found
                  {filters.searchTerm && ` for "${filters.searchTerm}"`}
                  {filters.status && filters.status !== 'all' && ` • Status: ${filters.status}`}
                </p>
              </div>
              
              <div className="mt-3 sm:mt-0">
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium bg-blue-50 text-blue-700">
                  <Calendar className="h-4 w-4 mr-1.5" />
                  {new Date().toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </span>
              </div>
            </div>
          </div>
          
          {filteredBookings.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full mb-6">
                <Calendar className="h-10 w-10 text-blue-600" />
              </div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-3">
                {bookings.length === 0 ? 'No bookings yet' : 'No matching bookings'}
              </h3>
              <p className="text-gray-600 max-w-md mx-auto mb-8 text-lg">
                {bookings.length === 0
                  ? user?.role === 'Provider' 
                    ? "You haven't received any bookings yet. Start promoting your services!"
                    : "Get started by booking your first event service."
                  : "Try adjusting your filters to find what you're looking for."}
              </p>
              {user?.role === 'User' && bookings.length === 0 && (
                <div className="mt-6">
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Create Your First Booking
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredBookings.map((booking) => (
                <BookingCard
                  key={booking.bookingId}
                  booking={booking}
                  userRole={user?.role}
                  onUpdateStatus={handleStatusUpdate}
                  onCancel={handleCancelBooking}
                />
              ))}
            </div>
          )}
        </div>

        {/* Help Section */}
        {filteredBookings.length > 0 && (
          <div className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl border border-blue-100 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="p-3 bg-blue-600 rounded-xl">
                  <Calendar className="h-6 w-6 text-white" />
                </div>
              </div>
              <div className="ml-4">
                <h4 className="text-lg font-semibold text-gray-900">Need Help?</h4>
                <p className="text-gray-700 mt-1">
                  {user?.role === 'Provider'
                    ? 'Use the status buttons to manage bookings. Contact support for any scheduling conflicts.'
                    : 'Click on any booking to view details. Contact the provider directly for any changes.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Create Booking Modal */}
      {showCreateModal && (
        <CreateBookingModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleBookingCreated}
          services={services}
          userId={user?.userId}
        />
      )}

     
    </div>
  );
};

export default BookingsPage;