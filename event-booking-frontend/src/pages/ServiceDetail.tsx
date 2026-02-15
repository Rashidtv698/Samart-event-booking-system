import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  Star, MapPin, Calendar, Clock, User, ChevronLeft, 
  MessageCircle, ThumbsUp, Edit, Trash2, Eye, EyeOff, 
  Save, X, AlertTriangle, CheckCircle, Info
} from 'lucide-react';
import { servicesAPI, reviewsAPI, bookingsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { Review, Service , Booking } from '../types';
import { toast } from 'react-toastify';
import { stat } from 'fs';

const ServiceDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  
  const [service, setService] = useState<Service | null>(null);
  const [originalService, setOriginalService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingDate, setBookingDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [bookingTime, setBookingTime] = useState('09:00');
  const [duration, setDuration] = useState(2);
  const [showBookingForm, setShowBookingForm] = useState(false);
  
  // Edit mode state
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    category: '',
    price: 0,
    location: '',
    isActive: true
  });
  const [editLoading, setEditLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    // User's bookings for this service
  const [userBookings, setUserBookings] = useState<Booking[]>([]);
  const [hasCompletedBooking, setHasCompletedBooking] = useState(false);
  const [hasPendingOrConfirmedBooking, setHasPendingOrConfirmedBooking] = useState(false);
 // Reviews state
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newReview, setNewReview] = useState({
    rating: 5,
    comment: '',
  });
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [canReview, setCanReview] = useState(false);
  const [reviewEligibilityChecked, setReviewEligibilityChecked] = useState(false);

useEffect(() => {
  if (id) {
    fetchService();
    fetchReviews();
  }
}, [id]);

// Add a separate useEffect for review eligibility
useEffect(() => {
  if (isAuthenticated && user && service && reviews.length >= 0) {
    checkReviewEligibility();
  }
}, [isAuthenticated, user, service, reviews]); // Add reviews as dependency

  const fetchService = async () => {
    try {
      setLoading(true);
      const response = await servicesAPI.getById(Number(id));
      const serviceData = response.data;
      
      console.log('Fresh service data from backend:', serviceData);
      
      if (!serviceData) {
        setError('Service no longer exists');
        return;
      }
      
      setService(serviceData);
      setOriginalService(serviceData);
      setEditForm({
        title: serviceData.title,
        description: serviceData.description,
        category: serviceData.category,
        price: serviceData.price,
        location: serviceData.location,
        isActive: serviceData.isActive
      });
      
    } catch (err) {
      console.error('Fetch error:', err);
      setError('Service not found or no longer available');
      
      setTimeout(() => {
        navigate('/services');
      }, 3000);
    } finally {
      setLoading(false);
    }
  };

 const fetchReviews = async () => {
    try {
      const response = await reviewsAPI.getByServiceId(Number(id));
      setReviews(response.data);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const checkReviewEligibility = async () => {
  if (!user || !service) return;
  
  try {
    setReviewEligibilityChecked(false);
    
    // Get ALL user's bookings
    const response = await bookingsAPI.getUserBookings(user.userId);
    const allBookings = response.data;
    
    // Filter bookings for this specific service
    const serviceBookings = allBookings.filter(
      (booking: Booking) => booking.serviceId === service.serviceId
    );
    
    setUserBookings(serviceBookings);
    
    // Check for completed booking
    const completedBookings = serviceBookings.filter(
      (booking: Booking) => booking.status.toLowerCase() === 'completed' // Use lowercase for consistency
    );
    
    // Check for pending/confirmed bookings
    const activeBookings = serviceBookings.filter(
      (booking: Booking) => 
        booking.status.toLowerCase() === 'pending' || 
        booking.status.toLowerCase() === 'confirmed'
    );
    
    setHasCompletedBooking(completedBookings.length > 0);
    setHasPendingOrConfirmedBooking(activeBookings.length > 0);
    
    // Check if user has already reviewed this service
    // Use the current reviews state
    const userHasReviewed = reviews.some(review => review.userId === user.userId);
    
    // User can review if they have a completed booking AND haven't reviewed yet
    const canUserReview = completedBookings.length > 0 && !userHasReviewed;
    setCanReview(canUserReview);
    
    console.log('Review eligibility check:', {
      serviceId: service.serviceId,
      userId: user.userId,
      totalBookings: serviceBookings.length,
      completedBookings: completedBookings.length,
      hasReview: userHasReviewed,
      canReview: canUserReview,
      reviewsCount: reviews.length
    });
    
  } catch (error) {
    console.error('Error checking review eligibility:', error);
  } finally {
    setReviewEligibilityChecked(true);
  }
};


  // Check if current user is the provider of this service
  const isServiceProvider = () => {
    return user?.role === 'Provider' && service?.providerId === user?.userId;
  };

  // Handle edit service
  const handleEdit = () => {
    if (!isServiceProvider()) {
      toast.error('You can only edit your own services');
      return;
    }
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    if (originalService) {
      setEditForm({
        title: originalService.title,
        description: originalService.description,
        category: originalService.category,
        price: originalService.price,
        location: originalService.location,
        isActive: originalService.isActive
      });
    }
  };

  const handleSaveEdit = async () => {
    if (!service || !isServiceProvider()) {
      toast.error('You can only edit your own services');
      return;
    }

    // Validate form
    if (!editForm.title.trim()) {
      toast.error('Title is required');
      return;
    }
    if (!editForm.description.trim()) {
      toast.error('Description is required');
      return;
    }
    if (!editForm.category.trim()) {
      toast.error('Category is required');
      return;
    }
    if (editForm.price <= 0) {
      toast.error('Price must be greater than 0');
      return;
    }
    if (!editForm.location.trim()) {
      toast.error('Location is required');
      return;
    }

    try {
      setEditLoading(true);
      
      const response = await servicesAPI.update(service.serviceId, {
        title: editForm.title,
        description: editForm.description,
        category: editForm.category,
        price: editForm.price,
        location: editForm.location,
        isActive: editForm.isActive
      });

      toast.success('Service updated successfully!');
      setIsEditing(false);
      
      // Refresh service data
      await fetchService();
      
    } catch (error: any) {
      console.error('Update error:', error);
      toast.error(error.response?.data?.message || 'Failed to update service');
    } finally {
      setEditLoading(false);
    }
  };

  // Handle delete service
  const handleDelete = async () => {
    if (!service || !isServiceProvider()) {
      toast.error('You can only delete your own services');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this service? This action cannot be undone.')) {
      return;
    }

    try {
      setDeleteLoading(true);
      
      await servicesAPI.delete(service.serviceId);
      
      toast.success('Service deleted successfully!');
      navigate('/services');
      
    } catch (error: any) {
      console.error('Delete error:', error);
      toast.error(error.response?.data?.message || 'Failed to delete service');
    } finally {
      setDeleteLoading(false);
    }
  };

  // Toggle service active status
  const handleToggleActive = async () => {
    if (!service || !isServiceProvider()) {
      toast.error('You can only update your own services');
      return;
    }

    try {
      const response = await servicesAPI.update(service.serviceId, {
        isActive: !service.isActive
      });

      toast.success(`Service ${!service.isActive ? 'activated' : 'deactivated'} successfully!`);
      
      // Update local state
      setService(prev => prev ? { ...prev, isActive: !prev.isActive } : null);
      setEditForm(prev => ({ ...prev, isActive: !prev.isActive }));
      
    } catch (error: any) {
      console.error('Toggle active error:', error);
      toast.error(error.response?.data?.message || 'Failed to update service status');
    }
  };

  const handleBookNow = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setShowBookingForm(true);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!service?.serviceId) {
      toast.error('Service information is missing');
      return;
    }
    
    if (!bookingDate || bookingDate.trim() === '') {
      toast.error('Please select a date');
      return;
    }
    
    if (!bookingTime || bookingTime.trim() === '') {
      toast.error('Please select a time');
      return;
    }
    
    const formattedStartTime = bookingTime.includes(':') 
      ? (bookingTime.split(':').length === 2 ? `${bookingTime}:00` : bookingTime)
      : '09:00:00';
    
    const startHour = parseInt(formattedStartTime.split(':')[0]);
    const endHour = startHour + duration;
    const formattedEndTime = `${endHour.toString().padStart(2, '0')}:${formattedStartTime.split(':')[1]}:00`;
    
    const createBookingDto = {
      serviceId: service.serviceId,
      date: bookingDate,
      startTime: formattedStartTime,
      endTime: formattedEndTime,
      totalAmount: service.price * duration,
      hourlyRate: service.price,
    };

    console.log('📤 Sending to backend:', createBookingDto);
    
    try {
      toast.info('Creating booking...');
      
      const response = await bookingsAPI.create(createBookingDto);
      
      console.log('✅ Booking successful:', response.data);
      toast.success('Booking created successfully!');

        setTimeout(async () => {
      await fetchService(); // Refresh service data
      await fetchReviews(); // Refresh reviews
      await checkReviewEligibility(); // Now it will use updated data
    }, 1500);
      
      setTimeout(() => {
        navigate('/bookings');
      }, 2000);
      
    } catch (error: any) {
      console.error('❌ Booking error:', error);
      
      if (error.response?.data?.message?.includes('Time slot')) {
        toast.error('This time slot is not available. Please choose another time.');
      } else if (error.response?.data?.message) {
        toast.error(`Booking failed: ${error.response.data.message}`);
      } else {
        toast.error('Booking failed. Please try again.');
      }
    }
  };

const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!canReview) {
      toast.error('You are not eligible to review this service');
      return;
    }

    if (!newReview.comment.trim()) {
      toast.error('Please enter a review comment');
      return;
    }

    // Double-check eligibility
    const userHasReviewed = reviews.some(review => review.userId === user?.userId);
    if (userHasReviewed) {
      toast.error('You have already reviewed this service');
      return;
    }

    if (!hasCompletedBooking) {
      toast.error('You can only review services you have completed bookings for');
      return;
    }

    setReviewLoading(true);
    try {
      await reviewsAPI.create({
        serviceId: Number(id),
        rating: newReview.rating,
        comment: newReview.comment,
      });

      await fetchReviews();
      await fetchService();
     
      setNewReview({ rating: 5, comment: '' });
      setShowReviewForm(false);
      
      toast.success('Review submitted successfully!');
    } catch (error: any) {
      console.error('Error submitting review:', error);
      
      if (error.response?.status === 400) {
        toast.error(error.response.data || 'You are not eligible to review this service');
      } else {
        toast.error('Failed to submit review');
      }
    } finally {
      setReviewLoading(false);
    }
  };

  const calculateTotal = () => {
    if (!service) return 0;
    return service.price * duration;
  };
// Get review eligibility message
  const getReviewEligibilityMessage = () => {
    if (!isAuthenticated) {
      return 'Login to leave a review';
    }
    
    if (isServiceProvider()) {
      return 'Providers cannot review their own services';
    }
    
    if (reviews.some(review => review.userId === user?.userId)) {
      return 'You have already reviewed this service';
    }
    
    if (hasCompletedBooking) {
      return 'You can leave a review for this service';
    }
    
    if (hasPendingOrConfirmedBooking) {
      return 'Complete your booking to leave a review';
    }
    
    return 'Book and complete this service to leave a review';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Service not found</h2>
          <Link to="/services" className="text-blue-600 hover:text-blue-800 mt-4 inline-block">
            ← Back to Services
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header with back button and provider actions */}
        <div className="flex justify-between items-center mb-6">
          <Link 
            to="/services" 
            className="inline-flex items-center text-blue-600 hover:text-blue-800"
          >
            <ChevronLeft className="h-5 w-5 mr-1" />
            Back to Services
          </Link>
          
          {/* Provider Actions */}
          {isServiceProvider() && (
            <div className="flex items-center space-x-3">
              {/* Status Badge */}
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                service.isActive 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {service.isActive ? 'Active' : 'Inactive'}
              </span>
              
              {/* Toggle Active Button */}
              <button
                onClick={handleToggleActive}
                className={`inline-flex items-center px-3 py-1 rounded-md text-sm ${
                  service.isActive
                    ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                    : 'bg-green-100 text-green-800 hover:bg-green-200'
                }`}
                title={service.isActive ? 'Deactivate Service' : 'Activate Service'}
              >
                {service.isActive ? (
                  <>
                    <EyeOff className="h-4 w-4 mr-1" />
                    Deactivate
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4 mr-1" />
                    Activate
                  </>
                )}
              </button>
              
              {/* Edit/Save Buttons */}
              {isEditing ? (
                <div className="flex space-x-2">
                  <button
                    onClick={handleCancelEdit}
                    className="inline-flex items-center px-3 py-1 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
                    disabled={editLoading}
                  >
                    <X className="h-4 w-4 mr-1" />
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="inline-flex items-center px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    disabled={editLoading}
                  >
                    <Save className="h-4 w-4 mr-1" />
                    {editLoading ? 'Saving...' : 'Save'}
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleEdit}
                  className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200"
                >
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </button>
              )}
              
              {/* Delete Button */}
              <button
                onClick={handleDelete}
                className="inline-flex items-center px-3 py-1 bg-red-100 text-red-800 rounded-md hover:bg-red-200"
                disabled={deleteLoading}
              >
                <Trash2 className="h-4 w-4 mr-1" />
                {deleteLoading ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          )}
        </div>

        {/* Service Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Images & Info */}
          <div className="lg:col-span-2">
            {/* Images */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden mb-6">
              <div className="h-96 bg-gray-200">
                {service.images && service.images.length > 0 ? (
                  <img
                    src={service.images[0]}
                    alt={service.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-100">
                    <div className="text-6xl">📸</div>
                  </div>
                )}
              </div>
            </div>

            {/* Service Details - Editable when in edit mode */}
            <div className="bg-white rounded-lg shadow-md p-6">
              {isEditing ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Title *
                    </label>
                    <input
                      type="text"
                      value={editForm.title}
                      onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description *
                    </label>
                    <textarea
                      value={editForm.description}
                      onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Category *
                      </label>
                      <input
                        type="text"
                        value={editForm.category}
                        onChange={(e) => setEditForm({...editForm, category: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Price ($/hour) *
                      </label>
                      <input
                        type="number"
                        value={editForm.price}
                        onChange={(e) => setEditForm({...editForm, price: parseFloat(e.target.value)})}
                        min="0"
                        step="0.01"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Location *
                    </label>
                    <input
                      type="text"
                      value={editForm.location}
                      onChange={(e) => setEditForm({...editForm, location: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                </div>
              ) : (
                <>
                  <h1 className="text-3xl font-bold text-gray-900 mb-4">{service.title}</h1>
                  
                  <div className="flex items-center space-x-6 mb-6">
                    <div className="flex items-center">
                      <Star className="h-5 w-5 text-yellow-400 fill-current" />
                      <span className="ml-2 text-lg font-semibold">{service.avgRating.toFixed(1)}</span>
                      <span className="ml-1 text-gray-500">/ 5.0</span>
                      <span className="ml-2 text-sm text-gray-500">
                        ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
                      </span>
                    </div>
                    <div className="flex items-center">
                      <MapPin className="h-5 w-5 text-gray-400" />
                      <span className="ml-2 text-gray-600">{service.location}</span>
                    </div>
                    <div className="flex items-center">
                      <User className="h-5 w-5 text-gray-400" />
                      <span className="ml-2 text-gray-600">{service.providerName}</span>
                    </div>
                  </div>

                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                    <p className="text-gray-700 whitespace-pre-line">{service.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-1">Category</h4>
                      <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                        {service.category}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 mb-1">Active Since</h4>
                      <p className="text-gray-600">
                        {new Date(service.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>

        <div className="bg-white rounded-lg shadow-md p-6 mt-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  Reviews ({reviews.length})
                </h2>
                
                {/* Review eligibility info */}
                <div className="text-right">
                  <div className={`text-sm mb-1 ${
                    canReview ? 'text-green-600' : 'text-gray-500'
                  }`}>
                    <div className="flex items-center">
                      {canReview ? (
                        <>
                          <CheckCircle className="h-4 w-4 mr-1" />
                          <span>Eligible to review</span>
                        </>
                      ) : (
                        <>
                          <Info className="h-4 w-4 mr-1" />
                          <span>{getReviewEligibilityMessage()}</span>
                        </>
                      )}
                    </div>
                  </div>
                  
                  {/* Write Review Button */}
                  {isAuthenticated && !showReviewForm && canReview && (
                    <button
                      onClick={() => setShowReviewForm(true)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Write a Review
                    </button>
                  )}
                </div>
              </div>

              {/* Add Review Form */}
              {showReviewForm && (
                <form onSubmit={handleReviewSubmit} className="mb-8 p-4 bg-blue-50 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-4">Write Your Review</h3>
                  
                  {/* Eligibility reminder */}
                  <div className="mb-4 p-3 bg-green-100 text-green-800 rounded-md text-sm">
                    <div className="flex items-center">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      <span>You have completed bookings for this service</span>
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rating
                    </label>
                    <div className="flex space-x-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewReview({ ...newReview, rating: star })}
                          className="focus:outline-none"
                        >
                          <Star
                            className={`h-8 w-8 ${
                              star <= newReview.rating
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>


                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Comment
                    </label>
                    <textarea
                      value={newReview.comment}
                      onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Share your experience with this service..."
                      required
                    />
                  </div>

                  <div className="flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={() => {
                        setShowReviewForm(false);
                        setNewReview({ rating: 5, comment: '' });
                      }}
                      className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                      disabled={reviewLoading}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={reviewLoading}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                    >
                      {reviewLoading ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </div>
                </form>
              )}

              {/* Reviews List */}
              {reviews.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-gray-400 text-5xl mb-4">💬</div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    No reviews yet
                  </h3>
                  <p className="text-gray-600">
                    Be the first to share your experience!
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {reviews.map((review) => (
                    <div key={review.reviewId} className="border-b pb-6 last:border-0">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-semibold text-gray-900">{review.userName}</h4>
                          <div className="flex items-center mt-1">
                            <div className="flex">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`h-4 w-4 ${
                                    star <= review.rating
                                      ? 'text-yellow-400 fill-current'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="ml-2 text-sm text-gray-500">
                              {new Date(review.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        
                        {/* Review Actions (only for review owner) */}
                        {user?.userId === review.userId && (
                          <div className="flex space-x-2">
                            <button className="text-gray-400 hover:text-blue-600">
                              <Edit className="h-4 w-4" />
                            </button>
                            <button className="text-gray-400 hover:text-red-600">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </div>
                      
                      <p className="text-gray-700">{review.comment}</p>
                      
                      <div className="flex items-center mt-3 text-sm text-gray-500">
                        <button className="flex items-center hover:text-blue-600">
                          <ThumbsUp className="h-4 w-4 mr-1" />
                          Helpful
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Average Rating Summary */}
              {reviews.length > 0 && (
                <div className="mt-8 pt-6 border-t">
                  <h3 className="font-semibold text-gray-900 mb-4">Average Rating</h3>
                  <div className="flex items-center">
                    <div className="text-4xl font-bold text-gray-900 mr-4">
                      {service.avgRating.toFixed(1)}
                    </div>
                    <div>
                      <div className="flex items-center mb-1">
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`h-5 w-5 ${
                                star <= Math.round(service.avgRating)
                                  ? 'text-yellow-400 fill-current'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="ml-2 text-gray-600">
                          based on {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                        </span>
                      </div>
                      
                      {/* Rating Distribution */}
                      <div className="space-y-1 mt-2">
                        {[5, 4, 3, 2, 1].map((rating) => {
                          const count = reviews.filter(r => r.rating === rating).length;
                          const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                          
                          return (
                            <div key={rating} className="flex items-center">
                              <span className="w-8 text-sm text-gray-600">{rating} ★</span>
                              <div className="ml-2 flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-yellow-400"
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                              <span className="ml-2 w-10 text-sm text-gray-600">
                                {count}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          {/* Right Column - Booking & Actions */}
          <div>
            {/* Booking Card */}
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-6">
              {/* Warning for inactive service */}
              {!service.isActive && isServiceProvider() && (
                <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                  <div className="flex items-center">
                    <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2" />
                    <p className="text-sm text-yellow-800">
                      Your service is currently inactive. Users cannot see or book it.
                    </p>
                  </div>
                </div>
              )}

              {!service.isActive && !isServiceProvider() && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                  <div className="flex items-center">
                    <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
                    <p className="text-sm text-red-800">
                      This service is currently not available for booking.
                    </p>
                  </div>
                </div>
              )}
                {/* Review eligibility summary */}
              {isAuthenticated && !isServiceProvider() && (
                <div className="mb-4 p-3 bg-gray-50 border border-gray-200 rounded-md">
                  <div className="flex items-start">
                    <Info className="h-4 w-4 text-gray-500 mr-2 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-700 mb-1">
                        {getReviewEligibilityMessage()}
                      </p>
                      {hasPendingOrConfirmedBooking && !hasCompletedBooking && (
                        <p className="text-xs text-blue-600">
                          Complete your booking to leave a review
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="mb-6">
                <div className="text-3xl font-bold text-blue-600">${service.price}</div>
                <div className="text-gray-500">per hour</div>
              </div>

              {showBookingForm ? (
                <form onSubmit={handleBookingSubmit}>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        <Calendar className="h-4 w-4 inline mr-1" />
                        Booking Date
                      </label>
                      <input
                        type="date"
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        <Clock className="h-4 w-4 inline mr-1" />
                        Start Time
                      </label>
                      <input
                        type="time"
                        value={bookingTime}
                        onChange={(e) => setBookingTime(e.target.value)}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Duration (hours)
                      </label>
                      <select
                        value={duration}
                        onChange={(e) => setDuration(Number(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(hours => (
                          <option key={hours} value={hours}>
                            {hours} {hours === 1 ? 'hour' : 'hours'}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="border-t pt-4">
                      <div className="flex justify-between mb-2">
                        <span className="text-gray-600">Price per hour</span>
                        <span>${service.price}</span>
                      </div>
                      <div className="flex justify-between mb-2">
                        <span className="text-gray-600">Duration</span>
                        <span>{duration} hours</span>
                      </div>
                      <div className="flex justify-between font-bold text-lg pt-2 border-t">
                        <span>Total</span>
                        <span>${calculateTotal()}</span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={!service.isActive}
                    >
                      {service.isActive ? 'Confirm Booking' : 'Service Not Available'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowBookingForm(false)}
                      className="w-full bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <button
                    onClick={handleBookNow}
                    className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors mb-4 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={!service.isActive}
                  >
                    {!isAuthenticated ? 'Login to Book' : 
                     service.isActive ? 'Book Now' : 'Service Not Available'}
                  </button>

                  <button
                    onClick={() => isAuthenticated ? console.log('Start chat') : navigate('/login')}
                    className="w-full flex items-center justify-center bg-white border border-blue-600 text-blue-600 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
                  >
                    <MessageCircle className="h-5 w-5 mr-2" />
                    Message Provider
                  </button>
                </>
              )}

              {/* Provider Info */}
              <div className="mt-6 pt-6 border-t">
                <h3 className="font-semibold text-gray-900 mb-3">About the Provider</h3>
                <div className="flex items-center">
                  <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <h4 className="font-medium text-gray-900">{service.providerName}</h4>
                    <p className="text-sm text-gray-500">Service Provider</p>
                    {isServiceProvider() && (
                      <p className="text-xs text-blue-600 mt-1">You are the provider</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetail;